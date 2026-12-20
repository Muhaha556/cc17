"use client";

import { useState } from "react";
import { Calculator, ChevronDown, ChevronUp } from "lucide-react";
import {
  EGAT_CO2_KG_PER_KWH,
  EGAT_TARIFF_THB_PER_KWH,
} from "@/lib/solarEngine";
import type {
  FloorPlanPreset,
  Language,
  MitigationState,
  SimulationMetrics,
  WeatherForecast,
} from "@/lib/types";

interface CalculationBreakdownPanelProps {
  preset: FloorPlanPreset;
  compassDeg: number;
  activeHour: number;
  forecast: WeatherForecast;
  mitigations: MitigationState;
  metrics: SimulationMetrics;
  lang: Language;
}

export function CalculationBreakdownPanel({
  preset,
  compassDeg,
  activeHour,
  forecast,
  mitigations,
  metrics,
  lang,
}: CalculationBreakdownPanelProps) {
  const [open, setOpen] = useState(true);
  const hourStr = `${String(Math.floor(activeHour)).padStart(2, "0")}:${String(
    Math.round((activeHour % 1) * 60)
  ).padStart(2, "0")}`;

  const dailyKwhBefore = metrics.hourlyCurve.reduce((s, p) => s + p.beforeKw, 0);
  const dailyKwhAfter = metrics.hourlyCurve.reduce((s, p) => s + p.afterKw, 0);
  const activeAcKwBefore = (metrics.baselineAcWatt * preset.acCount) / 1000;
  const activeAcKwAfter =
    ((mitigations.label5Inverter ? metrics.label5AcWatt : metrics.baselineAcWatt) *
      preset.acCount) /
    1000;

  return (
    <div className="neo-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 border-b-[3px] border-ink bg-gold px-5 py-3 text-left text-ink"
      >
        <div className="flex items-center gap-2.5">
          <Calculator className="h-5 w-5 shrink-0" />
          <div>
            <h2 className="font-display text-sm font-black sm:text-[15px]">
              {lang === "th"
                ? "ดูวิธีคำนวณจริงแบบละเอียด (kW · บาท · CO₂)"
                : "Live Calculation Breakdown (Real vs. Estimate)"}
            </h2>
            <p className="text-[11px] font-semibold text-ink/80">
              {lang === "th"
                ? "แยกชัดว่าตัวเลขไหนมาจากข้อมูลจริง กฟผ./อากาศ และตัวเลขไหนเป็นการจำลอง"
                : "Transparent audit of every kW, THB, and kgCO₂ number — zero black-box guessing"}
            </p>
          </div>
        </div>
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white shadow-neo-sm">
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {open && (
        <div className="neo-surface-paper p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {/* Step 1: Weather */}
            <div className="rounded-xl border-[2.5px] border-ink bg-white p-3.5 text-ink shadow-neo-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-extrabold text-cc-700">
                  01 · Outdoor Heat
                </span>
                <span
                  className={`rounded-full border-2 border-ink px-2 py-0.5 font-mono text-[9.5px] font-extrabold ${
                    forecast.source === "open-meteo"
                      ? "bg-heat-safe text-white"
                      : "bg-heat-warn text-ink"
                  }`}
                >
                  {forecast.source === "open-meteo" ? "LIVE" : "FALLBACK"}
                </span>
              </div>
              <div className="mt-2 font-display text-lg font-black">
                {metrics.activeAmbientTempC}°C
              </div>
              <p className="mt-1 font-mono text-[11px] font-bold text-cc-800">
                {hourStr} · Daily peak {forecast.peakTempC}°C ({forecast.peakHour}:00)
              </p>
              <p className="mt-1 text-[11px] font-medium text-cc-800/90">
                {forecast.source === "open-meteo"
                  ? "Fetched live from Open-Meteo hourly forecast."
                  : "Offline Thai seasonal profile (Open-Meteo unavailable)."}
              </p>
            </div>

            {/* Step 2: Solar Window Gain */}
            <div className="rounded-xl border-[2.5px] border-ink bg-white p-3.5 text-ink shadow-neo-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-extrabold text-cc-700">
                  02 · Window Heat
                </span>
                <span className="rounded-full border-2 border-ink bg-cc-lilac px-2 py-0.5 font-mono text-[9.5px] font-extrabold text-ink">
                  ESTIMATE
                </span>
              </div>
              <div className="mt-2 font-display text-lg font-black whitespace-nowrap">
                {metrics.totalSolarGainBeforeKw.toFixed(2)} →{" "}
                <span className="text-[#167a53]">
                  {metrics.totalSolarGainAfterKw.toFixed(2)} kW
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] font-bold text-cc-800">
                Compass {Math.round(compassDeg)}° · Sun {metrics.sunElevationDeg}° elev
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {metrics.windowAnalyses.map((wa) => (
                  <span
                    key={wa.windowId}
                    className="rounded border border-ink bg-cc-soft px-1.5 py-0.5 font-mono text-[10px] font-bold"
                  >
                    {wa.wall}: {wa.solarGainKw.toFixed(2)} kW
                  </span>
                ))}
              </div>
            </div>

            {/* Step 3: AC Wattage */}
            <div className="rounded-xl border-[2.5px] border-ink bg-white p-3.5 text-ink shadow-neo-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-extrabold text-cc-700">
                  03 · AC Rated Load
                </span>
                <span className="rounded-full border-2 border-ink bg-heat-safe px-2 py-0.5 font-mono text-[9.5px] font-extrabold text-white">
                  EGAT CSV
                </span>
              </div>
              <div className="mt-2 font-display text-lg font-black whitespace-nowrap">
                {activeAcKwBefore.toFixed(2)} →{" "}
                <span className="text-[#167a53]">{activeAcKwAfter.toFixed(2)} kW</span>
              </div>
              <p className="mt-1 font-mono text-[11px] font-bold text-cc-800">
                {preset.acCount}× {preset.acBtu.toLocaleString()} BTU ({Math.round(metrics.baselineAcWatt)}W →{" "}
                {Math.round(mitigations.label5Inverter ? metrics.label5AcWatt : metrics.baselineAcWatt)}W)
              </p>
              <p className="mt-1 text-[11px] font-medium text-cc-800/90">
                From <code>idea3-carbon-footprint.csv</code> &amp; <code>idea2</code>.
              </p>
            </div>

            {/* Step 4: Daily kWh -> THB & CO2 */}
            <div className="rounded-xl border-[2.5px] border-ink bg-white p-3.5 text-ink shadow-neo-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-extrabold text-cc-700">
                  04 · Daily → Annual
                </span>
                <span className="rounded-full border-2 border-ink bg-gold px-2 py-0.5 font-mono text-[9.5px] font-extrabold text-ink">
                  FORMULA
                </span>
              </div>
              <div className="mt-2 font-display text-lg font-black whitespace-nowrap">
                {dailyKwhBefore.toFixed(1)} →{" "}
                <span className="text-[#167a53]">{dailyKwhAfter.toFixed(1)} kWh/d</span>
              </div>
              <p className="mt-1 font-mono text-[11px] font-bold text-cc-800">
                × 330 days · × {EGAT_TARIFF_THB_PER_KWH} ฿ · × {EGAT_CO2_KG_PER_KWH} kgCO₂
              </p>
              <p className="mt-1 text-[11px] font-medium text-cc-800/90">
                Saves <strong>{metrics.kwhSavedPerYear.toLocaleString()} kWh/yr</strong> · Capex est.{" "}
                <strong>฿{metrics.upgradeCapexThb.toLocaleString()}</strong>
              </p>
            </div>
          </div>

          <p className="mt-3 rounded-lg border-2 border-ink bg-heat-warn-soft px-3 py-2 text-[11px] font-semibold text-ink">
            <strong>Note on honesty:</strong> <code>LIVE</code> &amp; <code>EGAT CSV</code> inputs are real data.{" "}
            <code>ESTIMATE</code> values use a single-zone thermal simulation (not a physical room sensor or smart meter).
            Upgrade prices for payback are indicative Thai market assumptions.
          </p>
        </div>
      )}
    </div>
  );
}
