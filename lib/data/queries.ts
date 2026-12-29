import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { SERVICES, getStaticService, type ServiceDefinition } from "@/lib/data/services";
import type { PortfolioItem, ServiceRecord } from "@/types";

function mergeService(row: ServiceRecord, base: ServiceDefinition): ServiceDefinition {
  return {
    ...base,
    title: row.title || base.title,
    tagline: row.tagline || base.tagline,
    short: row.description || base.short,
  };
}

/** All services (published), DB edits merged over the built-in definitions. */
export async function getServices(): Promise<ServiceDefinition[]> {
  if (!isSupabaseConfigured()) return SERVICES;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return SERVICES;

    const merged = (data as ServiceRecord[])
      .map((row) => {
        const base = getStaticService(row.slug);
        return base ? mergeService(row, base) : null;
      })
      .filter((s): s is ServiceDefinition => s !== null);

    return merged.length > 0 ? merged : SERVICES;
  } catch {
    return SERVICES;
  }
}

export async function getService(slug: string): Promise<ServiceDefinition | null> {
  const base = getStaticService(slug);
  if (!base) return null;
  if (!isSupabaseConfigured()) return base;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("services").select("*").eq("slug", slug).maybeSingle();
    if (error || !data) return base;
    return mergeService(data as ServiceRecord, base);
  } catch {
    return base;
  }
}

export async function getPortfolio(featuredOnly = false): Promise<PortfolioItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    let query = supabase.from("portfolio").select("*").order("created_at", { ascending: false });
    if (featuredOnly) query = query.eq("featured", true);
    const { data, error } = await query;
    if (error || !data) return [];
    return data as PortfolioItem[];
  } catch {
    return [];
  }
}
