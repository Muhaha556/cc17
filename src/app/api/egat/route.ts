import { NextResponse } from "next/server";
import egatRaw from "@/data/egatData.json";
import { getSupabaseClient } from "@/lib/supabaseClient";

/**
 * Returns live EGAT constants, upgrade models & knowledge tips from Supabase,
 * gracefully falling back to the local bundled egatData.json when offline.
 */
export async function GET() {
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const [constantsRes, upgradesRes, tipsRes, catCountRes] = await Promise.all([
        supabase.from("egat_constants").select("key, value, unit, label, source_file"),
        supabase.from("egat_ac_upgrades").select("*").order("watt_each", { ascending: true }),
        supabase.from("egat_knowledge_tips").select("title, excerpt, url, topics").limit(24),
        supabase.from("egat_ac_catalog").select("id", { count: "exact", head: true }),
      ]);

      if (
        !constantsRes.error &&
        !upgradesRes.error &&
        !tipsRes.error &&
        !catCountRes.error &&
        (constantsRes.data?.length ?? 0) > 0
      ) {
        return NextResponse.json({
          source: "supabase-live",
          project: "cc17",
          counts: {
            constants: constantsRes.data?.length ?? 0,
            acCatalog: catCountRes.count ?? 0,
            acUpgrades: upgradesRes.data?.length ?? 0,
            knowledgeTips: tipsRes.data?.length ?? 0,
          },
          constants: constantsRes.data,
          acUpgrades: upgradesRes.data,
          knowledgeTips: tipsRes.data,
        });
      }
    } catch {
      // Fall through to local EGAT JSON bundle
    }
  }

  return NextResponse.json({
    source: "local-bundle",
    counts: {
      constants: 4,
      acCatalog: egatRaw.acOptions.length,
      acUpgrades: egatRaw.acUpgrades.length,
      knowledgeTips: egatRaw.knowledgeTips.length,
    },
    gridEmissionFactor: egatRaw.gridEmissionFactor,
    referenceTariff: egatRaw.referenceTariff,
    acUpgrades: egatRaw.acUpgrades,
    knowledgeTips: egatRaw.knowledgeTips,
  });
}
