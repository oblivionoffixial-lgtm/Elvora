import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { SITE_SETTING_KEYS } from "@/lib/constants";

export type SiteSettings = Record<(typeof SITE_SETTING_KEYS)[number], string>;

export const DEFAULT_SETTINGS: SiteSettings = {
  company_email: "dev.elvora@outlook.com",
  company_phone: "+91 00000 00000",
  whatsapp_number: "",
  company_address: "India",
  linkedin_url: "",
  instagram_url: "",
  twitter_url: "",
  github_url: "",
};

/** Reads website settings from Supabase; falls back to defaults if unavailable. */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("site_settings").select("key, value");
    if (error || !data) return DEFAULT_SETTINGS;

    const merged: SiteSettings = { ...DEFAULT_SETTINGS };
    for (const row of data as { key: string; value: string }[]) {
      if ((SITE_SETTING_KEYS as readonly string[]).includes(row.key)) {
        (merged as Record<string, string>)[row.key] = row.value;
      }
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
