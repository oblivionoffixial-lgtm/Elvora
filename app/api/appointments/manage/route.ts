import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cancelSchema } from "@/lib/validations/appointment";
import { clientKey, rateLimit } from "@/lib/utils/rate-limit";
import { buildMonthAvailability, todayDateOnly } from "@/lib/utils/availability";
import { COMPANY_TIMEZONE } from "@/lib/constants";
import type { AvailabilityRow } from "@/types";
import type { BusySlot } from "@/lib/utils/availability";

/** Cancel or reschedule a booking using the booking number + email. */
export async function POST(request: Request) {
  const limit = rateLimit(`manage:${clientKey(request)}`, 10);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = cancelSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide your booking number and email." }, { status: 422 });
  }

  const data = parsed.data;
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "The backend is not configured." }, { status: 503 });
  }

  const { data: existing, error: findError } = await supabase
    .from("appointments")
    .select("*")
    .eq("booking_number", data.bookingNumber)
    .ilike("email", data.email)
    .maybeSingle();

  if (findError) {
    return NextResponse.json({ error: "Could not look up the booking." }, { status: 500 });
  }
  if (!existing) {
    return NextResponse.json({ error: "No booking found with that booking number and email." }, { status: 404 });
  }
  if (!["Pending", "Confirmed"].includes(existing.status)) {
    return NextResponse.json(
      { error: `This booking is already ${existing.status.toLowerCase()} and cannot be changed.` },
      { status: 409 }
    );
  }

  if (data.action === "cancel") {
    const { data: updated, error } = await supabase
      .from("appointments")
      .update({ status: "Cancelled" })
      .eq("id", existing.id)
      .select("booking_number, status, appointment_date, start_time")
      .single();

    if (error) {
      return NextResponse.json({ error: "Could not cancel the booking." }, { status: 500 });
    }
    return NextResponse.json({ success: true, appointment: updated });
  }

  // Reschedule
  if (!data.date || !data.startTime) {
    return NextResponse.json({ error: "Please choose a new date and time." }, { status: 422 });
  }

  const today = todayDateOnly(COMPANY_TIMEZONE);
  if (data.date < today) {
    return NextResponse.json({ error: "Please choose a date in the future." }, { status: 422 });
  }

  const [{ data: rows }, { data: busy }] = await Promise.all([
    supabase.from("availability").select("*"),
    supabase
      .from("appointments")
      .select("appointment_date,start_time,end_time")
      .in("status", ["Pending", "Confirmed"])
      .eq("appointment_date", data.date)
      .neq("id", existing.id),
  ]);

  const days = buildMonthAvailability({
    month: data.date.slice(0, 7),
    rows: (rows ?? []) as AvailabilityRow[],
    busy: (busy ?? []) as BusySlot[],
    today,
  });
  const slot = days.find((d) => d.date === data.date)?.slots.find((s) => s.start === data.startTime);

  if (!slot) {
    return NextResponse.json({ error: "That slot is not available. Please pick another time." }, { status: 409 });
  }

  const { data: updated, error } = await supabase
    .from("appointments")
    .update({
      appointment_date: data.date,
      start_time: slot.start,
      end_time: slot.end,
      status: "Pending",
    })
    .eq("id", existing.id)
    .select("booking_number, status, appointment_date, start_time, end_time")
    .single();

  if (error) {
    if (error.code === "23P01") {
      return NextResponse.json({ error: "That slot was just taken. Please choose another time." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not reschedule the booking." }, { status: 500 });
  }

  return NextResponse.json({ success: true, appointment: updated });
}
