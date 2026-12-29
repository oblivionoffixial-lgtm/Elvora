import type { AvailabilityRow, DayAvailability } from "@/types";
import { addMinutes, formatTime, toDateOnly } from "@/lib/utils/format";

export interface BusySlot {
  appointment_date: string;
  start_time: string;
  end_time: string;
}

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function buildSlots(startTime: string, endTime: string, slotMinutes: number) {
  const slots: { start: string; end: string }[] = [];
  let cursor = startTime.slice(0, 5);
  const end = toMinutes(endTime.slice(0, 5));

  // Guard against bad data causing an infinite loop
  for (let i = 0; i < 500; i++) {
    const next = addMinutes(cursor, slotMinutes);
    if (toMinutes(next) > end) break;
    slots.push({ start: cursor, end: next });
    cursor = next;
  }
  return slots;
}

export function todayDateOnly(timezone = "Asia/Kolkata") {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(new Date());
}

export function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 1));
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

export function monthDays(month: string) {
  const [y, m] = month.split("-").map(Number);
  const days: string[] = [];
  const cursor = new Date(Date.UTC(y, m - 1, 1));
  while (cursor.getUTCMonth() === m - 1) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

/**
 * Builds the bookable days + slots for one month (YYYY-MM).
 * A slot is removed if it overlaps a Pending/Confirmed appointment or if the
 * date is blocked in the availability table.
 */
export function buildMonthAvailability(opts: {
  month: string;
  rows: AvailabilityRow[];
  busy: BusySlot[];
  today?: string;
  maxDaysAhead?: number;
}): DayAvailability[] {
  const { month, rows, busy, today = todayDateOnly(), maxDaysAhead = 60 } = opts;

  const weekly = new Map<number, AvailabilityRow>();
  const blocked = new Set<string>();
  for (const row of rows) {
    if (row.day_of_week !== null && row.day_of_week !== undefined) weekly.set(row.day_of_week, row);
    if (row.blocked_date) blocked.add(row.blocked_date.slice(0, 10));
  }

  const busyByDate = new Map<string, BusySlot[]>();
  for (const b of busy) {
    const key = b.appointment_date.slice(0, 10);
    const list = busyByDate.get(key) ?? [];
    list.push(b);
    busyByDate.set(key, list);
  }

  const limit = new Date(`${today}T00:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() + maxDaysAhead);
  const limitDate = limit.toISOString().slice(0, 10);

  const result: DayAvailability[] = [];

  for (const date of monthDays(month)) {
    if (date < today) continue;
    if (date > limitDate) continue;
    if (blocked.has(date)) continue;

    const dow = new Date(`${date}T00:00:00Z`).getUTCDay();
    const row = weekly.get(dow);
    if (!row || !row.is_working) continue;

    const taken = busyByDate.get(date) ?? [];
    const slots = buildSlots(row.start_time, row.end_time, row.slot_minutes)
      .filter((slot) => {
        const s = toMinutes(slot.start);
        const e = toMinutes(slot.end);
        return !taken.some((b) => {
          const bs = toMinutes(b.start_time.slice(0, 5));
          const be = toMinutes(b.end_time.slice(0, 5));
          return s < be && e > bs;
        });
      })
      .map((slot) => ({ ...slot, label: formatTime(slot.start) }));

    if (slots.length > 0) result.push({ date, slots });
  }

  return result;
}

export function nextMonth(month: string) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m, 1));
  return d.toISOString().slice(0, 7);
}

export function currentMonth(timezone = "Asia/Kolkata") {
  return todayDateOnly(timezone).slice(0, 7);
}

export function dateOnlyFromNow(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return toDateOnly(d);
}
