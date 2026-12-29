"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { ServiceRecord } from "@/types";
import {
  AdminPageHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
} from "@/components/dashboard/ui";

type Draft = {
  title: string;
  tagline: string;
  description: string;
  published: boolean;
  sort_order: number;
};

export default function AdminServicesPage() {
  const [rows, setRows] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ServiceRecord | null>(null);
  const [draft, setDraft] = useState<Draft>({
    title: "",
    tagline: "",
    description: "",
    published: true,
    sort_order: 0,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true });
      if (err) throw err;
      setRows((data ?? []) as ServiceRecord[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load services.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openEdit(service: ServiceRecord) {
    setEditing(service);
    setDraft({
      title: service.title,
      tagline: service.tagline ?? "",
      description: service.description ?? "",
      published: service.published,
      sort_order: service.sort_order,
    });
    setFormError(null);
  }

  async function save() {
    if (!editing) return;
    if (draft.title.trim().length < 2) {
      setFormError("Please enter a service title.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("services")
        .update({
          title: draft.title.trim(),
          tagline: draft.tagline.trim() || null,
          description: draft.description.trim() || null,
          published: draft.published,
          sort_order: Number(draft.sort_order) || 0,
        })
        .eq("id", editing.id)
        .select("*")
        .single();
      if (err) throw err;
      const updated = data as ServiceRecord;
      setRows((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)).sort((a, b) => a.sort_order - b.sort_order)
      );
      setEditing(null);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Could not save the service.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Services Management"
        description="Edit how the six services appear on the website. The detailed content (offerings, benefits, process) lives in the codebase."
      />

      {loading ? (
        <LoadingState label="Loading services…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No services in the database"
          description="Run the migration SQL to seed the six services."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {rows.map((service) => (
            <article key={service.id} className="glass p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-xs text-slate-500">
                    {String(service.sort_order).padStart(2, "0")} · {service.slug}
                  </span>
                  <h3 className="mt-1 font-semibold text-white">{service.title}</h3>
                </div>
                <span
                  className={`badge ${
                    service.published
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border-white/15 bg-white/5 text-slate-400"
                  }`}
                >
                  {service.published ? "Published" : "Hidden"}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-400">{service.tagline || "—"}</p>
              <button
                type="button"
                className="btn-secondary mt-4 px-3 py-1.5 text-xs"
                onClick={() => openEdit(service)}
              >
                Edit
              </button>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${editing.title}` : "Edit service"}
      >
        {editing && (
          <div className="space-y-4">
            {formError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {formError}
              </p>
            )}
            <div>
              <label className="label" htmlFor="s-title">
                Title
              </label>
              <input
                id="s-title"
                className="input"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="s-tagline">
                Tagline
              </label>
              <input
                id="s-tagline"
                className="input"
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="s-desc">
                Short description
              </label>
              <textarea
                id="s-desc"
                rows={3}
                className="input resize-y"
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="s-order">
                  Sort order
                </label>
                <input
                  id="s-order"
                  type="number"
                  className="input"
                  value={draft.sort_order}
                  onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })}
                />
              </div>
              <label className="flex items-end gap-2 pb-3 text-sm text-slate-300">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-blue-500"
                  checked={draft.published}
                  onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
                />
                Published on website
              </label>
            </div>
            <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="button" className="btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
