"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Star, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { PortfolioItem } from "@/types";
import {
  AdminPageHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
} from "@/components/dashboard/ui";

type Draft = {
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  image_url: string;
  project_url: string;
  tech_stack: string;
  featured: boolean;
  published: boolean;
};

const EMPTY: Draft = {
  title: "",
  slug: "",
  category: "",
  summary: "",
  description: "",
  image_url: "",
  project_url: "",
  tech_stack: "",
  featured: false,
  published: true,
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminPortfolioPage() {
  const [rows, setRows] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("portfolio")
        .select("*")
        .order("created_at", { ascending: false });
      if (err) throw err;
      setRows((data ?? []) as PortfolioItem[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load portfolio.");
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

  function openEdit(item: PortfolioItem) {
    setEditing(item);
    setDraft({
      title: item.title,
      slug: item.slug ?? "",
      category: item.category ?? "",
      summary: item.summary ?? "",
      description: item.description ?? "",
      image_url: item.image_url ?? "",
      project_url: item.project_url ?? "",
      tech_stack: (item.tech_stack ?? []).join(", "),
      featured: item.featured,
      published: item.published,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function save() {
    if (draft.title.trim().length < 2) {
      setFormError("Please enter a project title.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const supabase = createClient();
      const payload = {
        title: draft.title.trim(),
        slug: (draft.slug.trim() || slugify(draft.title)).toLowerCase(),
        category: draft.category.trim() || null,
        summary: draft.summary.trim() || null,
        description: draft.description.trim() || null,
        image_url: draft.image_url.trim() || null,
        project_url: draft.project_url.trim() || null,
        tech_stack: draft.tech_stack
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        featured: draft.featured,
        published: draft.published,
      };

      if (editing) {
        const { data, error: err } = await supabase
          .from("portfolio")
          .update(payload)
          .eq("id", editing.id)
          .select("*")
          .single();
        if (err) throw err;
        const updated = data as PortfolioItem;
        setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      } else {
        const { data, error: err } = await supabase.from("portfolio").insert(payload).select("*").single();
        if (err) throw err;
        setRows((prev) => [data as PortfolioItem, ...prev]);
      }
      setModalOpen(false);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Could not save the portfolio entry.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: PortfolioItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      const supabase = createClient();
      const { error: err } = await supabase.from("portfolio").delete().eq("id", item.id);
      if (err) throw err;
      setRows((prev) => prev.filter((r) => r.id !== item.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Portfolio Management"
        description="Add projects to the public portfolio. Only published entries are visible on the website."
        action={
          <button type="button" className="btn-primary" onClick={openNew}>
            <Plus className="h-4 w-4" /> New portfolio entry
          </button>
        }
      />

      {loading ? (
        <LoadingState label="Loading portfolio…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No portfolio entries yet"
          description="Add your first project. Nothing is shown on the public website until you add and publish an entry."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((item) => (
            <article key={item.id} className="glass overflow-hidden">
              {item.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image_url} alt={item.title} className="h-36 w-full object-cover" />
              ) : (
                <div className="flex h-36 items-center justify-center bg-gradient-to-br from-accent/20 to-violetaccent/20 text-sm text-white/70">
                  {item.category || "No image"}
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-white">{item.title}</h3>
                  {item.featured && <Star className="h-4 w-4 shrink-0 text-amber-300" />}
                </div>
                <p className="mt-1 text-xs text-slate-400">{item.category || "—"}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span
                    className={`badge ${
                      item.published
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border-white/15 bg-white/5 text-slate-400"
                    }`}
                  >
                    {item.published ? "Published" : "Draft"}
                  </span>
                  {item.featured && (
                    <span className="badge border-amber-500/40 bg-amber-500/15 text-amber-300">Featured</span>
                  )}
                </div>
                <div className="mt-4 flex gap-2">
                  <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => openEdit(item)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-secondary border-red-500/30 px-3 py-1.5 text-xs text-red-300"
                    onClick={() => remove(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit portfolio entry" : "New portfolio entry"}
        wide
      >
        <div className="space-y-4">
          {formError && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {formError}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="pf-title">
                Title *
              </label>
              <input
                id="pf-title"
                className="input"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="pf-slug">
                Slug
              </label>
              <input
                id="pf-slug"
                className="input"
                placeholder="auto-generated from title"
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="pf-category">
                Category
              </label>
              <input
                id="pf-category"
                className="input"
                placeholder="e.g. Web Application"
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="pf-tech">
                Tech stack (comma separated)
              </label>
              <input
                id="pf-tech"
                className="input"
                placeholder="Next.js, Supabase"
                value={draft.tech_stack}
                onChange={(e) => setDraft({ ...draft, tech_stack: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="pf-image">
                Image URL
              </label>
              <input
                id="pf-image"
                className="input"
                placeholder="https://…"
                value={draft.image_url}
                onChange={(e) => setDraft({ ...draft, image_url: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="pf-url">
                Project URL
              </label>
              <input
                id="pf-url"
                className="input"
                placeholder="https://…"
                value={draft.project_url}
                onChange={(e) => setDraft({ ...draft, project_url: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="pf-summary">
              Summary
            </label>
            <textarea
              id="pf-summary"
              rows={2}
              className="input resize-y"
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
            />
          </div>
          <div>
            <label className="label" htmlFor="pf-description">
              Full description
            </label>
            <textarea
              id="pf-description"
              rows={4}
              className="input resize-y"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                className="h-4 w-4 accent-blue-500"
                checked={draft.published}
                onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                className="h-4 w-4 accent-blue-500"
                checked={draft.featured}
                onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
              />
              Featured on homepage
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={save} disabled={saving}>
              {saving ? "Saving…" : editing ? "Save changes" : "Add to portfolio"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
