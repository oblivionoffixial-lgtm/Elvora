"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DAY_NAMES } from "@/lib/constants";
import { formatDate } from "@/lib/utils/format";
import type { AvailabilityRow } from "@/types";
import {
  AdminPageHeader,
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/dashboard/ui";

type WeeklyDraft = {
  id: string;
  day_of_week: number;
  is_working: boolean;
  start_time: string;
  end_time: string;
  slot_minutes: number;
};

export default function AdminAvailabilityPage() {
  const [weekly, setWeekly] = useState<WeeklyDraft[]>([]);
  const [blocked, setBlocked] = useState<AvailabilityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [blockDate, setBlockDate] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [blockError, setBlockError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase.from("availability").select("*");
      if (err) throw err;
      const rows = (data ?? []) as AvailabilityRow[];

      const week = rows
        .filter((r) => r.day_of_week !== null)
        .map((r) => ({
          id: r.id,
          day_of_week: r.day_of_week as number,
          is_working: r.is_working,
          start_time: r.start_time.slice(0, 5),
          end_time: r.end_time.slice(0, 5),
          slot_minutes: r.slot_minutes,
        }))
        .sort((a, b) => a.day_of_week - b.day_of_week);

      setWeekly(week);
      setBlocked(
        rows
          .filter((r) => r.blocked_date !== null)
          .sort((a, b) => (a.blocked_date ?? "").localeCompare(b.blocked_date ?? ""))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load availability.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function updateDay(day: number, patch: Partial<WeeklyDraft>) {
    setWeekly((prev) => prev.map((w) => (w.day_of_week === day ? { ...w, ...patch } : w)));
    setMessage(null);
  }

  async function saveWeekly() {
    for (const row of weekly) {
      if (row.is_working && row.end_time <= row.start_time) {
        setSaveError(`${DAY_NAMES[row.day_of_week]}: end time must be after start time.`);
        return;
      }
    }
    setSaving(true);
    setSaveError(null);
    setMessage(null);
    try {
      const supabase = createClient();
      for (const row of weekly) {
        const { error: err } = await supabase
          .from("availability")
          .update({
            is_working: row.is_working,
            start_time: row.start_time,
            end_time: row.end_time,
            slot_minutes: row.slot_minutes,
          })
          .eq("id", row.id);
        if (err) throw err;
      }
      setMessage("Working hours saved.");
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not save working hours.");
    } finally {
      setSaving(false);
    }
  }

  async function addBlockedDate() {
    setBlockError(null);
    if (!blockDate) {
      setBlockError("Please choose a date to block.");
      return;
    }
    if (blocked.some((b) => b.blocked_date === blockDate)) {
      setBlockError("That date is already blocked.");
      return;
    }
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("availability")
        .insert({ blocked_date: blockDate, reason: blockReason.trim() || null, is_working: false })
        .select("*")
        .single();
      if (err) throw err;
      setBlocked((prev) =>
        [...prev, data as AvailabilityRow].sort((a, b) =>
          (a.blocked_date ?? "").localeCompare(b.blocked_date ?? "")
        )
      );
      setBlockDate("");
      setBlockReason("");
    } catch (e) {
      setBlockError(e instanceof Error ? e.message : "Could not block that date.");
    }
  }

  async function removeBlocked(id: string) {
    try {
      const supabase = createClient();
      const { error: err } = await supabase.from("availability").delete().eq("id", id);
      if (err) throw err;
      setBlocked((prev) => prev.filter((b) => b.id !== id));
    } catch (e) {
      setBlockError(e instanceof Error ? e.message : "Could not unblock that date.");
    }
  }

  const slotPreview = useMemo(() => {
    return weekly
      .filter((w) => w.is_working)
      .map((w) => {
        const count = Math.max(
          0,
          Math.floor(
            (Number(w.end_time.slice(0, 2)) * 60 +
              Number(w.end_time.slice(3, 5)) -
              (Number(w.start_time.slice(0, 2)) * 60 + Number(w.start_time.slice(3, 5)))) /
              Math.max(5, w.slot_minutes)
          )
        );
        return { day: DAY_NAMES[w.day_of_week], count };
      });
  }, [weekly]);

  return (
    <div>
      <AdminPageHeader
        title="Availability Settings"
        description="Working days, hours, slot length and blocked dates for consultation bookings."
      />

      {loading ? (
        <LoadingState label="Loading availability…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-8">
          <section className="glass p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-semibold text-white">Weekly working hours</h2>
              <p className="text-xs text-slate-500">Times are in the company timezone (Asia/Kolkata).</p>
            </div>

            {saveError && (
              <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {saveError}
              </p>
            )}
            {message && (
              <p className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                {message}
              </p>
            )}

            <div className="mt-5 space-y-2">
              {weekly.map((row) => (
                <div
                  key={row.day_of_week}
                  className="grid grid-cols-2 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:grid-cols-[140px_90px_1fr_1fr_120px]"
                >
                  <span className="text-sm font-medium text-white">{DAY_NAMES[row.day_of_week]}</span>

                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-blue-500"
                      checked={row.is_working}
                      onChange={(e) => updateDay(row.day_of_week, { is_working: e.target.checked })}
                    />
                    Working
                  </label>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">From</span>
                    <input
                      type="time"
                      className="input px-2 py-1.5 text-xs"
                      value={row.start_time}
                      disabled={!row.is_working}
                      onChange={(e) => updateDay(row.day_of_week, { start_time: e.target.value })}
                      aria-label={`${DAY_NAMES[row.day_of_week]} start time`}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">To</span>
                    <input
                      type="time"
                      className="input px-2 py-1.5 text-xs"
                      value={row.end_time}
                      disabled={!row.is_working}
                      onChange={(e) => updateDay(row.day_of_week, { end_time: e.target.value })}
                      aria-label={`${DAY_NAMES[row.day_of_week]} end time`}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Slot</span>
                    <input
                      type="number"
                      min={5}
                      max={240}
                      className="input px-2 py-1.5 text-xs"
                      value={row.slot_minutes}
                      disabled={!row.is_working}
                      onChange={(e) =>
                        updateDay(row.day_of_week, { slot_minutes: Number(e.target.value) })
                      }
                      aria-label={`${DAY_NAMES[row.day_of_week]} slot length in minutes`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Slots per working day:{" "}
                {slotPreview.map((p) => `${p.day.slice(0, 3)} ${p.count}`).join(" · ")}
              </p>
              <button type="button" className="btn-primary" onClick={saveWeekly} disabled={saving}>
                {saving ? "Saving…" : "Save working hours"}
              </button>
            </div>
          </section>

          <section className="glass p-5">
            <h2 className="text-base font-semibold text-white">Blocked dates</h2>
            <p className="mt-1 text-sm text-slate-400">
              Blocked dates are hidden from the booking calendar.
            </p>

            {blockError && (
              <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {blockError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-end gap-3">
              <div>
                <label className="label" htmlFor="block-date">
                  Date
                </label>
                <input
                  id="block-date"
                  type="date"
                  className="input w-auto"
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                />
              </div>
              <div className="min-w-[180px] flex-1">
                <label className="label" htmlFor="block-reason">
                  Reason (optional)
                </label>
                <input
                  id="block-reason"
                  className="input"
                  placeholder="e.g. Public holiday"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                />
              </div>
              <button type="button" className="btn-secondary" onClick={addBlockedDate}>
                <Plus className="h-4 w-4" /> Block date
              </button>
            </div>

            {blocked.length === 0 ? (
              <div className="mt-5">
                <EmptyState title="No blocked dates" description="All working days are bookable." />
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-white/5 rounded-xl border border-white/10">
                {blocked.map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-white">
                        {formatDate(row.blocked_date)}
                      </p>
                      <p className="text-xs text-slate-400">{row.reason || "No reason given"}</p>
                    </div>
                    <button
                      type="button"
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-300"
                      onClick={() => removeBlocked(row.id)}
                      aria-label="Remove blocked date"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
