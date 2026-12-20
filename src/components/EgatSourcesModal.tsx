"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Database, ExternalLink, FileSpreadsheet, X } from "lucide-react";
import { EGAT_DATA } from "@/lib/solarEngine";
import { fetchLiveEgatCounts, type LiveEgatCounts } from "@/lib/supabaseApi";

export function EgatSourcesModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [live, setLive] = useState<LiveEgatCounts | null>(null);

  useEffect(() => {
    if (!open) return;
    fetchLiveEgatCounts().then(setLive);
  }, [open]);

  if (!open) return null;

  const sources = [
    {
      ...EGAT_DATA.sources.idea1,
      ribbon: "bg-pop-pink",
      dbRows: live?.connected ? `${live.knowledgeTips} in Supabase` : null,
      role: "Energy-saving tips & practical cooling guides (24 curated articles embedded)",
    },
    {
      ...EGAT_DATA.sources.idea2,
      ribbon: "bg-gold",
      dbRows: live?.connected ? `${live.acUpgrades} in Supabase` : null,
      role: "Real household AC baselines & Label No. 5 Inverter upgrade models (7 BTU tiers)",
    },
    {
      ...EGAT_DATA.sources.idea3,
      ribbon: "bg-heat-safe text-white",
      dbRows: live?.connected ? `${live.acCatalog} AC rows in Supabase` : null,
      role: `Verified Grid Factor ${EGAT_DATA.gridEmissionFactor.value} ${EGAT_DATA.gridEmissionFactor.unit} · Reference Tariff ${EGAT_DATA.referenceTariff.value} ${EGAT_DATA.referenceTariff.unit} · 130 AC wattage curves`,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm">
      <div className="neo-card-lg w-full max-w-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b-[3px] border-ink bg-gold px-6 py-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-black text-ink">
              <Database className="h-5 w-5" />
              Official EGAT CSV Data Sources
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-ink/80">
              Grounded in real EGAT CSV files in <code>/public/data/</code> and mirrored in Supabase Postgres.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="neo-btn neo-btn-white flex h-9 w-9 items-center justify-center p-0"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="neo-surface-paper space-y-3 p-6">
          {/* Live Supabase Sync Status */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-[2.5px] border-ink bg-white px-4 py-2.5 text-xs font-bold text-ink shadow-neo-sm">
            {live?.connected ? (
              <span className="inline-flex items-center gap-1.5 text-[#167a53]">
                <CheckCircle2 className="h-4 w-4" />
                Live Supabase Synced (cc17) · {live.savedSimulations} saved snapshot(s)
              </span>
            ) : (
              <span className="text-cc-800">
                {live === null ? "Checking Supabase sync..." : "Reading local CSV bundle (offline fallback)"}
              </span>
            )}
            <a
              href="/api/egat"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[11px] font-extrabold text-cc-600 hover:underline"
            >
              GET /api/egat →
            </a>
          </div>

          {sources.map((src) => (
            <div
              key={src.file}
              className="overflow-hidden rounded-2xl border-[3px] border-ink bg-white shadow-neo-sm"
            >
              <div className={`flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-ink px-4 py-2 ${src.ribbon}`}>
                <div className="flex items-center gap-2 font-mono text-xs font-extrabold">
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>{src.file}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {src.dbRows && (
                    <span className="rounded-full border-2 border-ink bg-heat-safe-soft px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#167a53]">
                      {src.dbRows}
                    </span>
                  )}
                  <span className="rounded-full border-2 border-ink bg-white px-2 py-0.5 font-mono text-[10px] font-extrabold text-ink">
                    {src.rows.toLocaleString()} CSV rows
                  </span>
                </div>
              </div>
              <div className="p-4 text-xs">
                <p className="font-medium text-ink">{src.role}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={src.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neo-btn neo-btn-lilac inline-flex items-center gap-1 px-3 py-1 text-[11px]"
                  >
                    Official Source
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={`/data/${src.file}`}
                    download
                    className="neo-btn neo-btn-white inline-flex items-center gap-1 px-3 py-1 text-[11px]"
                  >
                    Download Raw CSV
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}

          <div className="rounded-xl border-[2.5px] border-ink bg-heat-warn-soft px-4 py-3 text-[11px] font-semibold text-ink">
            <strong>Disclosure:</strong> Retail film/curtain/AC installation prices used for payback estimates are indicative Thai market assumptions because the EGAT CSV datasets do not include retail prices. Weather uses free Open-Meteo live hourly API with graceful offline fallback.
          </div>
        </div>
      </div>
    </div>
  );
}
