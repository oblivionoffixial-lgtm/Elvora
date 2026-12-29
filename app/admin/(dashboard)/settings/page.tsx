"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { SETTING_LABELS, SITE_SETTING_KEYS } from "@/lib/constants";
import { AdminPageHeader, ErrorState, LoadingState } from "@/components/dashboard/ui";

type SettingsMap = Record<string, string>;

const PLACEHOLDERS: Record<string, string> = {
  company_email: "contact@yourcompany.com",
  company_phone: "+91 98765 43210",
  whatsapp_number: "+91 98765 43210",
  company_address: "City, Country",
  linkedin_url: "https://linkedin.com/company/…",
  instagram_url: "https://instagram.com/…",
  twitter_url: "https://x.com/…",
  github_url: "https://github.com/…",
};

export default function AdminSettingsPage() {
  const [values, setValues] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase.from("site_settings").select("key, value");
      if (err) throw err;
      const map: SettingsMap = {};
      for (const key of SITE_SETTING_KEYS) map[key] = "";
      for (const row of (data ?? []) as { key: string; value: string }[]) {
        map[row.key] = row.value ?? "";
      }
      setValues(map);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    setSaving(true);
    setSaveError(null);
    setMessage(null);
    try {
      const supabase = createClient();
      const rows = SITE_SETTING_KEYS.map((key) => ({ key, value: values[key] ?? "" }));
      const { error: err } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
      if (err) throw err;
      setMessage("Website settings saved.");
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Website Settings"
        description="Contact details and social links shown in the website footer and contact page."
      />

      {loading ? (
        <LoadingState label="Loading settings…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="glass max-w-2xl p-5 sm:p-6">
          {saveError && (
            <p className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {saveError}
            </p>
          )}
          {message && (
            <p className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {message}
            </p>
          )}

          <div className="space-y-4">
            {SITE_SETTING_KEYS.map((key) => (
              <div key={key}>
                <label className="label" htmlFor={`setting-${key}`}>
                  {SETTING_LABELS[key] ?? key}
                </label>
                <input
                  id={`setting-${key}`}
                  className="input"
                  placeholder={PLACEHOLDERS[key]}
                  value={values[key] ?? ""}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, [key]: e.target.value }));
                    setMessage(null);
                  }}
                />
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <button type="button" className="btn-primary" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save settings"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
