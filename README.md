# ELVORA Technologies — Company Website

Production-oriented company website and client acquisition platform for **ELVORA Technologies**.

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion** and **Supabase** (Postgres + Auth + Row Level Security).

---

## Features

**Public site**

| Route | Page |
| --- | --- |
| `/` | Homepage — hero, company intro, services, why ELVORA, featured projects, process, tech stack, consultation CTA |
| `/about` | About Us |
| `/services` | Services overview (six services) |
| `/services/[slug]` | Individual service — overview, what we offer, benefits, development process, CTA |
| `/portfolio` | Portfolio (shows published entries, or an honest empty state) |
| `/contact` | Contact details + working contact form |
| `/start-project` | Multi-section project inquiry form with validation, loading, success screen and inquiry ID |
| `/book-call` | 6-step consultation booking wizard with live availability, slot blocking and confirmation |
| `/privacy` | Privacy Policy |
| `/terms` | Terms & Conditions |

**Admin dashboard** (Supabase Auth + role check, protected by middleware and a server-side layout guard)

| Route | Page |
| --- | --- |
| `/admin/login` | Admin sign in |
| `/admin` | Overview — total/new inquiries, upcoming/completed meetings, active projects, total customers |
| `/admin/inquiries` | Search, filter, status changes, internal notes, archive, delete |
| `/admin/appointments` | List + calendar view, approve/reject, reschedule, meeting link, mark completed, notes |
| `/admin/projects` | Project tracking (status, progress, dates) |
| `/admin/portfolio` | Portfolio CRUD (published / featured toggles) |
| `/admin/services` | Edit service titles, taglines, descriptions, order and visibility |
| `/admin/availability` | Working days, working hours, slot length, blocked dates |
| `/admin/settings` | Website contact details and social links |

**Backend**

- `supabase/migrations/0001_init.sql` — all tables, constraints, RLS policies and seed data
- Booking conflict protection at the database level (Postgres `EXCLUDE` constraint on a time range)
- Public form submissions go through server-side API routes with Zod validation, a honeypot field and IP rate limiting
- No service-role key is ever exposed to the browser

---

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a project.
2. Open **SQL Editor** and run the contents of `supabase/migrations/0001_init.sql`
   (or use the Supabase CLI: `supabase db push`).
   This creates all tables, RLS policies and seed data (six services, default availability, placeholder settings).
3. In **Project Settings → API** copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_COMPANY_TIMEZONE=Asia/Kolkata
```

> `SUPABASE_SERVICE_ROLE_KEY` is server-only. Never prefix it with `NEXT_PUBLIC_` and never commit `.env.local`.

### 4. Create your admin user

In Supabase → **Authentication → Users → Add user**, create an email + password user
(tick "Auto Confirm User"). The database trigger creates a `profiles` row with `role = 'admin'`.

Check it in SQL:

```sql
select id, email, role from public.profiles;
```

If the role is not `admin`, set it:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

### 5. Run the app

```bash
npm run dev
```

Open http://localhost:3000 — admin login is at http://localhost:3000/admin/login

### 6. Build

```bash
npm run build
npm start
```

Type check:

```bash
npm run typecheck
```

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. In Vercel: **Add New → Project → Import** the repository.
3. Add the environment variables from `.env.local` in **Project Settings → Environment Variables**.
4. Deploy. Next.js is detected automatically — no extra build settings needed.
5. After the first deploy, update `NEXT_PUBLIC_SITE_URL` to your production URL and redeploy so metadata/canonical URLs are correct.

---

## Project structure

```text
elvora/
├── app/
│   ├── layout.tsx              # Root layout, fonts, metadata
│   ├── globals.css             # Tailwind + design tokens
│   ├── (site)/                 # Public site (shared navbar + footer layout)
│   │   ├── page.tsx
│   │   ├── about/
│   │   ├── services/           # /services and /services/[slug]
│   │   ├── portfolio/
│   │   ├── contact/
│   │   ├── start-project/
│   │   ├── book-call/
│   │   ├── privacy/
│   │   └── terms/
│   ├── admin/
│   │   ├── login/              # /admin/login
│   │   └── (dashboard)/        # Protected dashboard shell + all admin pages
│   └── api/
│       ├── inquiries/          # POST /api/inquiries
│       ├── appointments/       # POST /api/appointments, POST /api/appointments/manage
│       └── availability/       # GET /api/availability?month=YYYY-MM
├── components/
│   ├── layout/                 # Navbar, Footer, Logo, PageHero
│   ├── sections/               # Homepage sections
│   ├── forms/                  # StartProjectForm, ContactForm
│   ├── booking/                # BookingWizard
│   ├── dashboard/              # Sidebar, SignOutButton, shared UI
│   └── ui/                     # Reveal, SectionHeading, ServiceIcon
├── lib/
│   ├── supabase/               # client.ts (browser), server.ts (SSR), admin.ts (service role)
│   ├── validations/            # Zod schemas (inquiry, appointment)
│   ├── data/                   # Static service content, DB queries, site settings
│   ├── utils/                  # cn, format, availability, rate-limit
│   └── constants.ts            # Site config, options, statuses
├── types/                      # Shared TypeScript types
├── supabase/migrations/        # 0001_init.sql
├── middleware.ts               # Protects /admin/* and refreshes the session
├── .env.example
└── README.md
```

---

## How the core features work

### Start a Project (`/start-project`)

- Three sections: your details, project details, budget & timeline.
- Client-side validation with the same Zod schema used on the server.
- `POST /api/inquiries` validates again server-side, applies rate limiting (5 per 10 minutes per IP)
  and a hidden honeypot field, inserts with the service-role client and returns the generated
  **inquiry number** (e.g. `INQ-261229-0001`).
- Success screen shows the inquiry ID and status. The inquiry appears immediately in `/admin/inquiries`.

### Book a Call (`/book-call`)

- 6-step wizard: details → consultation → date → time → meeting method → confirm.
- `GET /api/availability?month=YYYY-MM` builds the calendar from the `availability` table:
  working days and hours, slot length, blocked dates, minus slots already taken by
  `Pending`/`Confirmed` appointments. Unavailable slots are never shown.
- `POST /api/appointments` re-checks the slot, then inserts. A Postgres exclusion constraint
  (`appointments_no_overlap`) makes overlapping confirmed/pending bookings impossible even under
  concurrent requests — the API returns `409` with a clear message if a slot is taken.
- Confirmation shows booking reference, date/time, customer details and status.
- Customers can **cancel or reschedule** from the confirmation screen using their booking reference + email
  (`POST /api/appointments/manage`). Admins can do the same from the dashboard.
- All dates are stored timezone-aware (`timestamptz` for timestamps; `date` + `time` for the slot) with
  the company timezone defaulting to `Asia/Kolkata`.

### Admin security

- `middleware.ts` redirects unauthenticated visitors from `/admin/*` to `/admin/login`.
- `app/admin/(dashboard)/layout.tsx` re-checks the user **and** `profiles.role = 'admin'` on the server.
- Row Level Security: anonymous users can only read published services/portfolio, availability and
  site settings. Inquiries, appointments, projects and profiles are readable only by admins.
- Public inserts happen only through the API routes using the service-role key (never exposed to the browser).

---

## Notes

- **No fake content:** there are no invented testimonials, statistics or project claims. The portfolio
  starts empty with an honest "portfolio in progress" state until you add real projects in
  `/admin/portfolio`. Placeholder contact details (email, phone, address) are seeded — replace them in
  `/admin/settings`.
- **Rate limiting** uses an in-memory bucket per server instance. It is enough for casual form spam;
  for strict global limits, move `lib/utils/rate-limit.ts` to Upstash Redis or Vercel KV.
- **Spam protection:** hidden honeypot field on both public forms + rate limiting + server-side validation.
- **Service content:** the six service definitions (offerings, benefits, process, tech) live in
  `lib/data/services.ts`. The `services` table stores the editable title/tagline/description/visibility,
  which are merged over the static content on the public pages.
- **Build stamp:** the footer shows the app version and build date (`lib/constants.ts` → `SITE.version`,
  `SITE.buildDate`) so you can confirm which build is deployed.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Start the production server |
| `npm run typecheck` | TypeScript check without emitting |
