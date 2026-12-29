import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { appointmentSchema } from "@/lib/validations/appointment";
import { clientKey, rateLimit } from "@/lib/utils/rate-limit";
import { buildMonthAvailability, todayDateOnly } from "@/lib/utils/availability";
import { COMPANY_TIMEZONE } from "@/lib/constants";
import type { AvailabilityRow } from "@/types";
import type { BusySlot } from "@/lib/utils/availability";

export async function POST(request: Request) {
  const limit = rateLimit(`appointment:${clientKey(request)}`, 5);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many booking attempts. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json({ error: "Please fix the highlighted fields.", fieldErrors }, { status: 422 });
  }

  const data = parsed.data;
  if (data.website) return NextResponse.json({ error: "Spam detected." }, { status: 400 });

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Booking is not available yet — the backend is not configured. Please email us instead." },
      { status: 503 }
    );
  }

  const today = todayDateOnly(COMPANY_TIMEZONE);
  if (data.date < today) {
    return NextResponse.json({ error: "Please choose a date in the future." }, { status: 422 });
  }

  // Re-check the slot against live availability so unavailable slots cannot be forced
  const month = data.date.slice(0, 7);
  const [{ data: rows, error: rowsError }, { data: busy }] = await Promise.all([
    supabase.from("availability").select("*"),
    supabase
      .from("appointments")
      .select("appointment_date,start_time,end_time")
      .in("status", ["Pending", "Confirmed"])
      .eq("appointment_date", data.date),
  ]);

  if (rowsError) {
    return NextResponse.json({ error: "Could not verify availability." }, { status: 500 });
  }

  const days = buildMonthAvailability({
    month,
    rows: (rows ?? []) as AvailabilityRow[],
    busy: (busy ?? []) as BusySlot[],
    today,
  });

  const day = days.find((d) => d.date === data.date);
  const slot = day?.slots.find((s) => s.start === data.startTime);

  if (!slot) {
    return NextResponse.json(
      { error: "That slot is no longer available. Please pick another time." },
      { status: 409 }
    );
  }

  const { data: inserted, error } = await supabase
    .from("appointments")
    .insert({
      customer_name: data.fullName,
      email: data.email,
      phone: data.phone,
      company: data.company || null,
      service: data.service,
      project_description: data.description,
      appointment_date: data.date,
      start_time: slot.start,
      end_time: slot.end,
      timezone: data.timezone || COMPANY_TIMEZONE,
      meeting_method: data.meetingMethod,
      status: "Pending",
    })
    .select(
      "booking_number, appointment_date, start_time, end_time, status, meeting_method, service, customer_name, email, phone, company, timezone"
    )
    .single();

  if (error) {
    // 23P01 = exclusion constraint violation (another booking took the slot)
    if (error.code === "23P01") {
      return NextResponse.json(
        { error: "That slot was just booked by someone else. Please choose another time." },
        { status: 409 }
      );
    }
    console.error("Appointment insert failed:", error);
    return NextResponse.json({ error: "Could not save your booking. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ success: true, appointment: inserted }, { status: 201 });
}
