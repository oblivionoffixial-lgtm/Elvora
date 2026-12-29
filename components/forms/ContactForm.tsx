"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  website: string;
};

const INITIAL: FormState = {
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  website: "",
};

export default function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [inquiryNumber, setInquiryNumber] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const localErrors: Record<string, string> = {};
    if (form.fullName.trim().length < 2) localErrors.fullName = "Please enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      localErrors.email = "Enter a valid email address";
    if (!/^[+]?[\d\s\-()]{8,18}$/.test(form.phone.trim()))
      localErrors.phone = "Enter a valid phone number (e.g. +91 98765 43210)";
    if (form.subject.trim().length < 3) localErrors.subject = "Please add a subject";
    if (form.message.trim().length < 20)
      localErrors.message = "Please write at least 20 characters";

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          company: "",
          service: "Other",
          projectTitle: form.subject,
          description: form.message,
          budget: "Not decided",
          timeline: "Not decided",
          referenceUrl: "",
          additionalNotes: "Sent from the Contact page.",
          website: form.website,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) {
          const mapped: Record<string, string> = {};
          if (data.fieldErrors.projectTitle) mapped.subject = data.fieldErrors.projectTitle;
          if (data.fieldErrors.description) mapped.message = data.fieldErrors.description;
          if (data.fieldErrors.fullName) mapped.fullName = data.fieldErrors.fullName;
          if (data.fieldErrors.email) mapped.email = data.fieldErrors.email;
          if (data.fieldErrors.phone) mapped.phone = data.fieldErrors.phone;
          setErrors(mapped);
        }
        setServerError(data.error || "Something went wrong. Please try again.");
        return;
      }

      setInquiryNumber(data.inquiryNumber);
      setForm(INITIAL);
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (inquiryNumber) {
    return (
      <div className="glass p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h3 className="mt-5 text-xl font-semibold text-white">Message received</h3>
        <p className="mt-2 text-sm text-slate-400">
          Thanks for reaching out. We will reply to your email address.
        </p>
        <p className="mt-4 font-mono text-sm text-accent-light">Reference: {inquiryNumber}</p>
        <button
          type="button"
          className="btn-secondary mt-6"
          onClick={() => setInquiryNumber(null)}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="glass space-y-5 p-6 sm:p-8">
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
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

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="contact-name">
            Full name <span className="text-red-400">*</span>
          </label>
          <input
            id="contact-name"
            className="input"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
          />
          {errors.fullName && <p className="error-text">{errors.fullName}</p>}
        </div>

        <div>
          <label className="label" htmlFor="contact-email">
            Email <span className="text-red-400">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            className="input"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>

        <div>
          <label className="label" htmlFor="contact-phone">
            Phone <span className="text-red-400">*</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            className="input"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
          {errors.phone && <p className="error-text">{errors.phone}</p>}
        </div>

        <div>
          <label className="label" htmlFor="contact-subject">
            Subject <span className="text-red-400">*</span>
          </label>
          <input
            id="contact-subject"
            className="input"
            placeholder="What is this about?"
            value={form.subject}
            onChange={(e) => update("subject", e.target.value)}
          />
          {errors.subject && <p className="error-text">{errors.subject}</p>}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="contact-message">
          Message <span className="text-red-400">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={5}
          className="input resize-y"
          placeholder="Tell us how we can help…"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
        />
        {errors.message && <p className="error-text">{errors.message}</p>}
      </div>

      <button type="submit" className="btn-primary w-full py-3.5 sm:w-auto sm:px-7" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send message
          </>
        )}
      </button>
    </form>
  );
}
