"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { APPOINTMENT_STATUSES } from "@/lib/constants";
import { addMinutes, formatDate, formatDateTime, formatTime } from "@/lib/utils/format";
import type { Appointment, AppointmentStatus, AvailabilityRow } from "@/types";
import {
  AdminPageHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  StatusBadge,
} from "@/components/dashboard/ui";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function AdminAppointmentsPage() {
  const [rows, setRows] = useState<Appointment[]>([]);
  const [availability, setAvailability] = useState<AvailabilityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "calendar">("list");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [linkDraft, setLinkDraft] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const [appts, avail] = await Promise.all([
        supabase.from("appointments").select("*").order("appointment_date", { ascending: false }),
        supabase.from("availability").select("*"),
      ]);
      if (appts.error) throw appts.error;
      setRows((appts.data ?? []) as Appointment[]);
      setAvailability((avail.data ?? []) as AvailabilityRow[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(
    () => (statusFilter === "All" ? rows : rows.filter((r) => r.status === statusFilter)),
    [rows, statusFilter]
  );

  function openAppointment(row: Appointment) {
    setSelected(row);
    setLinkDraft(row.meeting_link ?? "");
    setNotesDraft(row.admin_notes ?? "");
    setNewDate(row.appointment_date);
    setNewTime(row.start_time.slice(0, 5));
    setActionError(null);
  }

  async function updateAppointment(id: string, patch: Partial<Appointment>) {
    setSaving(true);
    setActionError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("appointments")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (err) throw err;
      const updated = data as Appointment;
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
      setSelected((prev) => (prev && prev.id === id ? updated : prev));
      return true;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Update failed.";
      setActionError(
        message.includes("appointments_no_overlap")
          ? "Another booking already occupies that time slot. Please choose a different time."
          : message
      );
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function reschedule() {
    if (!selected || !newDate || !newTime) return;
    const weekday = new Date(`${newDate}T00:00:00`).getDay();
    const row = availability.find((a) => a.day_of_week === weekday);
    const slotMinutes = row?.slot_minutes ?? 30;
    const endTime = addMinutes(newTime, slotMinutes);
    await updateAppointment(selected.id, {
      appointment_date: newDate,
      start_time: newTime,
      end_time: endTime,
      status: "Confirmed",
    });
  }

  const calendarCells = useMemo(() => {
    const startDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: (string | null)[] = Array(startDay).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(`${calYear}-${pad(calMonth + 1)}-${pad(d)}`);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [calYear, calMonth]);

  const byDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const row of filtered) {
      const key = row.appointment_date.slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), row]);
    }
    return map;
  }, [filtered]);

  return (
    <div>
      <AdminPageHeader
        title="Appointments"
        description="Consultation bookings — approve, reschedule and manage meetings."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={view === "list" ? "btn-primary px-4 py-2" : "btn-secondary px-4 py-2"}
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4" /> List
            </button>
            <button
              type="button"
              className={view === "calendar" ? "btn-primary px-4 py-2" : "btn-secondary px-4 py-2"}
              onClick={() => setView("calendar")}
            >
              <CalendarDays className="h-4 w-4" /> Calendar
            </button>
          </div>
        }
      />

      <div className="mb-4 flex items-center gap-3">
        <select
          className="input sm:w-52"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All statuses</option>
          {APPOINTMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState label="Loading appointments…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No appointments found"
          description="Consultation bookings from the website will appear here."
        />
      ) : view === "list" ? (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Booking</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Date &amp; time</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Meeting</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => openAppointment(row)}
                  className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-accent-light">
                    {row.booking_number}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{row.customer_name}</p>
                    <p className="text-xs text-slate-400">{row.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-200">
                    {formatDate(row.appointment_date)}
                    <span className="block text-xs text-slate-400">
                      {formatTime(row.start_time)} – {formatTime(row.end_time)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-300">{row.service}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-300">{row.meeting_method}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="glass p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300"
              onClick={() => {
                const d = new Date(calYear, calMonth - 1, 1);
                setCalYear(d.getFullYear());
                setCalMonth(d.getMonth());
              }}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="text-sm font-medium text-white">
              {new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
                new Date(calYear, calMonth, 1)
              )}
            </p>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300"
              onClick={() => {
                const d = new Date(calYear, calMonth + 1, 1);
                setCalYear(d.getFullYear());
                setCalMonth(d.getMonth());
              }}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] text-slate-500">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {calendarCells.map((date, idx) => {
              if (!date) return <span key={`empty-${idx}`} />;
              const items = byDate.get(date) ?? [];
              return (
                <div
                  key={date}
                  className={`min-h-[76px] rounded-lg border p-1.5 ${
                    items.length > 0 ? "border-accent/30 bg-accent/5" : "border-white/5"
                  }`}
                >
                  <span className="text-xs text-slate-400">{Number(date.slice(-2))}</span>
                  <div className="mt-1 space-y-1">
                    {items.slice(0, 2).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openAppointment(item)}
                        className="block w-full truncate rounded bg-accent/20 px-1 py-0.5 text-left text-[10px] text-white hover:bg-accent/40"
                      >
                        {formatTime(item.start_time)} {item.customer_name}
                      </button>
                    ))}
                    {items.length > 2 && (
                      <span className="block text-[10px] text-slate-400">+{items.length - 2} more</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Booking ${selected.booking_number}` : "Booking"}
        wide
      >
        {selected && (
          <div className="space-y-5">
            {actionError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {actionError}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Customer" value={selected.customer_name} />
              <Detail label="Email" value={selected.email} />
              <Detail label="Phone" value={selected.phone} />
              <Detail label="Company" value={selected.company || "—"} />
              <Detail label="Service" value={selected.service} />
              <Detail label="Meeting method" value={selected.meeting_method} />
              <Detail
                label="Date &amp; time"
                value={`${formatDate(selected.appointment_date)} · ${formatTime(selected.start_time)} – ${formatTime(selected.end_time)} (${selected.timezone})`}
              />
              <Detail label="Booked on" value={formatDateTime(selected.created_at)} />
            </div>

            {selected.project_description && (
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500">Project description</p>
                <p className="mt-1 whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-slate-200">
                  {selected.project_description}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-primary px-4 py-2"
                disabled={saving || selected.status === "Confirmed"}
                onClick={() => updateAppointment(selected.id, { status: "Confirmed" as AppointmentStatus })}
              >
                <Check className="h-4 w-4" /> Approve
              </button>
              <button
                type="button"
                className="btn-secondary px-4 py-2"
                disabled={saving || selected.status === "Completed"}
                onClick={() => updateAppointment(selected.id, { status: "Completed" as AppointmentStatus })}
              >
                Mark completed
              </button>
              <button
                type="button"
                className="btn-secondary px-4 py-2 border-red-500/30 text-red-300"
                disabled={saving || selected.status === "Rejected"}
                onClick={() => updateAppointment(selected.id, { status: "Rejected" as AppointmentStatus })}
              >
                <X className="h-4 w-4" /> Reject
              </button>
              <button
                type="button"
                className="btn-secondary px-4 py-2 border-red-500/30 text-red-300"
                disabled={saving || selected.status === "Cancelled"}
                onClick={() => updateAppointment(selected.id, { status: "Cancelled" as AppointmentStatus })}
              >
                <Ban className="h-4 w-4" /> Cancel
              </button>
            </div>

            <div className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="appt-link">
                  Meeting link
                </label>
                <div className="flex gap-2">
                  <input
                    id="appt-link"
                    className="input"
                    placeholder="https://meet.google.com/…"
                    value={linkDraft}
                    onChange={(e) => setLinkDraft(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-secondary shrink-0 px-4"
                    disabled={saving || linkDraft === (selected.meeting_link ?? "")}
                    onClick={() => updateAppointment(selected.id, { meeting_link: linkDraft || null })}
                  >
                    Save
                  </button>
                </div>
              </div>

              <div>
                <label className="label" htmlFor="appt-status">
                  Status
                </label>
                <select
                  id="appt-status"
                  className="input"
                  value={selected.status}
                  disabled={saving}
                  onChange={(e) =>
                    updateAppointment(selected.id, { status: e.target.value as AppointmentStatus })
                  }
                >
                  {APPOINTMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <p className="label">Reschedule</p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="date"
                  className="input w-auto"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  aria-label="New date"
                />
                <input
                  type="time"
                  className="input w-auto"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  aria-label="New start time"
                />
                <button
                  type="button"
                  className="btn-secondary px-4"
                  disabled={saving || !newDate || !newTime}
                  onClick={reschedule}
                >
                  Reschedule &amp; confirm
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                The end time is calculated from the slot length for that weekday. Overlapping
                confirmed bookings are rejected automatically.
              </p>
            </div>

            <div className="border-t border-white/10 pt-5">
              <label className="label" htmlFor="appt-notes">
                Admin notes
              </label>
              <textarea
                id="appt-notes"
                rows={3}
                className="input resize-y"
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
              />
              <button
                type="button"
                className="btn-secondary mt-3"
                disabled={saving || notesDraft === (selected.admin_notes ?? "")}
                onClick={() => updateAppointment(selected.id, { admin_notes: notesDraft })}
              >
                Save notes
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-0.5 break-words text-sm text-slate-200">{value}</p>
    </div>
  );
}
