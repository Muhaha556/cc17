"use client";

import {
  Blinds,
  Clock3,
  Leaf,
  Shield,
  Snowflake,
  Star,
  TrendingDown,
  Wallet,
  Zap,
} from "lucide-react";
import type { Language, MitigationState, SimulationMetrics } from "@/lib/types";
import { UI_COPY } from "@/lib/i18n";

interface MitigationPanelProps {
  mitigations: MitigationState;
  onToggle: (key: keyof MitigationState) => void;
  onSetAll: (next: boolean) => void;
  metrics: SimulationMetrics;
  lang: Language;
}

export function MitigationPanel({
  mitigations,
  onToggle,
  onSetAll,
  metrics,
  lang,
}: MitigationPanelProps) {
  const t = UI_COPY[lang];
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
    <div className="flex flex-col gap-5">
      {/* Toggles Paper Card with Mint Header Ribbon */}
      <div className="neo-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-heat-safe px-5 py-3 text-white">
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

        <div className="neo-surface-paper space-y-3 p-4">
          {items.map((item) => {
            const active = mitigations[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggle(item.key)}
                className={`flex w-full items-center gap-3 rounded-2xl border-[3px] border-ink p-3 text-left transition-all duration-150 ${
                  active
                    ? "translate-x-[2px] translate-y-[2px] bg-heat-safe-soft shadow-neo-sm"
                    : "bg-white shadow-neo hover:-translate-y-0.5"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink text-ink ${item.accentBg}`}
                >
                  {item.icon}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-extrabold text-ink">
                      {item.title}
                    </span>
                    {item.badge && (
                      <span className="rounded-md border-2 border-ink bg-white px-2 py-0.5 font-mono text-[11px] font-extrabold text-ink">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs font-medium text-cc-800/90">
                    {item.sub}
                  </p>
                </div>

                {/* Chunky Cartoon Pill Toggle Switch (58px x 32px) */}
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

      {/* Before vs After KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="neo-card overflow-hidden">
          <div className="flex items-center gap-1.5 border-b-[2.5px] border-ink bg-heat-cool px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-ink">
            <TrendingDown className="h-3.5 w-3.5" />
            <span>{t.peakShaved}</span>
          </div>
          <div className="p-3.5">
            <div className="neo-text-ink font-display text-2xl font-black">
              -{metrics.peakDemandShavedKw.toFixed(2)}{" "}
              <span className="neo-text-muted font-mono text-xs font-bold">kW</span>
            </div>
            <div className="mt-1 font-mono text-xs font-bold text-heat-safe">
              {metrics.peakReductionPct}% lower peak
            </div>
          </div>
        </div>

        <div className="neo-card overflow-hidden">
          <div className="flex items-center gap-1.5 border-b-[2.5px] border-ink bg-gold px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-ink">
            <Wallet className="h-3.5 w-3.5" />
            <span>{t.monthlySaved}</span>
          </div>
          <div className="p-3.5">
            <div className="font-display text-2xl font-black text-heat-safe">
              ฿{metrics.thbSavedPerMonth.toLocaleString()}
              <span className="neo-text-muted font-sans text-xs font-bold">/mo</span>
            </div>
            <div className="neo-text-muted mt-1 font-mono text-xs font-bold">
              ฿{metrics.thbSavedPerYear.toLocaleString()}/yr
            </div>
          </div>
        </div>

        <div className="neo-card overflow-hidden">
          <div className="flex items-center gap-1.5 border-b-[2.5px] border-ink bg-pop-pink px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-ink">
            <Zap className="h-3.5 w-3.5" />
            <span>{t.energySaved}</span>
          </div>
          <div className="p-3.5">
            <div className="neo-text-ink font-display text-2xl font-black">
              {metrics.kwhSavedPerYear.toLocaleString()}{" "}
              <span className="neo-text-muted font-mono text-xs font-bold">kWh</span>
            </div>
            <div className="neo-text-muted mt-1 font-mono text-xs font-bold">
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
          <div className="flex items-center gap-1.5 border-b-[2.5px] border-ink bg-heat-safe px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
            <Leaf className="h-3.5 w-3.5" />
            <span>{t.co2Reduced}</span>
          </div>
          <div className="p-3.5">
            <div className="neo-text-ink font-display text-2xl font-black">
              {metrics.co2KgSavedPerYear.toLocaleString()}{" "}
              <span className="neo-text-muted font-mono text-xs font-bold">kg</span>
            </div>
            <div className="mt-1 font-mono text-xs font-bold text-heat-safe">
              ≈ {metrics.treesEquivalent.toLocaleString()} {t.treesUnit}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
