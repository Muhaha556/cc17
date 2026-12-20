"use client";

import { Database, Globe, Moon, Share2, Sun, UploadCloud, ZoomIn, ZoomOut } from "lucide-react";
import type { Language } from "@/lib/types";
import { UI_COPY } from "@/lib/i18n";

interface HeaderBarProps {
  lang: Language;
  onToggleLang: () => void;
  onOpenSources: () => void;
  onOpenCvUpload: () => void;
  onOpenSaveShare: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  zoomPct: number;
  onChangeZoom: (next: number) => void;
}

export function SunMascotIcon({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="32" cy="32" r="29" fill="#FFFFFF" stroke="#1E0B4B" strokeWidth="3.5" />
      <path
        d="M32 6 L37 15 L47 10 L46 21 L57 22 L49 30 L56 39 L46 42 L47 52 L37 48 L32 57 L27 48 L17 52 L18 42 L8 39 L15 30 L7 22 L18 21 L17 10 L27 15 Z"
        fill="#FFD76A"
        stroke="#1E0B4B"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="14" fill="#FFB547" stroke="#1E0B4B" strokeWidth="2.8" />
      <rect x="20" y="25" width="11" height="7" rx="2.5" fill="#1E0B4B" />
      <rect x="33" y="25" width="11" height="7" rx="2.5" fill="#1E0B4B" />
      <path d="M31 27.5 H33" stroke="#1E0B4B" strokeWidth="2.5" />
      <path d="M22.5 27.5 L25.5 27.5" stroke="#86D4FF" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M35.5 27.5 L38.5 27.5" stroke="#86D4FF" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M27 36.5 Q32 41 37 36.5" stroke="#1E0B4B" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M46 40 L42 47 H46 L44 53 L51 45 H47 Z"
        fill="#86D4FF"
        stroke="#1E0B4B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ZOOM_LEVELS = [90, 100, 112, 125];

export function HeaderBar({
  lang,
  onToggleLang,
  onOpenSources,
  onOpenCvUpload,
  onOpenSaveShare,
  theme,
  onToggleTheme,
  zoomPct,
  onChangeZoom,
}: HeaderBarProps) {
  const t = UI_COPY[lang];
  const currentIdx = ZOOM_LEVELS.indexOf(zoomPct);
  const canZoomOut = currentIdx > 0;
  const canZoomIn = currentIdx < ZOOM_LEVELS.length - 1;

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-cc-900/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[76px] max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="-rotate-2 transition-transform duration-200 hover:rotate-3">
            <SunMascotIcon size={48} />
          </div>
          <div className="leading-none">
            <div className="flex flex-wrap items-center gap-2">
              <span className="title-comic text-xl tracking-tight sm:text-2xl">
                SunTrap AI
              </span>
              <span className="hidden -rotate-2 rounded-full border-2 border-ink bg-pop-pink px-2.5 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-ink shadow-neo-sm lg:inline-block">
                Click Camp 17
              </span>
            </div>
            <p className="mt-1 hidden text-xs font-medium text-cc-lilac sm:block">
              {t.tagline}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Page Zoom Control (A- / 100% / A+) */}
          <div
            className="inline-flex items-center rounded-full border-[3px] border-ink bg-white p-0.5 shadow-neo-sm"
            role="group"
            aria-label="Page zoom"
          >
            <button
              type="button"
              disabled={!canZoomOut}
              onClick={() => onChangeZoom(ZOOM_LEVELS[Math.max(0, currentIdx - 1)])}
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition hover:bg-cc-lilac disabled:opacity-35"
              aria-label="Zoom out text"
              title="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeZoom(100)}
              className="min-w-[46px] px-1 font-mono text-xs font-extrabold text-ink"
              title="Reset zoom to 100%"
            >
              {zoomPct}%
            </button>
            <button
              type="button"
              disabled={!canZoomIn}
              onClick={() => onChangeZoom(ZOOM_LEVELS[Math.min(ZOOM_LEVELS.length - 1, currentIdx + 1)])}
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition hover:bg-cc-lilac disabled:opacity-35"
              aria-label="Zoom in text"
              title="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className={`neo-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs ${
              theme === "dark" ? "neo-btn-gold" : "neo-btn-night"
            }`}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-ink" />
            ) : (
              <Moon className="h-4 w-4 text-gold" />
            )}
            <span className="hidden xl:inline">{theme === "dark" ? "Light" : "Dark"}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSaveShare}
            className="neo-btn neo-btn-mint inline-flex items-center gap-1.5 px-3 py-2 text-xs"
          >
            <Share2 className="h-4 w-4" />
            <span className="hidden md:inline">{lang === "th" ? "บันทึก & แชร์" : "Save & Share"}</span>
            <span className="md:hidden">Save</span>
          </button>

          <button
            type="button"
            onClick={onOpenCvUpload}
            className="neo-btn neo-btn-white inline-flex items-center gap-1.5 px-3 py-2 text-xs"
          >
            <UploadCloud className="h-4 w-4 text-cc-600" />
            <span className="hidden md:inline">{t.uploadFloorPlan}</span>
            <span className="md:hidden">CV</span>
          </button>

          <button
            type="button"
            onClick={onOpenSources}
            className="neo-btn neo-btn-lilac inline-flex items-center gap-1.5 px-3 py-2 text-xs"
          >
            <Database className="h-4 w-4 text-ink" />
            <span className="hidden sm:inline">{t.egatSources}</span>
            <span className="sm:hidden">EGAT</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="neo-btn neo-btn-gold inline-flex items-center gap-1.5 px-3 py-2 text-xs"
            aria-label="Toggle language EN/TH"
          >
            <Globe className="h-4 w-4 text-ink" />
            <span>{lang === "en" ? "EN / ไทย" : "ไทย / EN"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
