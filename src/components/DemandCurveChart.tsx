"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CloudSun, MapPin, Wifi, WifiOff } from "lucide-react";
import { THAI_PROVINCE_GROUPS } from "@/data/presets";
import type { Language, SimulationMetrics, WeatherForecast } from "@/lib/types";
import { UI_COPY } from "@/lib/i18n";

interface DemandCurveChartProps {
  provinceId: string;
  onChangeProvince: (id: string) => void;
  forecast: WeatherForecast;
  metrics: SimulationMetrics;
  activeHour: number;
  lang: Language;
  loadingWeather: boolean;
}

export function DemandCurveChart({
  provinceId,
  onChangeProvince,
  forecast,
  metrics,
  activeHour,
  lang,
  loadingWeather,
}: DemandCurveChartProps) {
  const t = UI_COPY[lang];
  const activeHourRounded = `${String(Math.floor(activeHour)).padStart(2, "0")}:00`;

  return (
    <div className="neo-card overflow-hidden">
      {/* Colored Header Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-ink bg-heat-cool px-5 py-3">
        <div>
          <h2 className="font-display text-sm font-black text-ink sm:text-[15px]">
            {t.demandCurveTitle}
          </h2>
          <p className="mt-0.5 text-[11px] font-semibold text-ink/80">{t.demandCurveSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <MapPin className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-heat-peak" />
            <select
              value={provinceId}
              onChange={(e) => onChangeProvince(e.target.value)}
              aria-label={t.provinceLabel}
              className="rounded-full border-[2.5px] border-ink bg-white py-1 pl-8 pr-3 text-xs font-bold text-ink shadow-neo-sm"
            >
              {THAI_PROVINCE_GROUPS.map((group) => (
                <optgroup
                  key={group.regionEn}
                  label={lang === "th" ? group.regionTh : group.regionEn}
                >
                  {group.provinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === "th" ? p.nameTh : p.nameEn}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full border-[2.5px] border-ink px-2.5 py-1 font-mono text-[10px] font-extrabold shadow-neo-sm ${
              forecast.source === "open-meteo"
                ? "bg-heat-safe text-white"
                : "bg-gold text-ink"
            }`}
          >
            {loadingWeather ? (
              <CloudSun className="h-3 w-3 animate-pulse" />
            ) : forecast.source === "open-meteo" ? (
              <Wifi className="h-3 w-3" />
            ) : (
              <WifiOff className="h-3 w-3" />
            )}
            <span>
              {forecast.source === "open-meteo" ? t.liveApi : t.offlineFallback} · {forecast.peakTempC}°C
            </span>
          </span>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5">
        {/* Bold Legend */}
        <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-bold text-ink">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-5 rounded-full border border-ink bg-heat-peak" />
            {t.before}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-5 rounded-full border-2 border-ink bg-heat-safe" />
            {t.after}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="peak-stripes h-3 w-5 rounded border-2 border-heat-peak" />
            <span className="text-heat-peak">{t.peakDanger}</span>
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={metrics.hourlyCurve}
              margin={{ top: 10, right: 12, left: -10, bottom: 2 }}
            >
              <defs>
                <linearGradient id="mintFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2fbf86" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#2fbf86" stopOpacity={0.08} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="rgba(30,11,75,0.12)" />
              <XAxis
                dataKey="label"
                stroke="#1e0b4b"
                strokeWidth={2.5}
                tick={{ fontSize: 11.5, fill: "#1e0b4b", fontWeight: 700, fontFamily: "JetBrains Mono, monospace" }}
                interval={2}
              />
              <YAxis
                stroke="#1e0b4b"
                strokeWidth={2.5}
                tick={{ fontSize: 11.5, fill: "#1e0b4b", fontWeight: 700, fontFamily: "JetBrains Mono, monospace" }}
                unit=" kW"
              />
              <ReferenceArea
                x1="13:00"
                x2="16:00"
                fill="#ff4f7b"
                fillOpacity={0.16}
                stroke="#ff4f7b"
                strokeWidth={2}
                strokeDasharray="4 4"
              />
              <ReferenceLine
                x={activeHourRounded}
                stroke="#1e0b4b"
                strokeWidth={2.5}
                strokeDasharray="5 3"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "3px solid #1e0b4b",
                  boxShadow: "4px 4px 0 #1e0b4b",
                  borderRadius: "14px",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#1e0b4b",
                }}
                formatter={(value: number, name: string) => [
                  `${value.toFixed(2)} kW`,
                  name === "beforeKw" ? t.before : t.after,
                ]}
                labelFormatter={(label, payload) => {
                  const temp = payload?.[0]?.payload?.tempC;
                  return `${label} · Ambient ${temp ?? "—"}°C`;
                }}
              />
              <Area
                type="monotone"
                dataKey="beforeKw"
                stroke="#ff4f7b"
                strokeWidth={3.5}
                strokeDasharray="7 5"
                fill="transparent"
                dot={false}
                activeDot={{ r: 5, fill: "#ff4f7b", stroke: "#1e0b4b", strokeWidth: 2 }}
              />
              <Area
                type="monotone"
                dataKey="afterKw"
                stroke="#2fbf86"
                strokeWidth={4}
                fill="url(#mintFill)"
                dot={{ r: 2.5, fill: "#1e0b4b", strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#ffd76a", stroke: "#1e0b4b", strokeWidth: 2.5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
