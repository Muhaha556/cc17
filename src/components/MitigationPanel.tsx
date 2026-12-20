"use client";

import { useState } from "react";
import {
  Blinds,
  ChevronDown,
  ChevronUp,
  Clock3,
  Flame,
  Leaf,
  Receipt,
  Shield,
  Snowflake,
  Star,
  TrendingDown,
  Wallet,
  Zap,
} from "lucide-react";
import type {
  CustomBillInput,
  Language,
  MitigationState,
  SimulationMetrics,
} from "@/lib/types";
import { UI_COPY } from "@/lib/i18n";

interface MitigationPanelProps {
  mitigations: MitigationState;
  onToggle: (key: keyof MitigationState) => void;
  onSetAll: (next: boolean) => void;
  customBill: CustomBillInput;
  onChangeCustomBill: (next: CustomBillInput) => void;
  metrics: SimulationMetrics;
  lang: Language;
}

export function MitigationPanel({
  mitigations,
  onToggle,
  onSetAll,
  customBill,
  onChangeCustomBill,
  metrics,
  lang,
}: MitigationPanelProps) {
  const t = UI_COPY[lang];
  const [billOpen, setBillOpen] = useState(false);
  const anyActive = Object.values(mitigations).some(Boolean);
  const allActive = Object.values(mitigations).every(Boolean);

  const items: Array<{
    key: keyof MitigationState;
    title: string;
    sub: string;
    icon: React.ReactNode;
    badge?: string;
    accentBg: string;
  }> = [
    {
      key: "uvFilm",
      title: t.uvFilm,
      sub: t.uvFilmSub,
      icon: <Shield className="h-4 w-4" />,
      badge: "-52%",
      accentBg: "bg-heat-cool",
    },
    {
      key: "blackoutCurtains",
      title: t.curtains,
      sub: t.curtainsSub,
      icon: <Blinds className="h-4 w-4" />,
      badge: "-40%",
      accentBg: "bg-pop-pink",
    },
    {
      key: "label5Inverter",
      title: t.label5,
      sub: `${metrics.matchedUpgrade.label5Model} (${Math.round(
        metrics.baselineAcWatt
      )}W → ${Math.round(metrics.label5AcWatt)}W)`,
      icon: <Snowflake className="h-4 w-4" />,
      badge: "เบอร์ 5",
      accentBg: "bg-gold",
    },
    {
      key: "smartPreCooling",
      title: t.preCool,
      sub: t.preCoolSub,
      icon: <Clock3 className="h-4 w-4" />,
      badge: "SHIFT",
      accentBg: "bg-cc-lilac",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* ALWAYS-VISIBLE BASELINE ("BEFORE FIXES") CARD */}
      <div className="neo-card overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b-[3px] border-ink bg-heat-peak px-4 py-2.5 text-white">
          <div className="flex items-center gap-1.5 font-display text-xs font-black uppercase tracking-wide">
            <Flame className="h-4 w-4" />
            {lang === "th" ? "การใช้งานก่อนปรับปรุง (Baseline)" : "Current Usage (Before Fixes)"}
          </div>
          <span className="rounded-full border-2 border-ink bg-white px-2 py-0.5 font-mono text-[10px] font-extrabold text-ink">
            {metrics.usedCustomBill ? "YOUR BILL" : "ESTIMATE"}
          </span>
        </div>

        <div className="neo-surface-paper p-3.5">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border-2 border-ink bg-white p-2 shadow-neo-sm">
              <div className="font-mono text-[10px] font-bold text-cc-800">
                {lang === "th" ? "ต่อวัน" : "Per Day"}
              </div>
              <div className="mt-0.5 font-display text-sm font-black text-ink sm:text-base">
                {metrics.dailyKwhBefore}
                <span className="font-mono text-[10px] font-bold text-cc-600"> kWh</span>
              </div>
              <div className="font-mono text-[11px] font-extrabold text-heat-peak">
                ฿{metrics.dailyThbBefore.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border-2 border-ink bg-white p-2 shadow-neo-sm">
              <div className="font-mono text-[10px] font-bold text-cc-800">
                {lang === "th" ? "ต่อเดือน" : "Per Month"}
              </div>
              <div className="mt-0.5 font-display text-sm font-black text-ink sm:text-base">
                {metrics.monthlyKwhBefore.toLocaleString()}
                <span className="font-mono text-[10px] font-bold text-cc-600"> kWh</span>
              </div>
              <div className="font-mono text-[11px] font-extrabold text-heat-peak">
                ฿{metrics.monthlyThbBefore.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border-2 border-ink bg-heat-warn-soft p-2 shadow-neo-sm">
              <div className="font-mono text-[10px] font-bold text-ink">
                {lang === "th" ? "จากแดดบ่าย" : "Sun Waste"}
              </div>
              <div className="mt-0.5 font-display text-sm font-black text-heat-peak sm:text-base">
                ฿{metrics.sunHeatWasteThbPerMonth.toLocaleString()}
              </div>
              <div className="font-mono text-[10px] font-bold text-ink">/month</div>
            </div>
          </div>

          {/* Collapsible Custom Bill / kWh Input */}
          <button
            type="button"
            onClick={() => setBillOpen((v) => !v)}
            className="mt-2.5 flex w-full items-center justify-between rounded-xl border-2 border-ink bg-white px-3 py-1.5 text-xs font-extrabold text-ink hover:bg-cc-lilac"
          >
            <span className="inline-flex items-center gap-1.5">
              <Receipt className="h-3.5 w-3.5 text-cc-600" />
              {lang === "th"
                ? "กรอกค่าไฟ / หน่วย kWh ของคุณเอง"
                : "Enter My Own kWh or Bill"}
            </span>
            {billOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {billOpen && (
            <div className="mt-2 space-y-2 rounded-xl border-2 border-ink bg-white p-3 text-xs text-ink">
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "auto" as const, label: lang === "th" ? "อัตโนมัติ" : "Auto" },
                  { id: "monthly_thb" as const, label: "฿/mo" },
                  { id: "monthly_kwh" as const, label: "kWh/mo" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      onChangeCustomBill({
                        ...customBill,
                        mode: m.id,
                        value: m.id === "auto" ? null : customBill.value,
                      })
                    }
                    className={`rounded-lg border-2 border-ink py-1 font-mono text-[11px] font-extrabold ${
                      customBill.mode === m.id ? "bg-gold text-ink" : "bg-cc-soft text-cc-800"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {customBill.mode !== "auto" && (
                  <label className="block">
                    <span className="font-bold text-cc-800">
                      {customBill.mode === "monthly_thb"
                        ? lang === "th" ? "ค่าไฟ/เดือน (฿)" : "Monthly Bill (฿)"
                        : lang === "th" ? "หน่วยไฟ/เดือน (kWh)" : "Monthly kWh"}
                    </span>
                    <input
                      type="number"
                      min={1}
                      placeholder={customBill.mode === "monthly_thb" ? "1800" : "360"}
                      value={customBill.value ?? ""}
                      onChange={(e) =>
                        onChangeCustomBill({
                          ...customBill,
                          value:
                            e.target.value === "" ? null : Math.max(1, Number(e.target.value)),
                        })
                      }
                      className="mt-1 w-full rounded-lg border-2 border-ink bg-cc-soft px-2.5 py-1.5 font-mono text-xs font-bold text-ink"
                    />
                  </label>
                )}

                <label className={`block ${customBill.mode === "auto" ? "col-span-2" : ""}`}>
                  <span className="font-bold text-cc-800">
                    {lang === "th" ? "ค่าไฟต่อหน่วย (฿/kWh)" : "Tariff (฿/kWh)"}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    step={0.1}
                    value={customBill.tariffThbPerKwh}
                    onChange={(e) =>
                      onChangeCustomBill({
                        ...customBill,
                        tariffThbPerKwh: Math.max(1, Number(e.target.value) || 5.0),
                      })
                    }
                    className="mt-1 w-full rounded-lg border-2 border-ink bg-cc-soft px-2.5 py-1.5 font-mono text-xs font-bold text-ink"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 1-CLICK MITIGATIONS */}
      <div className="neo-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-heat-safe px-5 py-2.5 text-white">
          <div>
            <h2 className="font-display text-sm font-black tracking-wide">
              {t.mitigationTitle}
            </h2>
            <p className="text-[11px] font-medium text-emerald-50">{t.mitigationSub}</p>
          </div>
          <button
            type="button"
            onClick={() => onSetAll(!allActive)}
            className="rounded-full border-2 border-ink bg-white px-2.5 py-1 font-mono text-[10px] font-extrabold text-ink shadow-neo-sm transition hover:bg-gold"
          >
            {allActive
              ? lang === "th" ? "รีเซ็ตทั้งหมด" : "Reset All"
              : anyActive
              ? lang === "th" ? "เปิดทั้งหมด" : "Enable All"
              : lang === "th" ? "เปิดทั้งหมด" : "Apply All"}
          </button>
        </div>

        <div className="neo-surface-paper space-y-2.5 p-3.5">
          {items.map((item) => {
            const active = mitigations[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggle(item.key)}
                className={`flex w-full items-center gap-3 rounded-2xl border-[3px] border-ink p-2.5 text-left transition-all duration-150 ${
                  active
                    ? "translate-x-[2px] translate-y-[2px] bg-heat-safe-soft shadow-neo-sm"
                    : "bg-white shadow-neo hover:-translate-y-0.5"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-ink text-ink ${item.accentBg}`}
                >
                  {item.icon}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-extrabold text-ink sm:text-[13px]">
                      {item.title}
                    </span>
                    {item.badge && (
                      <span className="rounded-md border-2 border-ink bg-white px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-ink">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-cc-800/90">
                    {item.sub}
                  </p>
                </div>

                <span
                  className={`relative flex h-8 w-[58px] shrink-0 items-center rounded-full border-[3px] border-ink p-0.5 transition-colors ${
                    active ? "bg-heat-safe" : "bg-cc-lilac"
                  }`}
                  aria-hidden="true"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border-2 border-ink transition-transform duration-200 ease-bouncey ${
                      active
                        ? "translate-x-[26px] bg-gold text-ink"
                        : "translate-x-0 bg-white text-transparent"
                    }`}
                  >
                    <Star className="h-3 w-3 fill-ink" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* BEFORE → AFTER KPI CARDS */}
      <div className="grid grid-cols-2 gap-3">
        <div className="neo-card overflow-hidden">
          <div className="flex items-center gap-1.5 border-b-[2.5px] border-ink bg-heat-cool px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-ink">
            <TrendingDown className="h-3.5 w-3.5" />
            <span>{t.peakShaved}</span>
          </div>
          <div className="p-3">
            <div className="neo-text-ink whitespace-nowrap font-display text-lg font-black">
              {metrics.peakDemandBeforeKw.toFixed(2)} →{" "}
              <span className="text-heat-safe">{metrics.peakDemandAfterKw.toFixed(2)}</span>
            </div>
            <div className="mt-0.5 font-mono text-[11px] font-bold text-heat-safe">
              -{metrics.peakDemandShavedKw.toFixed(2)} kW ({metrics.peakReductionPct}%)
            </div>
          </div>
        </div>

        <div className="neo-card overflow-hidden">
          <div className="flex items-center gap-1.5 border-b-[2.5px] border-ink bg-gold px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-ink">
            <Wallet className="h-3.5 w-3.5" />
            <span>{lang === "th" ? "บิลรายเดือน" : "Monthly Bill"}</span>
          </div>
          <div className="p-3">
            <div className="neo-text-ink whitespace-nowrap font-display text-lg font-black">
              ฿{metrics.monthlyThbBefore.toLocaleString()} →{" "}
              <span className="text-heat-safe">฿{metrics.monthlyThbAfter.toLocaleString()}</span>
            </div>
            <div className="neo-text-muted mt-0.5 font-mono text-[11px] font-bold">
              Save ฿{metrics.thbSavedPerMonth.toLocaleString()}/mo
            </div>
          </div>
        </div>

        <div className="neo-card overflow-hidden">
          <div className="flex items-center gap-1.5 border-b-[2.5px] border-ink bg-pop-pink px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-ink">
            <Zap className="h-3.5 w-3.5" />
            <span>{lang === "th" ? "ใช้ไฟ/วัน" : "Daily kWh"}</span>
          </div>
          <div className="p-3">
            <div className="neo-text-ink whitespace-nowrap font-display text-lg font-black">
              {metrics.dailyKwhBefore} →{" "}
              <span className="text-heat-safe">{metrics.dailyKwhAfter}</span>
            </div>
            <div className="neo-text-muted mt-0.5 font-mono text-[11px] font-bold">
              {t.payback}:{" "}
              {metrics.paybackYears === null
                ? "—"
                : metrics.paybackYears === 0
                ? "Instant!"
                : `${metrics.paybackYears} yr`}
            </div>
          </div>
        </div>

        <div className="neo-card overflow-hidden">
          <div className="flex items-center gap-1.5 border-b-[2.5px] border-ink bg-heat-safe px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-white">
            <Leaf className="h-3.5 w-3.5" />
            <span>{t.co2Reduced}</span>
          </div>
          <div className="p-3">
            <div className="neo-text-ink whitespace-nowrap font-display text-lg font-black">
              -{metrics.co2KgSavedPerYear.toLocaleString()}{" "}
              <span className="neo-text-muted font-mono text-xs font-bold">kg</span>
            </div>
            <div className="mt-0.5 font-mono text-[11px] font-bold text-heat-safe">
              ≈ {metrics.treesEquivalent.toLocaleString()} {t.treesUnit}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
