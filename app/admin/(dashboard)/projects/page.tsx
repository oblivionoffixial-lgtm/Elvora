"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils/format";
import type { Project } from "@/types";
import {
  AdminPageHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  StatusBadge,
} from "@/components/dashboard/ui";

const STATUSES = ["Planning", "Active", "On Hold", "Completed", "Cancelled"] as const;

type Draft = {
  name: string;
  client_name: string;
  description: string;
  status: (typeof STATUSES)[number];
  progress: number;
  start_date: string;
  due_date: string;
};

const EMPTY: Draft = {
  name: "",
  client_name: "",
  description: "",
  status: "Active",
  progress: 0,
  start_date: "",
  due_date: "",
};

export default function AdminProjectsPage() {
  const [rows, setRows] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });
      if (err) throw err;
      setRows((data ?? []) as Project[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditing(null);
    setDraft(EMPTY);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(project: Project) {
    setEditing(project);
    setDraft({
      name: project.name,
      client_name: project.client_name ?? "",
      description: project.description ?? "",
      status: project.status,
      progress: project.progress,
      start_date: project.start_date ?? "",
      due_date: project.due_date ?? "",
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function save() {
    if (draft.name.trim().length < 2) {
      setFormError("Please enter a project name.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const supabase = createClient();
      const payload = {
        name: draft.name.trim(),
        client_name: draft.client_name.trim() || null,
        description: draft.description.trim() || null,
        status: draft.status,
        progress: Math.max(0, Math.min(100, Number(draft.progress) || 0)),
        start_date: draft.start_date || null,
        due_date: draft.due_date || null,
      };

      if (editing) {
        const { data, error: err } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editing.id)
          .select("*")
          .single();
        if (err) throw err;
        const updated = data as Project;
        setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      } else {
        const { data, error: err } = await supabase.from("projects").insert(payload).select("*").single();
        if (err) throw err;
        setRows((prev) => [data as Project, ...prev]);
      }
      setModalOpen(false);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Could not save the project.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(project: Project) {
    if (!window.confirm(`Delete project "${project.name}"?`)) return;
    try {
      const supabase = createClient();
      const { error: err } = await supabase.from("projects").delete().eq("id", project.id);
      if (err) throw err;
      setRows((prev) => prev.filter((r) => r.id !== project.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Projects"
        description="Track active and completed client projects."
        action={
          <button type="button" className="btn-primary" onClick={openNew}>
            <Plus className="h-4 w-4" /> New project
          </button>
        }
      />

      {loading ? (
        <LoadingState label="Loading projects…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Add a project to start tracking its status and progress."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Progress</th>
                <th className="px-4 py-3 font-medium">Dates</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => openEdit(row)}
                  className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{row.name}</p>
                    {row.description && (
                      <p className="max-w-[260px] truncate text-xs text-slate-400">{row.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{row.client_name || "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${row.progress}%` }} />
                      </div>
                      <span className="text-xs text-slate-400">{row.progress}%</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                    {row.start_date ? formatDate(row.start_date) : "—"} →{" "}
                    {row.due_date ? formatDate(row.due_date) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-300"
                      onClick={(e) => {
                        e.stopPropagation();
                        remove(row);
                      }}
                      aria-label={`Delete ${row.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit project" : "New project"}
      >
        <div className="space-y-4">
          {formError && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {formError}
            </p>
          )}
          <div>
            <label className="label" htmlFor="p-name">
              Project name *
            </label>
            <input
              id="p-name"
              className="input"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </div>
          <div>
            <label className="label" htmlFor="p-client">
              Client name
            </label>
            <input
              id="p-client"
              className="input"
              value={draft.client_name}
              onChange={(e) => setDraft({ ...draft, client_name: e.target.value })}
            />
          </div>
          <div>
            <label className="label" htmlFor="p-desc">
              Description
            </label>
            <textarea
              id="p-desc"
              rows={3}
              className="input resize-y"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-status">
                Status
              </label>
              <select
                id="p-status"
                className="input"
                value={draft.status}
                onChange={(e) =>
                  setDraft({ ...draft, status: e.target.value as Draft["status"] })
                }
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="p-progress">
                Progress (%)
              </label>
              <input
                id="p-progress"
                type="number"
                min={0}
                max={100}
                className="input"
                value={draft.progress}
                onChange={(e) => setDraft({ ...draft, progress: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label" htmlFor="p-start">
                Start date
              </label>
              <input
                id="p-start"
                type="date"
                className="input"
                value={draft.start_date}
                onChange={(e) => setDraft({ ...draft, start_date: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="p-due">
                Due date
              </label>
              <input
                id="p-due"
                type="date"
                className="input"
                value={draft.due_date}
                onChange={(e) => setDraft({ ...draft, due_date: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={save} disabled={saving}>
              {saving ? "Saving…" : editing ? "Save changes" : "Create project"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
