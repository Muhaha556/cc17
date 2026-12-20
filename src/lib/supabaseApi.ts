import { getSupabaseClient } from "@/lib/supabaseClient";
import type {
  FloorPlanPreset,
  MitigationState,
  SimulationMetrics,
  WeatherForecast,
} from "@/lib/types";

export interface SavedSimulationRecord {
  id: string;
  share_code: string;
  preset_id: string;
  preset_name: string;
  province_id: string;
  area_sqm: number;
  ac_count: number;
  ac_btu: 9000 | 12000 | 18000 | 24000;
  compass_deg: number;
  active_hour: number;
  mitigations: MitigationState;
  peak_shaved_kw: number;
  kwh_saved_per_year: number;
  thb_saved_per_year: number;
  co2_kg_saved_per_year: number;
  weather_source: "open-meteo" | "offline-fallback";
  created_at: string;
}

export interface LiveEgatCounts {
  connected: boolean;
  constants: number;
  acCatalog: number;
  acUpgrades: number;
  knowledgeTips: number;
  savedSimulations: number;
  error?: string;
}

function generateShareCode(length = 8): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(length);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export async function fetchLiveEgatCounts(): Promise<LiveEgatCounts> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      connected: false,
      constants: 0,
      acCatalog: 0,
      acUpgrades: 0,
      knowledgeTips: 0,
      savedSimulations: 0,
      error: "Supabase env vars not configured",
    };
  }

  try {
    const [cRes, catRes, upRes, tipRes, simRes] = await Promise.all([
      supabase.from("egat_constants").select("key", { count: "exact", head: true }),
      supabase.from("egat_ac_catalog").select("id", { count: "exact", head: true }),
      supabase.from("egat_ac_upgrades").select("id", { count: "exact", head: true }),
      supabase.from("egat_knowledge_tips").select("id", { count: "exact", head: true }),
      supabase.from("room_simulations").select("id", { count: "exact", head: true }),
    ]);

    const firstErr = cRes.error ?? catRes.error ?? upRes.error ?? tipRes.error ?? simRes.error;
    if (firstErr) {
      return {
        connected: false,
        constants: 0,
        acCatalog: 0,
        acUpgrades: 0,
        knowledgeTips: 0,
        savedSimulations: 0,
        error: firstErr.message,
      };
    }

    return {
      connected: true,
      constants: cRes.count ?? 0,
      acCatalog: catRes.count ?? 0,
      acUpgrades: upRes.count ?? 0,
      knowledgeTips: tipRes.count ?? 0,
      savedSimulations: simRes.count ?? 0,
    };
  } catch (err) {
    return {
      connected: false,
      constants: 0,
      acCatalog: 0,
      acUpgrades: 0,
      knowledgeTips: 0,
      savedSimulations: 0,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function saveRoomSimulation(params: {
  preset: FloorPlanPreset;
  provinceId: string;
  compassDeg: number;
  activeHour: number;
  mitigations: MitigationState;
  metrics: SimulationMetrics;
  forecast: WeatherForecast;
}): Promise<{ data: SavedSimulationRecord | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: null, error: "Supabase is not configured in .env.local" };
  }

  const shareCode = generateShareCode(8);
  const payload = {
    share_code: shareCode,
    preset_id: params.preset.isCustomCv ? "custom-cv" : params.preset.id,
    preset_name: params.preset.nameEn,
    province_id: params.provinceId,
    area_sqm: Number(params.preset.areaSqm.toFixed(2)),
    ac_count: params.preset.acCount,
    ac_btu: params.preset.acBtu,
    compass_deg: Number((((params.compassDeg % 360) + 360) % 360).toFixed(2)),
    active_hour: Number(Math.max(0, Math.min(24, params.activeHour)).toFixed(2)),
    mitigations: params.mitigations,
    peak_shaved_kw: Number(Math.max(0, params.metrics.peakDemandShavedKw).toFixed(3)),
    kwh_saved_per_year: Number(Math.max(0, params.metrics.kwhSavedPerYear).toFixed(2)),
    thb_saved_per_year: Number(Math.max(0, params.metrics.thbSavedPerYear).toFixed(2)),
    co2_kg_saved_per_year: Number(Math.max(0, params.metrics.co2KgSavedPerYear).toFixed(2)),
    weather_source: params.forecast.source,
  };

  const { data, error } = await supabase
    .from("room_simulations")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }
  return { data: data as SavedSimulationRecord, error: null };
}

export async function fetchSimulationByShareCode(
  shareCode: string
): Promise<{ data: SavedSimulationRecord | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: null, error: "Supabase not configured" };
  }

  const clean = shareCode.trim().toUpperCase();
  const { data, error } = await supabase
    .from("room_simulations")
    .select("*")
    .eq("share_code", clean)
    .maybeSingle();

  if (error) return { data: null, error: error.message };
  if (!data) return { data: null, error: "Simulation not found" };
  return { data: data as SavedSimulationRecord, error: null };
}

export async function fetchRecentSimulations(
  limit = 10
): Promise<{ data: SavedSimulationRecord[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: "Supabase not configured" };

  const { data, error } = await supabase
    .from("room_simulations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as SavedSimulationRecord[], error: null };
}

export async function submitJudgeFeedback(params: {
  simulationId?: string | null;
  rating: number | null;
  message: string;
}): Promise<{ ok: boolean; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured" };

  const trimmed = params.message.trim();
  if (!trimmed) return { ok: false, error: "Please enter a short message" };

  // Note: simulation_feedback is intentionally write-only for anon (no SELECT policy),
  // so do NOT chain .select() after .insert() or RLS will reject returning the row!
  const { error } = await supabase.from("simulation_feedback").insert({
    simulation_id: params.simulationId ?? null,
    rating: params.rating,
    message: trimmed.slice(0, 1000),
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, error: null };
}
