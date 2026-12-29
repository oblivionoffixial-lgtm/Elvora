import Link from "next/link";
import { ArrowRight, CalendarDays, FolderKanban, Inbox, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/dashboard/ui";
import { formatDate, formatDateTime, formatTime } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [
    totalInquiries,
    newInquiries,
    upcomingMeetings,
    completedMeetings,
    activeProjects,
    inquiryEmails,
    appointmentEmails,
    recentInquiries,
    upcomingAppointments,
  ] = await Promise.all([
    supabase.from("inquiries").select("id", { count: "exact", head: true }),
    supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "New"),
    supabase
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .in("status", ["Pending", "Confirmed"]),
    supabase.from("appointments").select("id", { count: "exact", head: true }).eq("status", "Completed"),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "Active"),
    supabase.from("inquiries").select("email"),
    supabase.from("appointments").select("email"),
    supabase
      .from("inquiries")
      .select("id, inquiry_number, full_name, service, project_title, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("appointments")
      .select("id, booking_number, customer_name, service, appointment_date, start_time, status, meeting_method")
      .in("status", ["Pending", "Confirmed"])
      .order("appointment_date", { ascending: true })
      .limit(5),
  ]);

  const customerEmails = new Set<string>();
  for (const row of inquiryEmails.data ?? []) if (row.email) customerEmails.add(row.email.toLowerCase());
  for (const row of appointmentEmails.data ?? []) if (row.email) customerEmails.add(row.email.toLowerCase());

  const stats = [
    {
      label: "Total inquiries",
      value: totalInquiries.count ?? 0,
      icon: Inbox,
      href: "/admin/inquiries",
    },
    {
      label: "New inquiries",
      value: newInquiries.count ?? 0,
      icon: Inbox,
      href: "/admin/inquiries?status=New",
    },
    {
      label: "Upcoming meetings",
      value: upcomingMeetings.count ?? 0,
      icon: CalendarDays,
      href: "/admin/appointments",
    },
    {
      label: "Completed meetings",
      value: completedMeetings.count ?? 0,
      icon: CalendarDays,
      href: "/admin/appointments",
    },
    {
      label: "Active projects",
      value: activeProjects.count ?? 0,
      icon: FolderKanban,
      href: "/admin/projects",
    },
    {
      label: "Total customers",
      value: customerEmails.size,
      icon: Users,
      href: "/admin/inquiries",
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Overview</h1>
        <p className="mt-1 text-sm text-slate-400">A snapshot of inquiries, appointments and projects.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="glass glass-hover p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">{stat.label}</span>
              <stat.icon className="h-4 w-4 text-accent-light" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="glass p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Recent inquiries</h2>
            <Link
              href="/admin/inquiries"
              className="inline-flex items-center gap-1 text-xs text-accent-light hover:text-white"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentInquiries.data && recentInquiries.data.length > 0 ? (
            <ul className="mt-4 divide-y divide-white/5">
              {recentInquiries.data.map((inquiry) => (
                <li key={inquiry.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{inquiry.project_title}</p>
                    <p className="truncate text-xs text-slate-400">
                      {inquiry.full_name} · {inquiry.service} · {formatDate(inquiry.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={inquiry.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-sm text-slate-400">No inquiries yet.</p>
          )}
        </section>

        <section className="glass p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Upcoming appointments</h2>
            <Link
              href="/admin/appointments"
              className="inline-flex items-center gap-1 text-xs text-accent-light hover:text-white"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingAppointments.data && upcomingAppointments.data.length > 0 ? (
            <ul className="mt-4 divide-y divide-white/5">
              {upcomingAppointments.data.map((appointment) => (
                <li key={appointment.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{appointment.customer_name}</p>
                    <p className="truncate text-xs text-slate-400">
                      {formatDate(appointment.appointment_date)} · {formatTime(appointment.start_time)} ·{" "}
                      {appointment.meeting_method}
                    </p>
                  </div>
                  <StatusBadge status={appointment.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-sm text-slate-400">No upcoming appointments.</p>
          )}
        </section>
      </div>
    </div>
  );
}
