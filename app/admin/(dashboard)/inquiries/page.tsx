"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Archive, ArchiveRestore, Search, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { INQUIRY_STATUSES } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils/format";
import type { Inquiry, InquiryStatus } from "@/types";
import {
  AdminPageHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  StatusBadge,
} from "@/components/dashboard/ui";

export default function AdminInquiriesPage() {
  const [rows, setRows] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("inquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (err) throw err;
      setRows((data ?? []) as Inquiry[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load inquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (row.archived !== showArchived) return false;
      if (statusFilter !== "All" && row.status !== statusFilter) return false;
      if (!q) return true;
      return [
        row.inquiry_number,
        row.full_name,
        row.email,
        row.phone,
        row.company ?? "",
        row.project_title,
        row.service,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [rows, search, statusFilter, showArchived]);

  function openInquiry(row: Inquiry) {
    setSelected(row);
    setNoteDraft(row.internal_notes ?? "");
    setActionError(null);
  }

  async function updateField(id: string, patch: Partial<Inquiry>) {
    setSaving(true);
    setActionError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("inquiries")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (err) throw err;
      const updated = data as Inquiry;
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
      setSelected((prev) => (prev && prev.id === id ? updated : prev));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteInquiry(id: string) {
    if (!window.confirm("Delete this inquiry permanently? This cannot be undone.")) return;
    setSaving(true);
    setActionError(null);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.from("inquiries").delete().eq("id", id);
      if (err) throw err;
      setRows((prev) => prev.filter((r) => r.id !== id));
      setSelected(null);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Inquiries"
        description="Project requests submitted through the website."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            className="input pl-10"
            placeholder="Search by name, email, phone, project or inquiry ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="input sm:w-48"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All statuses</option>
          {INQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <label className="flex shrink-0 items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="h-4 w-4 accent-blue-500"
          />
          Archived
        </label>
      </div>

      {loading ? (
        <LoadingState label="Loading inquiries…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={showArchived ? "No archived inquiries" : "No inquiries found"}
          description="New project requests from the website will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Inquiry ID</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Budget</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => openInquiry(row)}
                  className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-accent-light">
                    {row.inquiry_number}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{row.full_name}</p>
                    <p className="text-xs text-slate-400">{row.email}</p>
                  </td>
                  <td className="max-w-[220px] px-4 py-3">
                    <p className="truncate text-slate-200">{row.project_title}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-300">{row.service}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-300">{row.budget ?? "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                    {formatDateTime(row.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Inquiry ${selected.inquiry_number}` : "Inquiry"}
        wide
      >
        {selected && (
          <div className="space-y-5">
            {actionError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {actionError}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Full name" value={selected.full_name} />
              <Detail label="Email" value={selected.email} />
              <Detail label="Phone" value={selected.phone} />
              <Detail label="Company" value={selected.company || "—"} />
              <Detail label="Service" value={selected.service} />
              <Detail label="Project title" value={selected.project_title} />
              <Detail label="Budget" value={selected.budget || "—"} />
              <Detail label="Timeline" value={selected.timeline || "—"} />
              <Detail
                label="Reference website"
                value={
                  selected.reference_url ? (
                    <a
                      href={selected.reference_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-light hover:underline"
                    >
                      {selected.reference_url}
                    </a>
                  ) : (
                    "—"
                  )
                }
              />
              <Detail label="Received" value={formatDateTime(selected.created_at)} />
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500">Description</p>
              <p className="mt-1 whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-slate-200">
                {selected.description}
              </p>
            </div>

            {selected.additional_notes && (
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500">Additional notes</p>
                <p className="mt-1 whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-slate-200">
                  {selected.additional_notes}
                </p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="inquiry-status">
                  Status
                </label>
                <select
                  id="inquiry-status"
                  className="input"
                  value={selected.status}
                  disabled={saving}
                  onChange={(e) => updateField(selected.id, { status: e.target.value as InquiryStatus })}
                >
                  {INQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="inquiry-notes">
                Internal notes
              </label>
              <textarea
                id="inquiry-notes"
                rows={4}
                className="input resize-y"
                placeholder="Notes visible only to admins…"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
              <button
                type="button"
                className="btn-secondary mt-3"
                disabled={saving || noteDraft === (selected.internal_notes ?? "")}
                onClick={() => updateField(selected.id, { internal_notes: noteDraft })}
              >
                Save notes
              </button>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                className="btn-secondary"
                disabled={saving}
                onClick={() => updateField(selected.id, { archived: !selected.archived })}
              >
                {selected.archived ? (
                  <>
                    <ArchiveRestore className="h-4 w-4" /> Restore
                  </>
                ) : (
                  <>
                    <Archive className="h-4 w-4" /> Archive
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn-secondary border-red-500/30 text-red-300 hover:bg-red-500/10"
                disabled={saving}
                onClick={() => deleteInquiry(selected.id)}
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-0.5 break-words text-sm text-slate-200">{value}</p>
    </div>
  );
}
