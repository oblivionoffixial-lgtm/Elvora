import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { inquirySchema } from "@/lib/validations/inquiry";
import { clientKey, rateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: Request) {
  // Rate limiting: 5 submissions per 10 minutes per IP
  const limit = rateLimit(`inquiry:${clientKey(request)}`, 5);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { error: "Please fix the highlighted fields.", fieldErrors },
      { status: 422 }
    );
  }

  const data = parsed.data;

  // Honeypot filled in -> silently reject
  if (data.website) {
    return NextResponse.json({ error: "Spam detected." }, { status: 400 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Submissions are not available yet — the backend is not configured. Please email us instead." },
      { status: 503 }
    );
  }

  const { data: inserted, error } = await supabase
    .from("inquiries")
    .insert({
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      company: data.company || null,
      service: data.service,
      project_title: data.projectTitle,
      description: data.description,
      budget: data.budget,
      timeline: data.timeline,
      reference_url: data.referenceUrl || null,
      additional_notes: data.additionalNotes || null,
    })
    .select("inquiry_number, created_at, status")
    .single();

  if (error || !inserted) {
    console.error("Inquiry insert failed:", error);
    return NextResponse.json({ error: "Could not save your inquiry. Please try again." }, { status: 500 });
  }

  return NextResponse.json(
    {
      success: true,
      inquiryNumber: inserted.inquiry_number,
      status: inserted.status,
      createdAt: inserted.created_at,
    },
    { status: 201 }
  );
}
