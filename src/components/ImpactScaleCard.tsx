"use client";

import { useState } from "react";
import { Building2, Leaf, TrendingDown, Wallet, Zap } from "lucide-react";
import type { Language, SimulationMetrics } from "@/lib/types";
import { UI_COPY } from "@/lib/i18n";

const SCALE_STEPS = [1, 1000, 10000, 100000];

export function ImpactScaleCard({
  metrics,
  lang,
}: {
  metrics: SimulationMetrics;
  lang: Language;
}) {
  const t = UI_COPY[lang];
  const [stepIdx, setStepIdx] = useState(2); // Default 10,000 buildings
  const count = SCALE_STEPS[stepIdx];

  const effectiveKwhPerYr = metrics.kwhSavedPerYear;
  const totalMwh = (effectiveKwhPerYr * count) / 1000;
  const totalMillionThb = (metrics.thbSavedPerYear * count) / 1_000_000;
  const totalTonsCo2 = (metrics.co2KgSavedPerYear * count) / 1000;
  const totalMwShaved = (metrics.peakDemandShavedKw * count) / 1000;

  return (
    <div className="neo-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-pop-pink px-5 py-3">
        <div>
          <h2 className="font-display text-sm font-black text-ink sm:text-[15px]">
            {t.impactTitle}
          </h2>
          <p className="mt-0.5 text-[11px] font-semibold text-ink/80">{t.impactSub}</p>
        </div>
        <div className="inline-flex -rotate-1 items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-gold px-3 py-1 font-display text-xs font-black text-ink shadow-neo-sm">
          <Building2 className="h-3.5 w-3.5" />
          {count.toLocaleString()}×
        </div>
      </div>

      <div className="neo-surface-paper p-4 sm:p-5">
        <div className="grid grid-cols-4 gap-2.5">
          {SCALE_STEPS.map((val, idx) => (
            <button
              key={val}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`neo-btn py-2 font-mono text-xs ${
                stepIdx === idx ? "neo-btn-gold" : "neo-btn-white"
              }`}
            >
              {val.toLocaleString()}×
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border-[2.5px] border-ink bg-white p-3 shadow-neo-sm">
            <div className="flex items-center gap-1 font-mono text-[10px] font-extrabold text-cc-800">
              <Zap className="h-3.5 w-3.5 text-pop-orange" /> MWh/yr
            </div>
            <div className="mt-1 font-display text-lg font-black text-ink">
              {totalMwh >= 100
                ? Math.round(totalMwh).toLocaleString()
                : totalMwh.toFixed(1)}
            </div>
          </div>

          <div className="rounded-xl border-[2.5px] border-ink bg-heat-warn-soft p-3 shadow-neo-sm">
            <div className="flex items-center gap-1 font-mono text-[10px] font-extrabold text-cc-800">
              <Wallet className="h-3.5 w-3.5 text-[#167a53]" /> Million ฿/yr
            </div>
            <div className="mt-1 font-display text-lg font-black text-[#167a53]">
              ฿{totalMillionThb >= 10 ? totalMillionThb.toFixed(1) : totalMillionThb.toFixed(2)}M
            </div>
          </div>

          <div className="rounded-xl border-[2.5px] border-ink bg-heat-safe-soft p-3 shadow-neo-sm">
            <div className="flex items-center gap-1 font-mono text-[10px] font-extrabold text-cc-800">
              <Leaf className="h-3.5 w-3.5 text-[#167a53]" /> Tons CO₂/yr
            </div>
            <div className="mt-1 font-display text-lg font-black text-ink">
              {totalTonsCo2 >= 100
                ? Math.round(totalTonsCo2).toLocaleString()
                : totalTonsCo2.toFixed(1)}
            </div>
          </div>

          <div className="rounded-xl border-[2.5px] border-ink bg-sky-100 p-3 shadow-neo-sm">
            <div className="flex items-center gap-1 font-mono text-[10px] font-extrabold text-cc-800">
              <TrendingDown className="h-3.5 w-3.5 text-cc-600" /> Peak MW
            </div>
            <div className="mt-1 font-display text-lg font-black text-ink">
              {totalMwShaved.toFixed(2)} MW
            </div>
          </div>
        </div>

        {effectiveKwhPerYr === 0 && (
          <p className="mt-3 rounded-lg border-2 border-ink bg-heat-warn-soft px-3 py-1.5 text-[11px] font-bold text-ink">
            💡 Toggle at least one mitigation switch above to unlock national aggregate savings!
          </p>
        )}
      </div>
    </div>
  );
}
