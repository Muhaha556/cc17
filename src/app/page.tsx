"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, Database, Printer, UploadCloud } from "lucide-react";
import { THAI_PRESETS, THAI_PROVINCES, getProvinceById } from "@/data/presets";
import {
  simulateSunTrap,
  EGAT_CO2_KG_PER_KWH,
  EGAT_TARIFF_THB_PER_KWH,
} from "@/lib/solarEngine";
import { fetchProvinceHeatForecast } from "@/lib/weatherApi";
import type {
  CustomBillInput,
  FloorPlanPreset,
  Language,
  MitigationState,
  RoomFurniture,
  WeatherForecast,
} from "@/lib/types";
import { HeaderBar } from "@/components/HeaderBar";
import { FloorPlanCanvas } from "@/components/FloorPlanCanvas";
import { MitigationPanel } from "@/components/MitigationPanel";
import { DemandCurveChart } from "@/components/DemandCurveChart";
import { ImpactScaleCard } from "@/components/ImpactScaleCard";
import { AiAgentDrawer } from "@/components/AiAgentDrawer";
import { CvUploadModal } from "@/components/CvUploadModal";
import { EgatSourcesModal } from "@/components/EgatSourcesModal";
import { SaveShareModal } from "@/components/SaveShareModal";
import { CalculationBreakdownPanel } from "@/components/CalculationBreakdownPanel";
import {
  fetchSimulationByShareCode,
  type SavedSimulationRecord,
} from "@/lib/supabaseApi";

function buildInitialForecast(provinceId: string): WeatherForecast {
  const p = getProvinceById(provinceId);
  let peakTempC = -99;
  let peakHour = 14;
  p.fallbackHourlyTemp.forEach((t, h) => {
    if (t > peakTempC) {
      peakTempC = t;
      peakHour = h;
    }
  });
  return {
    provinceId: p.id,
    source: "offline-fallback",
    dateLabel: "Thai Hot-Season Profile",
    hourlyTempC: p.fallbackHourlyTemp,
    peakTempC,
    peakHour,
  };
}

function CosmicStar({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pointer-events-none select-none star-twinkle ${className}`}
      fill="#FFD76A"
      aria-hidden="true"
    >
      <path
        d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
        stroke="#1E0B4B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PRESET_TILTS = ["-rotate-1", "rotate-1", "-rotate-1", "rotate-1"];

export default function SunTrapStudioPage() {
  const [lang, setLang] = useState<Language>("en");
  const [activePreset, setActivePreset] = useState<FloorPlanPreset>(THAI_PRESETS[0]);
  const [compassDeg, setCompassDeg] = useState<number>(THAI_PRESETS[0].defaultCompassDeg);
  const [activeHour, setActiveHour] = useState<number>(14.5); // Start right in peak afternoon heat!
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [provinceId, setProvinceId] = useState<string>(THAI_PRESETS[0].defaultProvinceId);
  const [forecast, setForecast] = useState<WeatherForecast>(() =>
    buildInitialForecast(THAI_PRESETS[0].defaultProvinceId)
  );
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false);

  const [mitigations, setMitigations] = useState<MitigationState>({
    uvFilm: false,
    blackoutCurtains: false,
    label5Inverter: false,
    smartPreCooling: false,
  });

  const [customBill, setCustomBill] = useState<CustomBillInput>({
    mode: "auto",
    value: null,
    tariffThbPerKwh: EGAT_TARIFF_THB_PER_KWH,
  });

  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [simToast, setSimToast] = useState<string | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [zoomPct, setZoomPct] = useState<number>(100);

  const applySavedSimulation = (rec: SavedSimulationRecord) => {
    const basePreset = THAI_PRESETS.find((p) => p.id === rec.preset_id);
    if (basePreset) {
      setActivePreset(basePreset);
    } else {
      setActivePreset({
        ...THAI_PRESETS[0],
        id: rec.preset_id,
        nameEn: rec.preset_name,
        nameTh: rec.preset_name,
        areaSqm: Number(rec.area_sqm),
        acCount: rec.ac_count,
        acBtu: rec.ac_btu,
        defaultCompassDeg: Number(rec.compass_deg),
        defaultProvinceId: rec.province_id,
      });
    }
    setCompassDeg(Number(rec.compass_deg));
    setActiveHour(Number(rec.active_hour));
    setProvinceId(rec.province_id);
    if (rec.mitigations && typeof rec.mitigations === "object") {
      setMitigations({
        uvFilm: Boolean(rec.mitigations.uvFilm),
        blackoutCurtains: Boolean(rec.mitigations.blackoutCurtains),
        label5Inverter: Boolean(rec.mitigations.label5Inverter),
        smartPreCooling: Boolean(rec.mitigations.smartPreCooling),
      });
    }
    setSimToast(`Loaded shared simulation #${rec.share_code} from Supabase!`);
  };

  // Auto-load ?sim=CODE shared links from Supabase
  useEffect(() => {
    if (typeof window === "undefined") return;
    const code = new URLSearchParams(window.location.search).get("sim");
    if (!code) return;
    fetchSimulationByShareCode(code).then(({ data, error }) => {
      if (data) applySavedSimulation(data);
      else if (error) setSimToast(`Could not load #${code}: ${error}`);
    });
  }, []);

  // Sync theme & zoom with document root + localStorage
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("suntrap_theme");
      if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
      const savedZoom = Number(window.localStorage.getItem("suntrap_zoom"));
      if ([90, 100, 112, 125].includes(savedZoom)) setZoomPct(savedZoom);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem("suntrap_theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${(16 * zoomPct) / 100}px`;
    try {
      window.localStorage.setItem("suntrap_zoom", String(zoomPct));
    } catch {
      // ignore
    }
  }, [zoomPct]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setActiveHour((prev) => {
        const next = prev + 0.25;
        return next > 18 ? 6 : next;
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    let active = true;
    setLoadingWeather(true);
    fetchProvinceHeatForecast(provinceId)
      .then((data) => {
        if (active) setForecast(data);
      })
      .finally(() => {
        if (active) setLoadingWeather(false);
      });
    return () => {
      active = false;
    };
  }, [provinceId]);

  const metrics = useMemo(
    () =>
      simulateSunTrap(
        activePreset,
        compassDeg,
        activeHour,
        forecast,
        mitigations,
        customBill
      ),
    [activePreset, compassDeg, activeHour, forecast, mitigations, customBill]
  );

  const provinceObj = useMemo(
    () => THAI_PROVINCES.find((p) => p.id === provinceId) ?? THAI_PROVINCES[0],
    [provinceId]
  );

  const selectPreset = (preset: FloorPlanPreset) => {
    setActivePreset(structuredClone(preset));
    setCompassDeg(preset.defaultCompassDeg);
    setProvinceId(preset.defaultProvinceId);
  };

  const handleMoveFurniture = (id: string, x: number, y: number) => {
    setActivePreset((prev) => ({
      ...prev,
      furniture: prev.furniture.map((item) =>
        item.id === id ? { ...item, x, y } : item
      ),
    }));
  };

  const handleAddFurniture = (kind: RoomFurniture["kind"]) => {
    const specs: Record<RoomFurniture["kind"], { label: string; w: number; h: number }> = {
      ac: { label: `AC ${Math.round(activePreset.acBtu / 1000)}k`, w: 0.09, h: 0.24 },
      bed: { label: "Bed", w: 0.3, h: 0.34 },
      sofa: { label: "Sofa", w: 0.32, h: 0.18 },
      desk: { label: "Desk", w: 0.18, h: 0.2 },
      table: { label: "Table", w: 0.2, h: 0.2 },
      counter: { label: "Counter", w: 0.28, h: 0.14 },
      wardrobe: { label: "Wardrobe", w: 0.12, h: 0.28 },
    };
    const s = specs[kind];
    const newItem: RoomFurniture = {
      id: `item-${kind}-${Date.now()}`,
      label: s.label,
      x: 0.42,
      y: 0.38,
      w: s.w,
      h: s.h,
      kind,
    };
    setActivePreset((prev) => ({
      ...prev,
      furniture: [...prev.furniture, newItem],
    }));
  };

  const handleDeleteFurniture = (id: string) => {
    setActivePreset((prev) => ({
      ...prev,
      furniture: prev.furniture.filter((item) => item.id !== id),
    }));
  };

  const handleResetFurniture = () => {
    const original = THAI_PRESETS.find((p) => p.id === activePreset.id);
    if (original) {
      setActivePreset((prev) => ({
        ...prev,
        furniture: structuredClone(original.furniture),
      }));
    } else {
      setActivePreset((prev) => ({
        ...prev,
        furniture: [
          { id: "cv-ac", label: "AC Unit", x: 0.86, y: 0.35, w: 0.1, h: 0.26, kind: "ac" },
        ],
      }));
    }
  };

  const toggleMitigation = (key: keyof MitigationState) => {
    setMitigations((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      {/* Decorative Twinkling 4-Point Comic Stars */}
      <CosmicStar className="fixed left-[3%] top-[18%] z-0 h-6 w-6 opacity-80" />
      <CosmicStar className="fixed right-[4%] top-[24%] z-0 h-8 w-8 opacity-75" />
      <CosmicStar className="fixed left-[6%] bottom-[22%] z-0 h-5 w-5 opacity-70" />
      <CosmicStar className="fixed right-[8%] bottom-[32%] z-0 h-7 w-7 opacity-75" />

      <HeaderBar
        lang={lang}
        onToggleLang={() => setLang((l) => (l === "en" ? "th" : "en"))}
        onOpenSources={() => setSourcesOpen(true)}
        onOpenCvUpload={() => setCvOpen(true)}
        onOpenSaveShare={() => setSaveOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        zoomPct={zoomPct}
        onChangeZoom={setZoomPct}
      />

      {simToast && (
        <div className="relative z-20 mx-auto mt-3 flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex w-full items-center justify-between gap-2 rounded-2xl border-[3px] border-ink bg-heat-safe-soft px-4 py-2 text-xs font-extrabold text-[#167a53] shadow-neo-sm">
            <span>{simToast}</span>
            <button
              type="button"
              onClick={() => setSimToast(null)}
              className="underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 pb-24 sm:px-6">
        {/* Preset Selector Strip (Playful Tilted Stickers) */}
        <section className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {THAI_PRESETS.map((preset, i) => {
              const selected = activePreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  className={`inline-flex items-center gap-2 rounded-2xl border-[3px] border-ink px-3.5 py-2 text-left transition-all duration-150 hover:rotate-0 hover:-translate-y-0.5 ${
                    selected
                      ? "rotate-0 bg-gold text-ink shadow-neo"
                      : `${PRESET_TILTS[i % 4]} bg-white text-ink shadow-neo-sm hover:bg-cc-lilac`
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-ink ${
                      selected ? "bg-white text-ink" : "bg-cc-soft text-cc-700"
                    }`}
                  >
                    <Building2 className="h-4 w-4" />
                  </span>
                  <div className="leading-tight">
                    <div className="text-xs font-extrabold">
                      {lang === "th" ? preset.nameTh : preset.nameEn}
                    </div>
                    <div className="font-mono text-[10px] font-bold text-cc-800/80">
                      {lang === "th" ? preset.tagTh : preset.tagEn}
                    </div>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setCvOpen(true)}
              className={`inline-flex items-center gap-2 rounded-2xl border-[3px] border-dashed border-ink px-3.5 py-2.5 text-xs font-extrabold transition hover:-translate-y-0.5 ${
                activePreset.isCustomCv
                  ? "bg-heat-cool text-ink shadow-neo"
                  : "bg-cc-paper/95 text-ink shadow-neo-sm hover:bg-heat-cool"
              }`}
            >
              <UploadCloud className="h-4 w-4" />
              <span>
                {activePreset.isCustomCv
                  ? lang === "th"
                    ? "ผังห้อง CV ปัจจุบัน"
                    : "Custom CV Active"
                  : lang === "th"
                  ? "+ อัปโหลดผัง (CV)"
                  : "+ Upload Plan (CV)"}
              </span>
            </button>
          </div>

          <div className="hidden rotate-1 rounded-full border-[3px] border-ink bg-white px-3.5 py-1.5 font-display text-[10px] font-black uppercase tracking-wider text-heat-peak shadow-neo-sm xl:inline-block">
            {lang === "th" ? "⚡ แก้วิกฤตแดดบ่ายไทย!" : "⚡ Beat Thailand's Peak Heat!"}
          </div>
        </section>

        {/* Hero Split Grid: 2D Heat-Trap Studio + Mitigation Controls */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <FloorPlanCanvas
              preset={activePreset}
              compassDeg={compassDeg}
              onChangeCompass={setCompassDeg}
              activeHour={activeHour}
              onChangeHour={(h) => {
                setIsPlaying(false);
                setActiveHour(h);
              }}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              mitigations={mitigations}
              metrics={metrics}
              lang={lang}
              onMoveFurniture={handleMoveFurniture}
              onAddFurniture={handleAddFurniture}
              onDeleteFurniture={handleDeleteFurniture}
              onResetFurniture={handleResetFurniture}
            />
          </div>

          <div className="lg:col-span-4">
            <MitigationPanel
              mitigations={mitigations}
              onToggle={toggleMitigation}
              onSetAll={(next) =>
                setMitigations({
                  uvFilm: next,
                  blackoutCurtains: next,
                  label5Inverter: next,
                  smartPreCooling: next,
                })
              }
              customBill={customBill}
              onChangeCustomBill={setCustomBill}
              metrics={metrics}
              lang={lang}
            />
          </div>
        </section>

        {/* Middle Row: Peak Electricity Curve + Impact Scale Side-by-Side */}
        <section className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DemandCurveChart
              provinceId={provinceId}
              onChangeProvince={setProvinceId}
              forecast={forecast}
              metrics={metrics}
              activeHour={activeHour}
              lang={lang}
              loadingWeather={loadingWeather}
            />
          </div>

          <div className="lg:col-span-5">
            <ImpactScaleCard metrics={metrics} lang={lang} />
          </div>
        </section>

        {/* Live Calculation Audit Panel (Real EGAT/Weather vs Estimate kW) */}
        <section className="mt-6">
          <CalculationBreakdownPanel
            preset={activePreset}
            compassDeg={compassDeg}
            activeHour={activeHour}
            forecast={forecast}
            mitigations={mitigations}
            metrics={metrics}
            lang={lang}
          />
        </section>
      </main>

      {/* Floating Pop-up AI Helper */}
      <AiAgentDrawer
        preset={activePreset}
        compassDeg={compassDeg}
        activeHour={activeHour}
        provinceName={lang === "th" ? provinceObj.nameTh : provinceObj.nameEn}
        forecast={forecast}
        mitigations={mitigations}
        metrics={metrics}
        lang={lang}
      />

      {/* Bold White Cartoon Cloud Divider + EGAT Citation Footer */}
      <div className="relative z-10 mt-8">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="block h-12 w-full sm:h-16"
          aria-hidden="true"
        >
          <path
            d="M0,44 C60,12 130,10 190,34 C250,4 340,6 400,32 C470,2 560,6 630,36 C700,8 790,10 860,38 C930,4 1030,8 1090,34 C1160,6 1260,8 1330,34 C1380,18 1415,24 1440,36 L1440,72 L0,72 Z"
            fill="var(--footer-bg)"
            stroke="var(--footer-stroke)"
            strokeWidth="4"
          />
        </svg>

        <footer className="pb-6 pt-2" style={{ background: "var(--footer-bg)", color: "var(--text-main)" }}>
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 text-xs font-semibold sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-ink bg-gold">
                <Database className="h-3.5 w-3.5 text-ink" />
              </span>
              <span>
                Official EGAT CSV Datasets:{" "}
                <strong className="font-mono">idea1</strong> (gls.egat.co.th/knowledge) ·{" "}
                <strong className="font-mono">idea2</strong> (labelno5.egat.co.th) ·{" "}
                <strong className="font-mono">idea3</strong> (gls.egat.co.th/calculator) ·{" "}
                <span className="rounded-md border-2 border-ink bg-heat-safe-soft px-1.5 py-0.5 font-mono text-[10px]">
                  {EGAT_CO2_KG_PER_KWH} kgCO₂eq/kWh
                </span>{" "}
                <span className="rounded-md border-2 border-ink bg-heat-warn-soft px-1.5 py-0.5 font-mono text-[10px]">
                  {EGAT_TARIFF_THB_PER_KWH} THB/kWh
                </span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="neo-btn neo-btn-white inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] print:hidden"
              >
                <Printer className="h-3.5 w-3.5" />
                {lang === "th" ? "พิมพ์รายงาน / PDF" : "Print / PDF"}
              </button>
              <button
                type="button"
                onClick={() => setSourcesOpen(true)}
                className="neo-btn neo-btn-gold px-3.5 py-1.5 text-[11px] print:hidden"
              >
                Inspect Raw CSVs →
              </button>
            </div>
          </div>
        </footer>
      </div>

      <EgatSourcesModal open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
      <SaveShareModal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        preset={activePreset}
        provinceId={provinceId}
        compassDeg={compassDeg}
        activeHour={activeHour}
        mitigations={mitigations}
        metrics={metrics}
        forecast={forecast}
        lang={lang}
        onLoadSimulation={applySavedSimulation}
      />
      <CvUploadModal
        open={cvOpen}
        onClose={() => setCvOpen(false)}
        lang={lang}
        onApplyPreset={(customPreset, northOffset) => {
          setActivePreset(customPreset);
          setCompassDeg(northOffset);
        }}
      />
    </div>
  );
}
