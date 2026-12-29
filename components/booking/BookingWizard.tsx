"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageCircle,
  Phone,
  Video,
} from "lucide-react";
import { COMPANY_TIMEZONE, MEETING_METHODS, SERVICE_OPTIONS } from "@/lib/constants";
import { formatTime } from "@/lib/utils/format";
import type { DayAvailability } from "@/types";

const STEPS = ["Your details", "Consultation", "Date", "Time", "Meeting", "Confirm"] as const;

const MEETING_ICONS = {
  "Google Meet": Video,
  "Phone Call": Phone,
  WhatsApp: MessageCircle,
} as const;

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  description: string;
  meetingMethod: string;
};

const INITIAL_FORM: FormState = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  description: "",
  meetingMethod: "Google Meet",
};

type Confirmed = {
  booking_number: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  meeting_method: string;
  service: string;
  customer_name: string;
  email: string;
  phone: string;
  company: string | null;
  timezone: string;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function monthString(year: number, month: number) {
  return `${year}-${pad(month + 1)}`;
}

function monthMatrix(year: number, month: number) {
  const startDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array(startDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${year}-${pad(month + 1)}-${pad(d)}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function prettyDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

export default function BookingWizard() {
  const now = new Date();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [days, setDays] = useState<DayAvailability[]>([]);
  const [availLoading, setAvailLoading] = useState(true);
  const [availError, setAvailError] = useState<string | null>(null);
  const [configured, setConfigured] = useState(true);

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null);
  const [rescheduling, setRescheduling] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const month = monthString(viewYear, viewMonth);
  const currentMonthString = monthString(now.getFullYear(), now.getMonth());

  const loadAvailability = useCallback(async (monthKey: string) => {
    setAvailLoading(true);
    setAvailError(null);
    try {
      const res = await fetch(`/api/availability?month=${monthKey}`);
      const data = await res.json();
      if (!res.ok) {
        setAvailError(data.error || "Could not load available dates.");
        setDays([]);
        return;
      }
      setConfigured(data.configured !== false);
      setDays(data.days ?? []);
      if (data.error) setAvailError(data.error);
    } catch {
      setAvailError("Could not load available dates. Please check your connection.");
      setDays([]);
    } finally {
      setAvailLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAvailability(month);
  }, [month, loadAvailability]);

  const slotsByDate = useMemo(() => {
    const map = new Map<string, DayAvailability["slots"]>();
    for (const day of days) map.set(day.date, day.slots);
    return map;
  }, [days]);

  const cells = useMemo(() => monthMatrix(viewYear, viewMonth), [viewYear, viewMonth]);
  const selectedSlots = selectedDate ? slotsByDate.get(selectedDate) ?? [] : [];

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function validateStep(current: number): Record<string, string> | null {
    const errs: Record<string, string> = {};
    if (current === 0) {
      if (form.fullName.trim().length < 2) errs.fullName = "Please enter your full name";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
        errs.email = "Enter a valid email address";
      if (!/^[+]?[\d\s\-()]{8,18}$/.test(form.phone.trim()))
        errs.phone = "Enter a valid phone number (e.g. +91 98765 43210)";
    }
    if (current === 1) {
      if (!form.service) errs.service = "Please choose the service you are interested in";
      if (form.description.trim().length < 10)
        errs.description = "Please describe your project briefly (at least 10 characters)";
    }
    if (current === 2 && !selectedDate) errs.date = "Please choose an available date";
    if (current === 3 && !selectedSlot) errs.startTime = "Please choose a time slot";
    return Object.keys(errs).length > 0 ? errs : null;
  }

  function next() {
    const errs = validateStep(step);
    if (errs) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStep((s) => Math.min(s + 1, 5));
  }

  function back() {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  }

  function changeMonth(delta: number) {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }

  const canGoPrev = month > currentMonthString;
  const canGoNext = month < monthString(now.getFullYear(), now.getMonth() + 3);

  async function submitBooking() {
    setServerError(null);
    setSubmitting(true);
    try {
      if (confirmed && rescheduling) {
        const res = await fetch("/api/appointments/manage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingNumber: confirmed.booking_number,
            email: confirmed.email,
            action: "reschedule",
            date: selectedDate,
            startTime: selectedSlot,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setServerError(data.error || "Could not reschedule. Please try again.");
          if (res.status === 409) {
            loadAvailability(month);
            setSelectedSlot("");
            setStep(3);
          }
          return;
        }
        setConfirmed((prev) =>
          prev
            ? {
                ...prev,
                appointment_date: data.appointment.appointment_date,
                start_time: data.appointment.start_time,
                end_time: data.appointment.end_time,
                status: data.appointment.status,
              }
            : prev
        );
        setRescheduling(false);
        setNotice("Your booking has been rescheduled.");
        return;
      }

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          company: form.company,
          service: form.service,
          description: form.description,
          date: selectedDate,
          startTime: selectedSlot,
          meetingMethod: form.meetingMethod,
          timezone: COMPANY_TIMEZONE,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerError(data.error || "Could not save your booking. Please try again.");
        if (res.status === 409) {
          loadAvailability(month);
          setSelectedSlot("");
          setStep(3);
        }
        return;
      }

      setConfirmed(data.appointment);
      setNotice(null);
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function cancelBooking() {
    if (!confirmed) return;
    setCancelling(true);
    setServerError(null);
    try {
      const res = await fetch("/api/appointments/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingNumber: confirmed.booking_number,
          email: confirmed.email,
          action: "cancel",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Could not cancel the booking.");
        return;
      }
      setConfirmed((prev) => (prev ? { ...prev, status: data.appointment.status } : prev));
      setNotice("Your booking has been cancelled.");
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setCancelling(false);
    }
  }

  /* ------------------------------ Confirmation view ------------------------------ */
  if (confirmed) {
    const isCancelled = confirmed.status === "Cancelled";
    return (
      <div className="glass p-6 sm:p-10">
        <div className="text-center">
          <span
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
              isCancelled ? "bg-red-500/15 text-red-400" : "bg-emerald-500/15 text-emerald-400"
            }`}
          >
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h2 className="mt-5 text-2xl font-semibold text-white">
            {isCancelled ? "Booking cancelled" : rescheduling ? "Pick a new slot" : "Consultation booked"}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {isCancelled
              ? "This booking has been cancelled. You can book a new consultation any time."
              : "We have received your booking request. You will get a confirmation once it is approved."}
          </p>
        </div>

        {notice && (
          <div className="mx-auto mt-5 max-w-md rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-center text-sm text-accent-light">
            {notice}
          </div>
        )}

        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-accent/30 bg-accent/10 p-5 text-center">
          <p className="text-xs uppercase tracking-widest text-slate-400">Booking reference</p>
          <p className="mt-1 font-mono text-xl font-semibold text-white">{confirmed.booking_number}</p>
          <p className="mt-1 text-xs text-slate-400">Status: {confirmed.status}</p>
        </div>

        <dl className="mx-auto mt-8 max-w-md space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Date</dt>
            <dd className="text-right text-slate-200">{prettyDate(confirmed.appointment_date)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Time</dt>
            <dd className="text-right text-slate-200">
              {formatTime(confirmed.start_time)} – {formatTime(confirmed.end_time)} ({confirmed.timezone})
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Name</dt>
            <dd className="text-right text-slate-200">{confirmed.customer_name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Email</dt>
            <dd className="text-right text-slate-200">{confirmed.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Phone</dt>
            <dd className="text-right text-slate-200">{confirmed.phone}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Service</dt>
            <dd className="text-right text-slate-200">{confirmed.service}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Meeting</dt>
            <dd className="text-right text-slate-200">{confirmed.meeting_method}</dd>
          </div>
        </dl>

        {serverError && (
          <p className="mx-auto mt-5 max-w-md rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-center text-sm text-red-300">
            {serverError}
          </p>
        )}

        {!isCancelled && (
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {rescheduling ? (
              <button type="button" className="btn-secondary" onClick={() => setRescheduling(false)}>
                Cancel reschedule
              </button>
            ) : (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setRescheduling(true);
                  setSelectedDate("");
                  setSelectedSlot("");
                  setNotice(null);
                  setStep(2);
                }}
              >
                Reschedule
              </button>
            )}
            <button
              type="button"
              className="btn-secondary border-red-500/30 text-red-300 hover:bg-red-500/10"
              onClick={cancelBooking}
              disabled={cancelling}
            >
              {cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Cancel booking
            </button>
          </div>
        )}

        {isCancelled && (
          <div className="mt-8 text-center">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setConfirmed(null);
                setForm(INITIAL_FORM);
                setSelectedDate("");
                setSelectedSlot("");
                setStep(0);
                setNotice(null);
              }}
            >
              Book a new consultation
            </button>
          </div>
        )}
      </div>
    );
  }

  /* ---------------------------------- Wizard ---------------------------------- */
  return (
    <div className="glass p-5 sm:p-8">
      {/* Step indicator */}
      <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Booking steps">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-col gap-1.5">
            <span
              className={`h-1 rounded-full ${i <= step ? "bg-accent" : "bg-white/10"}`}
              aria-hidden="true"
            />
            <span
              className={`text-[11px] leading-tight ${
                i === step ? "text-white" : i < step ? "text-accent-light" : "text-slate-500"
              }`}
            >
              {i + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      {serverError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="mt-8 min-h-[300px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* Step 1 — customer info */}
            {step === 0 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-white">Your information</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="b-fullName">
                      Full name <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="b-fullName"
                      className="input"
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(e) => update("fullName", e.target.value)}
                    />
                    {errors.fullName && <p className="error-text">{errors.fullName}</p>}
                  </div>
                  <div>
                    <label className="label" htmlFor="b-email">
                      Email <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="b-email"
                      type="email"
                      className="input"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                    />
                    {errors.email && <p className="error-text">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="label" htmlFor="b-phone">
                      Phone number <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="b-phone"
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
                    <label className="label" htmlFor="b-company">
                      Company <span className="text-slate-500">(optional)</span>
                    </label>
                    <input
                      id="b-company"
                      className="input"
                      autoComplete="organization"
                      value={form.company}
                      onChange={(e) => update("company", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 — consultation details */}
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-white">Consultation details</h2>
                <div>
                  <label className="label" htmlFor="b-service">
                    Service interested in <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="b-service"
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
                  <label className="label" htmlFor="b-description">
                    Brief project description <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    id="b-description"
                    rows={4}
                    className="input resize-y"
                    placeholder="What would you like to build or discuss?"
                    value={form.description}
                    onChange={(e) => update("description", e.target.value)}
                  />
                  {errors.description && <p className="error-text">{errors.description}</p>}
                </div>
              </div>
            )}

            {/* Step 3 — date selection */}
            {step === 2 && (
              <div>
                <h2 className="text-xl font-semibold text-white">Choose a date</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Available dates are highlighted. All times are in {COMPANY_TIMEZONE}.
                </p>

                <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      disabled={!canGoPrev}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300 disabled:opacity-30"
                      aria-label="Previous month"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <p className="text-sm font-medium text-white">
                      {new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
                        new Date(viewYear, viewMonth, 1)
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      disabled={!canGoNext}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300 disabled:opacity-30"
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

                  {availLoading ? (
                    <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-400">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading availability…
                    </div>
                  ) : availError && !configured ? (
                    <div className="py-10 text-center text-sm text-amber-300">
                      <AlertCircle className="mx-auto mb-2 h-5 w-5" />
                      {availError}
                    </div>
                  ) : (
                    <div className="mt-2 grid grid-cols-7 gap-1">
                      {cells.map((date, idx) => {
                        if (!date) return <span key={`empty-${idx}`} />;
                        const available = slotsByDate.has(date);
                        const selected = selectedDate === date;
                        const dayNum = Number(date.slice(-2));
                        return (
                          <button
                            key={date}
                            type="button"
                            disabled={!available}
                            onClick={() => {
                              setSelectedDate(date);
                              setSelectedSlot("");
                              setErrors({});
                            }}
                            className={`h-10 rounded-lg text-sm transition-colors ${
                              selected
                                ? "bg-accent font-semibold text-white"
                                : available
                                  ? "bg-accent/10 text-white hover:bg-accent/25"
                                  : "text-slate-600"
                            }`}
                          >
                            {dayNum}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {!availLoading && !availError && days.length === 0 && (
                    <p className="mt-4 text-center text-sm text-slate-400">
                      No open slots this month. Try the next month.
                    </p>
                  )}
                </div>

                {errors.date && <p className="error-text">{errors.date}</p>}
              </div>
            )}

            {/* Step 4 — time selection */}
            {step === 3 && (
              <div>
                <h2 className="text-xl font-semibold text-white">Choose a time</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedDate ? prettyDate(selectedDate) : "Select a date first"} · {COMPANY_TIMEZONE}
                </p>

                {selectedSlots.length === 0 ? (
                  <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-6 text-center text-sm text-slate-400">
                    No slots left on this date. Please pick another date.
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {selectedSlots.map((slot) => (
                      <button
                        key={slot.start}
                        type="button"
                        onClick={() => {
                          setSelectedSlot(slot.start);
                          setErrors({});
                        }}
                        className={`rounded-xl border px-4 py-3 text-sm transition-colors ${
                          selectedSlot === slot.start
                            ? "border-accent bg-accent text-white"
                            : "border-white/10 bg-white/[0.03] text-slate-200 hover:border-accent/50"
                        }`}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                )}
                {errors.startTime && <p className="error-text">{errors.startTime}</p>}
              </div>
            )}

            {/* Step 5 — meeting preference */}
            {step === 4 && (
              <div>
                <h2 className="text-xl font-semibold text-white">Meeting preference</h2>
                <p className="mt-1 text-sm text-slate-400">How would you like to meet?</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {MEETING_METHODS.map((method) => {
                    const Icon = MEETING_ICONS[method];
                    const selected = form.meetingMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => update("meetingMethod", method)}
                        className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-5 text-sm transition-colors ${
                          selected
                            ? "border-accent bg-accent/15 text-white"
                            : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-accent/50"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 6 — confirmation */}
            {step === 5 && (
              <div>
                <h2 className="text-xl font-semibold text-white">Confirm your booking</h2>
                <p className="mt-1 text-sm text-slate-400">Please review the details before confirming.</p>

                <dl className="mt-5 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">Name</dt>
                    <dd className="mt-0.5 text-slate-200">{form.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Email</dt>
                    <dd className="mt-0.5 break-all text-slate-200">{form.email}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="mt-0.5 text-slate-200">{form.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Company</dt>
                    <dd className="mt-0.5 text-slate-200">{form.company || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Service</dt>
                    <dd className="mt-0.5 text-slate-200">{form.service}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Meeting</dt>
                    <dd className="mt-0.5 text-slate-200">{form.meetingMethod}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Date</dt>
                    <dd className="mt-0.5 text-slate-200">
                      {selectedDate ? prettyDate(selectedDate) : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Time</dt>
                    <dd className="mt-0.5 text-slate-200">
                      {selectedSlot ? formatTime(selectedSlot) : "—"} ({COMPANY_TIMEZONE})
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">Project description</dt>
                    <dd className="mt-0.5 whitespace-pre-wrap text-slate-200">{form.description}</dd>
                  </div>
                </dl>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer controls */}
      <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-6">
        <button
          type="button"
          onClick={back}
          disabled={step === 0 || submitting}
          className="btn-secondary disabled:opacity-30"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {step < 5 ? (
          <button type="button" onClick={next} className="btn-primary">
            Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button type="button" onClick={submitBooking} className="btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Booking…
              </>
            ) : (
              <>
                <CalendarDays className="h-4 w-4" />
                Confirm booking
              </>
            )}
          </button>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-slate-500">
        Need to cancel or reschedule later? Use the booking reference and email shown after
        confirmation. See our{" "}
        <Link href="/privacy" className="text-accent-light hover:text-white">
          privacy policy
        </Link>
        .
      </p>
    </div>
  );
}
