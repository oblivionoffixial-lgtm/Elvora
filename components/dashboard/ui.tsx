"use client";

import { Loader2, X } from "lucide-react";

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingState({ label = "Loading\u2026" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.02] py-16 text-sm text-slate-400">
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-6 text-center">
      <p className="text-sm text-red-300">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-14 text-center">
      <p className="text-sm font-medium text-white">{title}</p>
      {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-8">
      <div
        className={`w-full ${wide ? "max-w-3xl" : "max-w-xl"} rounded-2xl border border-white/10 bg-navy-900 shadow-2xl`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone: Record<string, string> = {
    New: "border-accent/40 bg-accent/15 text-accent-light",
    Pending: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    Contacted: "border-sky-500/40 bg-sky-500/15 text-sky-300",
    Discussion: "border-violet-500/40 bg-violet-500/15 text-violet-300",
    "Proposal Sent": "border-violet-500/40 bg-violet-500/15 text-violet-300",
    Confirmed: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    Completed: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    Rejected: "border-red-500/40 bg-red-500/15 text-red-300",
    Cancelled: "border-red-500/40 bg-red-500/15 text-red-300",
    Active: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    Planning: "border-sky-500/40 bg-sky-500/15 text-sky-300",
    "On Hold": "border-amber-500/40 bg-amber-500/15 text-amber-300",
  };
  return (
    <span className={`badge ${tone[status] ?? "border-white/15 bg-white/5 text-slate-300"}`}>{status}</span>
  );
}
