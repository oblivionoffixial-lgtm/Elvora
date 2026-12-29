import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildMonthAvailability,
  currentMonth,
  monthRange,
  todayDateOnly,
} from "@/lib/utils/availability";
import { COMPANY_TIMEZONE } from "@/lib/constants";
import type { AvailabilityRow } from "@/types";
import type { BusySlot } from "@/lib/utils/availability";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") || currentMonth(COMPANY_TIMEZONE);

  if (!/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: "Invalid month format. Use YYYY-MM." }, { status: 400 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { days: [], configured: false, error: "Booking is not available yet — the backend is not configured." },
      { status: 200 }
    );
  }

  const { start, end } = monthRange(month);

  const [availabilityRes, appointmentsRes] = await Promise.all([
    supabase.from("availability").select("*"),
    supabase
      .from("appointments")
      .select("appointment_date,start_time,end_time")
      .in("status", ["Pending", "Confirmed"])
      .gte("appointment_date", start)
      .lt("appointment_date", end),
  ]);

  if (availabilityRes.error) {
    return NextResponse.json({ error: "Could not load availability." }, { status: 500 });
  }

  const days = buildMonthAvailability({
    month,
    rows: (availabilityRes.data ?? []) as AvailabilityRow[],
    busy: (appointmentsRes.data ?? []) as BusySlot[],
    today: todayDateOnly(COMPANY_TIMEZONE),
  });

  return NextResponse.json({ days, configured: true });
}
