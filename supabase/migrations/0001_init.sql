-- ===========================================================================
-- ELVORA Technologies — initial database schema
-- Run in Supabase:  supabase db push   (or paste this file into the SQL Editor)
-- ===========================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles — one row per auth user, carries the role used for admin access
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'admin' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- True only for authenticated users whose profile role is 'admin'.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- inquiries — project inquiry submissions (Start a Project / Contact)
-- ---------------------------------------------------------------------------
create sequence if not exists public.inquiry_number_seq;

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  inquiry_number text unique not null
    default 'INQ-' || to_char(now(), 'YYMMDD') || '-' ||
            lpad(nextval('public.inquiry_number_seq')::text, 4, '0'),
  full_name text not null,
  email text not null,
  phone text not null,
  company text,
  service text not null,
  project_title text not null,
  description text not null,
  budget text,
  timeline text,
  reference_url text,
  additional_notes text,
  status text not null default 'New'
    check (status in ('New', 'Contacted', 'Discussion', 'Proposal Sent', 'Confirmed', 'Rejected')),
  internal_notes text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inquiries_status_idx on public.inquiries (status);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists inquiries_email_idx on public.inquiries (email);

drop trigger if exists inquiries_set_updated_at on public.inquiries;
create trigger inquiries_set_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- appointments — consultation bookings
-- ---------------------------------------------------------------------------
create sequence if not exists public.booking_number_seq;

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  booking_number text unique not null
    default 'BKG-' || to_char(now(), 'YYMMDD') || '-' ||
            lpad(nextval('public.booking_number_seq')::text, 4, '0'),
  customer_name text not null,
  email text not null,
  phone text not null,
  company text,
  service text not null,
  project_description text,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  timezone text not null default 'Asia/Kolkata',
  meeting_method text not null
    check (meeting_method in ('Google Meet', 'Phone Call', 'WhatsApp')),
  meeting_link text,
  status text not null default 'Pending'
    check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_time_order check (end_time > start_time)
);

create index if not exists appointments_date_idx on public.appointments (appointment_date);
create index if not exists appointments_status_idx on public.appointments (status);
create index if not exists appointments_email_idx on public.appointments (email);

-- Prevent overlapping Pending/Confirmed bookings at the database level.
-- Even two concurrent requests for the same slot cannot both succeed.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'appointments_no_overlap'
  ) then
    alter table public.appointments
      add constraint appointments_no_overlap
      exclude using gist (
        (tsrange(
          (appointment_date + start_time)::timestamp,
          (appointment_date + end_time)::timestamp
        )) with &&
      )
      where (status in ('Pending', 'Confirmed'));
  end if;
end;
$$;

drop trigger if exists appointments_set_updated_at on public.appointments;
create trigger appointments_set_updated_at
  before update on public.appointments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- projects — internal project tracking (admin dashboard)
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client_name text,
  description text,
  status text not null default 'Active'
    check (status in ('Planning', 'Active', 'On Hold', 'Completed', 'Cancelled')),
  progress integer not null default 0 check (progress between 0 and 100),
  start_date date,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- services — company services shown on the website
-- ---------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  tagline text,
  description text,
  icon text,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- portfolio — portfolio entries shown on the website
-- ---------------------------------------------------------------------------
create table if not exists public.portfolio (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  category text,
  summary text,
  description text,
  image_url text,
  project_url text,
  tech_stack text[] not null default '{}',
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- availability — weekly working hours + blocked dates
-- day_of_week: 0 = Sunday … 6 = Saturday. Blocked dates have day_of_week null.
-- ---------------------------------------------------------------------------
create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  day_of_week integer check (day_of_week between 0 and 6),
  is_working boolean not null default false,
  start_time time not null default '17:00',
  end_time time not null default '19:30',
  slot_minutes integer not null default 30 check (slot_minutes between 5 and 240),
  blocked_date date,
  reason text,
  created_at timestamptz not null default now(),
  constraint availability_kind check (
    (day_of_week is not null and blocked_date is null) or
    (day_of_week is null and blocked_date is not null)
  )
);

create unique index if not exists availability_day_unique
  on public.availability (day_of_week) where day_of_week is not null;
create unique index if not exists availability_blocked_unique
  on public.availability (blocked_date) where blocked_date is not null;

-- ---------------------------------------------------------------------------
-- site_settings — editable website configuration (key/value)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ===========================================================================
-- Row Level Security
--   • public (anon) can read published services, portfolio, availability and
--     site settings — nothing private.
--   • public submissions go through the Next.js API routes, which validate and
--     insert with the service-role key. There is NO anon insert policy, so a
--     leaked anon key cannot be used to write garbage directly.
--   • admins (profiles.role = 'admin') can read and manage everything.
-- ===========================================================================
alter table public.profiles enable row level security;
alter table public.inquiries enable row level security;
alter table public.appointments enable row level security;
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.portfolio enable row level security;
alter table public.availability enable row level security;
alter table public.site_settings enable row level security;

-- profiles ------------------------------------------------------------------
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- inquiries -----------------------------------------------------------------
drop policy if exists "inquiries_admin_all" on public.inquiries;
create policy "inquiries_admin_all" on public.inquiries
  for all using (public.is_admin()) with check (public.is_admin());

-- appointments --------------------------------------------------------------
drop policy if exists "appointments_admin_all" on public.appointments;
create policy "appointments_admin_all" on public.appointments
  for all using (public.is_admin()) with check (public.is_admin());

-- projects ------------------------------------------------------------------
drop policy if exists "projects_admin_all" on public.projects;
create policy "projects_admin_all" on public.projects
  for all using (public.is_admin()) with check (public.is_admin());

-- services ------------------------------------------------------------------
drop policy if exists "services_public_read" on public.services;
create policy "services_public_read" on public.services
  for select using (published = true);

drop policy if exists "services_admin_all" on public.services;
create policy "services_admin_all" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

-- portfolio -----------------------------------------------------------------
drop policy if exists "portfolio_public_read" on public.portfolio;
create policy "portfolio_public_read" on public.portfolio
  for select using (published = true);

drop policy if exists "portfolio_admin_all" on public.portfolio;
create policy "portfolio_admin_all" on public.portfolio
  for all using (public.is_admin()) with check (public.is_admin());

-- availability --------------------------------------------------------------
drop policy if exists "availability_public_read" on public.availability;
create policy "availability_public_read" on public.availability
  for select using (true);

drop policy if exists "availability_admin_all" on public.availability;
create policy "availability_admin_all" on public.availability
  for all using (public.is_admin()) with check (public.is_admin());

-- site_settings -------------------------------------------------------------
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings
  for select using (true);

drop policy if exists "site_settings_admin_all" on public.site_settings;
create policy "site_settings_admin_all" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ===========================================================================
-- Seed data
-- ===========================================================================

-- Six services (descriptions mirror the content in lib/data/services.ts)
insert into public.services (slug, title, tagline, description, icon, sort_order)
values
  ('website-development', 'Website Development',
   'Fast, credible websites that turn visitors into enquiries.',
   'Business websites, landing pages, portfolios and web applications.', 'globe', 1),
  ('mobile-applications', 'Mobile Applications',
   'Apps your users will actually keep on their home screen.',
   'Android applications and cross-platform mobile solutions.', 'smartphone', 2),
  ('custom-software', 'Custom Software',
   'Software shaped around how your business actually works.',
   'Tailored software products and digital business systems.', 'layers', 3),
  ('ai-solutions', 'AI-Powered Solutions',
   'Practical AI that saves time, not just demos.',
   'AI integration, intelligent applications and AI-based tools.', 'sparkles', 4),
  ('business-automation', 'Business Automation',
   'Let the repetitive work run itself.',
   'Workflow automation and operational efficiency solutions.', 'workflow', 5),
  ('ecommerce-platforms', 'E-commerce Platforms',
   'A store that is quick to shop and simple to run.',
   'Online stores, product management and payment integrations.', 'cart', 6)
on conflict (slug) do nothing;

-- Default working hours: Monday–Friday, 5:00 PM – 7:30 PM IST, 30-minute slots
insert into public.availability (day_of_week, is_working, start_time, end_time, slot_minutes)
values
  (0, false, '17:00', '19:30', 30),
  (1, true,  '17:00', '19:30', 30),
  (2, true,  '17:00', '19:30', 30),
  (3, true,  '17:00', '19:30', 30),
  (4, true,  '17:00', '19:30', 30),
  (5, true,  '17:00', '19:30', 30),
  (6, false, '17:00', '19:30', 30)
on conflict (day_of_week) where day_of_week is not null do nothing;

-- Placeholder website settings — replace from Admin → Website Settings
insert into public.site_settings (key, value)
values
  ('company_email', 'dev.elvora@outlook.com'),
  ('company_phone', '+91 00000 00000'),
  ('whatsapp_number', ''),
  ('company_address', 'India'),
  ('linkedin_url', ''),
  ('instagram_url', ''),
  ('twitter_url', ''),
  ('github_url', '')
on conflict (key) do nothing;

-- ===========================================================================
-- After running this migration:
--   1. Create your admin user in Supabase → Authentication → Users → Add user
--      (email + password, "Auto Confirm User").
--   2. The trigger creates a profile row with role = 'admin' by default.
--      Verify it:  select * from public.profiles;
-- ===========================================================================
