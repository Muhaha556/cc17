"use client";

import { useState } from "react";
import { Building2, Leaf, TrendingDown, Wallet, Zap } from "lucide-react";
import type { Language, SimulationMetrics } from "@/lib/types";
import { UI_COPY } from "@/lib/i18n";

const SCALE_STEPS = [1, 1000, 10000, 100000];

const UNIT_TYPES = [
  { id: "houses", en: "Houses", th: "บ้าน" },
  { id: "condos", en: "Condos", th: "คอนโด" },
  { id: "rooms", en: "Classrooms", th: "ห้องเรียน" },
  { id: "shops", en: "Shops/Cafés", th: "ร้าน/คาเฟ่" },
];

export function ImpactScaleCard({
  metrics,
  lang,
}: {
  metrics: SimulationMetrics;
  lang: Language;
}) {
  const t = UI_COPY[lang];
  const [stepIdx, setStepIdx] = useState(2); // Default 10,000 for impressive pitch view
  const [unitId, setUnitId] = useState("houses");
  const count = SCALE_STEPS[stepIdx];

  const unitLabel = UNIT_TYPES.find((u) => u.id === unitId) ?? UNIT_TYPES[0];
  const effectiveKwhPerYr = metrics.kwhSavedPerYear;
  const totalKwh = effectiveKwhPerYr * count;
  const totalMwh = totalKwh / 1000;
  const totalThb = metrics.thbSavedPerYear * count;
  const totalMillionThb = totalThb / 1_000_000;
  const totalKgCo2 = metrics.co2KgSavedPerYear * count;
  const totalTonsCo2 = totalKgCo2 / 1000;
  const totalKwShaved = metrics.peakDemandShavedKw * count;
  const totalMwShaved = totalKwShaved / 1000;

  return (
    <div className="neo-card flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-pop-pink px-5 py-3">
        <div>
          <h2 className="font-display text-sm font-black text-ink sm:text-[15px]">
            {t.impactTitle}
          </h2>
          <p className="mt-0.5 text-[11px] font-semibold text-ink/80">{t.impactSub}</p>
        </div>
        <div className="inline-flex -rotate-1 items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-gold px-3 py-1 font-display text-xs font-black whitespace-nowrap text-ink shadow-neo-sm">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          {count.toLocaleString()} {lang === "th" ? unitLabel.th : unitLabel.en}
        </div>
      </div>

      <div className="neo-surface-paper flex flex-1 flex-col p-4 sm:p-5">
        {/* Unit Type Selector (Houses / Condos / Classrooms / Shops) */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {UNIT_TYPES.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setUnitId(u.id)}
              className={`rounded-full border-2 border-ink px-2.5 py-1 text-[11px] font-extrabold transition ${
                unitId === u.id
                  ? "bg-ink text-gold shadow-neo-sm"
                  : "bg-white text-ink hover:bg-cc-lilac"
              }`}
            >
              {lang === "th" ? u.th : u.en}
            </button>
          ))}
        </div>

        {/* Scale Buttons */}
        <div className="grid grid-cols-4 gap-2">
          {SCALE_STEPS.map((val, idx) => (
            <button
              key={val}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`neo-btn whitespace-nowrap px-1 py-2 font-mono text-[11px] sm:text-xs ${
                stepIdx === idx ? "neo-btn-gold" : "neo-btn-white"
              }`}
            >
              {val.toLocaleString()}×
            </button>
          ))}
        </div>

        {/* Clean Single-Line KPI Tiles */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border-[2.5px] border-ink bg-white p-3.5 shadow-neo-sm">
            <div className="flex items-center gap-1 font-mono text-[10.5px] font-extrabold text-cc-800">
              <Zap className="h-3.5 w-3.5 shrink-0 text-pop-orange" />
              {count === 1 ? "kWh / yr (est.)" : "MWh / yr (est.)"}
            </div>
            <div className="mt-1 whitespace-nowrap font-display text-lg font-black text-ink sm:text-xl">
              {count === 1
                ? totalKwh.toLocaleString()
                : totalMwh >= 100
                ? Math.round(totalMwh).toLocaleString()
                : totalMwh.toFixed(1)}
            </div>
          </div>

          <div className="rounded-xl border-[2.5px] border-ink bg-heat-warn-soft p-3.5 shadow-neo-sm">
            <div className="flex items-center gap-1 font-mono text-[10.5px] font-extrabold text-cc-800">
              <Wallet className="h-3.5 w-3.5 shrink-0 text-[#167a53]" />
              {count === 1 ? "฿ / yr (est.)" : "Million ฿ / yr"}
            </div>
            <div className="mt-1 whitespace-nowrap font-display text-lg font-black text-[#167a53] sm:text-xl">
              {count === 1
                ? `฿${totalThb.toLocaleString()}`
                : `฿${totalMillionThb >= 10 ? totalMillionThb.toFixed(1) : totalMillionThb.toFixed(2)}M`}
            </div>
          </div>

          <div className="rounded-xl border-[2.5px] border-ink bg-heat-safe-soft p-3.5 shadow-neo-sm">
            <div className="flex items-center gap-1 font-mono text-[10.5px] font-extrabold text-cc-800">
              <Leaf className="h-3.5 w-3.5 shrink-0 text-[#167a53]" />
              {count === 1 ? "kg CO₂ / yr" : "Tons CO₂ / yr"}
            </div>
            <div className="mt-1 whitespace-nowrap font-display text-lg font-black text-ink sm:text-xl">
              {count === 1
                ? totalKgCo2.toLocaleString()
                : totalTonsCo2 >= 100
                ? Math.round(totalTonsCo2).toLocaleString()
                : totalTonsCo2.toFixed(1)}
            </div>
          </div>

          <div className="rounded-xl border-[2.5px] border-ink bg-sky-100 p-3.5 shadow-neo-sm">
            <div className="flex items-center gap-1 font-mono text-[10.5px] font-extrabold text-cc-800">
              <TrendingDown className="h-3.5 w-3.5 shrink-0 text-cc-600" />
              {count === 1 ? "Peak kW Shaved" : "Peak MW Shaved"}
            </div>
            <div className="mt-1 whitespace-nowrap font-display text-lg font-black text-ink sm:text-xl">
              {count === 1
                ? `${totalKwShaved.toFixed(2)} kW`
                : `${totalMwShaved.toFixed(2)} MW`}
            </div>
          </div>
        </div>

        {effectiveKwhPerYr === 0 && (
          <p className="mt-3 rounded-xl border-2 border-ink bg-heat-warn-soft px-3 py-2 text-xs font-bold text-ink">
            {lang === "th"
              ? "กดเปิดสวิตช์มาตรการด้านบนอย่างน้อย 1 ตัว เพื่อคำนวณผลประหยัดรวมครับ"
              : "Toggle at least one mitigation switch above to unlock combined savings!"}
          </p>
        )}
      </div>
    </div>
  );
}
