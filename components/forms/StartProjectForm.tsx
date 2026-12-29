"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { BUDGET_OPTIONS, SERVICE_OPTIONS, TIMELINE_OPTIONS } from "@/lib/constants";
import { inquirySchema } from "@/lib/validations/inquiry";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  projectTitle: string;
  description: string;
  budget: string;
  timeline: string;
  referenceUrl: string;
  additionalNotes: string;
  website: string;
};

const INITIAL: FormState = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  projectTitle: "",
  description: "",
  budget: "",
  timeline: "",
  referenceUrl: "",
  additionalNotes: "",
  website: "",
};

type Success = { inquiryNumber: string; status: string };

export default function StartProjectForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function validate() {
    const result = inquirySchema.safeParse(form);
    if (result.success) return null;
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return fieldErrors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const fieldErrors = validate();
    if (fieldErrors) {
      setErrors(fieldErrors);
      const firstKey = Object.keys(fieldErrors)[0];
      document.getElementById(firstKey)?.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById(firstKey)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerError(data.error || "Something went wrong. Please try again.");
        return;
      }

      setSuccess({ inquiryNumber: data.inquiryNumber, status: data.status });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="glass mx-auto max-w-2xl p-8 text-center sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h2 className="mt-6 text-2xl font-semibold text-white">Inquiry submitted</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          Thank you, {form.fullName.split(" ")[0]}. We have received your project details and will
          reply to <span className="text-slate-200">{form.email}</span>.
        </p>

        <div className="mx-auto mt-6 max-w-sm rounded-xl border border-accent/30 bg-accent/10 px-5 py-4">
          <p className="text-xs uppercase tracking-widest text-slate-400">Your inquiry ID</p>
          <p className="mt-1 font-mono text-lg font-semibold text-white">{success.inquiryNumber}</p>
          <p className="mt-1 text-xs text-slate-400">Status: {success.status}</p>
        </div>

        <p className="mt-5 text-xs text-slate-500">
          Keep this ID for reference. You can quote it in any follow-up message.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/book-call" className="btn-primary">
            Book a consultation too
          </Link>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setForm(INITIAL);
              setSuccess(null);
              setErrors({});
            }}
          >
            Submit another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {/* Honeypot — hidden from real users, catches bots */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => update("website", e.target.value)}
        />
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Section 1 — Your details */}
      <fieldset className="glass space-y-5 p-6 sm:p-8">
        <legend className="sr-only">Your details</legend>
        <div>
          <span className="font-mono text-xs text-accent-light">01</span>
          <h2 className="mt-1 text-xl font-semibold text-white">Your details</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="fullName">
              Full name <span className="text-red-400">*</span>
            </label>
            <input
              id="fullName"
              className="input"
              placeholder="e.g. Aditi Sharma"
              autoComplete="name"
              value={form.fullName}
              onChange={(e) => update("fullName", e.target.value)}
            />
            {errors.fullName && <p className="error-text">{errors.fullName}</p>}
          </div>

          <div>
            <label className="label" htmlFor="email">
              Email address <span className="text-red-400">*</span>
            </label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />
            {errors.email && <p className="error-text">{errors.email}</p>}
          </div>

          <div>
            <label className="label" htmlFor="phone">
              Phone number <span className="text-red-400">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              className="input"
              placeholder="+91 98765 43210"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
            {errors.phone && <p className="error-text">{errors.phone}</p>}
          </div>

          <div>
            <label className="label" htmlFor="company">
              Company name <span className="text-slate-500">(optional)</span>
            </label>
            <input
              id="company"
              className="input"
              placeholder="Your company or brand"
              autoComplete="organization"
              value={form.company}
              onChange={(e) => update("company", e.target.value)}
            />
            {errors.company && <p className="error-text">{errors.company}</p>}
          </div>
        </div>
      </fieldset>

      {/* Section 2 — Project details */}
      <fieldset className="glass space-y-5 p-6 sm:p-8">
        <legend className="sr-only">Project details</legend>
        <div>
          <span className="font-mono text-xs text-accent-light">02</span>
          <h2 className="mt-1 text-xl font-semibold text-white">Project details</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="service">
              Service required <span className="text-red-400">*</span>
            </label>
            <select
              id="service"
              className="input"
              value={form.service}
              onChange={(e) => update("service", e.target.value)}
            >
              <option value="">Select a service</option>
              {SERVICE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.service && <p className="error-text">{errors.service}</p>}
          </div>

          <div>
            <label className="label" htmlFor="projectTitle">
              Project title <span className="text-red-400">*</span>
            </label>
            <input
              id="projectTitle"
              className="input"
              placeholder="e.g. Online store for my bakery"
              value={form.projectTitle}
              onChange={(e) => update("projectTitle", e.target.value)}
            />
            {errors.projectTitle && <p className="error-text">{errors.projectTitle}</p>}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="description">
            Project description <span className="text-red-400">*</span>
          </label>
          <textarea
            id="description"
            rows={5}
            className="input resize-y"
            placeholder="What are you building? Who is it for? What problem should it solve?"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
          <div className="mt-1.5 flex items-center justify-between">
            {errors.description ? (
              <p className="error-text !mt-0">{errors.description}</p>
            ) : (
              <p className="text-xs text-slate-500">At least 20 characters.</p>
            )}
            <p className="text-xs text-slate-500">{form.description.length}/5000</p>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="referenceUrl">
            Reference website <span className="text-slate-500">(optional)</span>
          </label>
          <input
            id="referenceUrl"
            type="url"
            className="input"
            placeholder="https://example.com"
            value={form.referenceUrl}
            onChange={(e) => update("referenceUrl", e.target.value)}
          />
          {errors.referenceUrl && <p className="error-text">{errors.referenceUrl}</p>}
        </div>
      </fieldset>

      {/* Section 3 — Budget & timeline */}
      <fieldset className="glass space-y-5 p-6 sm:p-8">
        <legend className="sr-only">Budget and timeline</legend>
        <div>
          <span className="font-mono text-xs text-accent-light">03</span>
          <h2 className="mt-1 text-xl font-semibold text-white">Budget &amp; timeline</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="budget">
              Estimated budget <span className="text-red-400">*</span>
            </label>
            <select
              id="budget"
              className="input"
              value={form.budget}
              onChange={(e) => update("budget", e.target.value)}
            >
              <option value="">Select a budget range</option>
              {BUDGET_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.budget && <p className="error-text">{errors.budget}</p>}
          </div>

          <div>
            <label className="label" htmlFor="timeline">
              Expected timeline <span className="text-red-400">*</span>
            </label>
            <select
              id="timeline"
              className="input"
              value={form.timeline}
              onChange={(e) => update("timeline", e.target.value)}
            >
              <option value="">Select a timeline</option>
              {TIMELINE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.timeline && <p className="error-text">{errors.timeline}</p>}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="additionalNotes">
            Additional notes <span className="text-slate-500">(optional)</span>
          </label>
          <textarea
            id="additionalNotes"
            rows={3}
            className="input resize-y"
            placeholder="Anything else we should know — deadlines, existing tools, links, etc."
            value={form.additionalNotes}
            onChange={(e) => update("additionalNotes", e.target.value)}
          />
          {errors.additionalNotes && <p className="error-text">{errors.additionalNotes}</p>}
        </div>
      </fieldset>

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Fields marked <span className="text-red-400">*</span> are required. We never share your
          details with third parties.
        </p>
        <button type="submit" className="btn-primary px-7 py-3.5" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit inquiry
            </>
          )}
        </button>
      </div>
    </form>
  );
}
