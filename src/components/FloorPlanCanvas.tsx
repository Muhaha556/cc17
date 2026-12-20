"use client";

import { useMemo, useRef, useState } from "react";
import {
  Compass,
  Flame,
  Move,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Snowflake,
  Sun,
  Trash2,
} from "lucide-react";
import type {
  FloorPlanPreset,
  Language,
  MitigationState,
  RoomFurniture,
  SimulationMetrics,
  WallSide,
} from "@/lib/types";
import { UI_COPY } from "@/lib/i18n";

interface FloorPlanCanvasProps {
  preset: FloorPlanPreset;
  compassDeg: number;
  onChangeCompass: (deg: number) => void;
  activeHour: number;
  onChangeHour: (h: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  mitigations: MitigationState;
  metrics: SimulationMetrics;
  lang: Language;
  onMoveFurniture: (id: string, x: number, y: number) => void;
  onAddFurniture: (kind: RoomFurniture["kind"]) => void;
  onDeleteFurniture: (id: string) => void;
  onResetFurniture: () => void;
}

const COMPASS_POINTS = [
  { label: "N", deg: 0 },
  { label: "E", deg: 90 },
  { label: "S", deg: 180 },
  { label: "W", deg: 270 },
];

const ADD_ITEMS: Array<{ kind: RoomFurniture["kind"]; en: string; th: string }> = [
  { kind: "ac", en: "AC", th: "แอร์" },
  { kind: "bed", en: "Bed", th: "เตียง" },
  { kind: "sofa", en: "Sofa", th: "โซฟา" },
  { kind: "desk", en: "Desk", th: "โต๊ะทำงาน" },
  { kind: "table", en: "Table", th: "โต๊ะ" },
  { kind: "wardrobe", en: "Wardrobe", th: "ตู้เสื้อผ้า" },
];

function getToonHeatColor(norm: number): string {
  if (norm < 0.25) return "#86d4ff";
  if (norm < 0.45) return "#2fbf86";
  if (norm < 0.65) return "#ffd76a";
  if (norm < 0.8) return "#ff9d4d";
  return "#ff4f7b";
}

export function FloorPlanCanvas({
  preset,
  compassDeg,
  onChangeCompass,
  activeHour,
  onChangeHour,
  isPlaying,
  onTogglePlay,
  mitigations,
  metrics,
  lang,
  onMoveFurniture,
  onAddFurniture,
  onDeleteFurniture,
  onResetFurniture,
}: FloorPlanCanvasProps) {
  const t = UI_COPY[lang];
  const isPeakNow = activeHour >= 13 && activeHour <= 16;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    offsetX: number;
    offsetY: number;
    w: number;
    h: number;
  } | null>(null);

  const VB_W = 680;
  const VB_H = 440;
  const CX = VB_W / 2;
  const CY = VB_H / 2;

  const roomW = preset.roomAspect >= 1.45 ? 340 : 284;
  const roomH = Math.round(roomW / preset.roomAspect);
  const rx = (VB_W - roomW) / 2;
  const ry = (VB_H - roomH) / 2;

  // Convert client pointer position to UNROTATED room-local normalized (0..1) coords
  const clientToRoomNorm = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    // SVG viewBox coords
    const vx = ((clientX - rect.left) / rect.width) * VB_W;
    const vy = ((clientY - rect.top) / rect.height) * VB_H;

    // Undo building compass rotation around (CX, CY)
    const rad = (-compassDeg * Math.PI) / 180;
    const dx = vx - CX;
    const dy = vy - CY;
    const ux = CX + dx * Math.cos(rad) - dy * Math.sin(rad);
    const uy = CY + dx * Math.sin(rad) + dy * Math.cos(rad);

    return {
      nx: (ux - rx) / roomW,
      ny: (uy - ry) / roomH,
    };
  };

  const handlePointerDownItem = (
    e: React.PointerEvent<SVGGElement>,
    item: RoomFurniture
  ) => {
    e.stopPropagation();
    const pos = clientToRoomNorm(e.clientX, e.clientY);
    if (!pos) return;
    setSelectedId(item.id);
    setDragState({
      id: item.id,
      offsetX: pos.nx - item.x,
      offsetY: pos.ny - item.y,
      w: item.w,
      h: item.h,
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMoveSvg = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState) return;
    const pos = clientToRoomNorm(e.clientX, e.clientY);
    if (!pos) return;
    const clampedX = Math.max(0.01, Math.min(0.99 - dragState.w, pos.nx - dragState.offsetX));
    const clampedY = Math.max(0.01, Math.min(0.99 - dragState.h, pos.ny - dragState.offsetY));
    onMoveFurniture(dragState.id, clampedX, clampedY);
  };

  const handlePointerUpSvg = () => {
    if (dragState) setDragState(null);
  };

  const hourLabel = `${String(Math.floor(activeHour)).padStart(2, "0")}:${String(
    Math.round((activeHour % 1) * 60)
  ).padStart(2, "0")}`;

  const sunRad = ((metrics.sunAzimuthDeg - 90) * Math.PI) / 180;
  const sunX = Math.max(38, Math.min(VB_W - 38, CX + Math.cos(sunRad) * 288));
  const sunY = Math.max(42, Math.min(VB_H - 42, CY + Math.sin(sunRad) * 168));
  const sunVisible = metrics.sunElevationDeg > 0;

  const mitigationFactor =
    (mitigations.uvFilm ? 0.46 : 1) *
    (mitigations.blackoutCurtains ? 0.56 : 1) *
    (mitigations.smartPreCooling && isPeakNow ? 0.7 : 1);

  const windowCoords = useMemo(() => {
    return preset.windows.map((win) => {
      const analysis = metrics.windowAnalyses.find((w) => w.windowId === win.id);
      let x1 = 0,
        y1 = 0,
        x2 = 0,
        y2 = 0,
        cx = 0,
        cy = 0,
        outX = 0,
        outY = 0;

      if (win.wall === "N") {
        x1 = rx + win.startRatio * roomW;
        x2 = rx + win.endRatio * roomW;
        y1 = y2 = ry;
        cx = (x1 + x2) / 2;
        cy = ry;
        outY = -1;
      } else if (win.wall === "S") {
        x1 = rx + win.startRatio * roomW;
        x2 = rx + win.endRatio * roomW;
        y1 = y2 = ry + roomH;
        cx = (x1 + x2) / 2;
        cy = ry + roomH;
        outY = 1;
      } else if (win.wall === "W") {
        y1 = ry + win.startRatio * roomH;
        y2 = ry + win.endRatio * roomH;
        x1 = x2 = rx;
        cx = rx;
        cy = (y1 + y2) / 2;
        outX = -1;
      } else {
        y1 = ry + win.startRatio * roomH;
        y2 = ry + win.endRatio * roomH;
        x1 = x2 = rx + roomW;
        cx = rx + roomW;
        cy = (y1 + y2) / 2;
        outX = 1;
      }

      const rawIntensity = analysis?.intensity ?? 0;
      const effectiveHeat = Math.min(1, rawIntensity * mitigationFactor * 1.45);
      const toonColor = getToonHeatColor(effectiveHeat);

      return {
        win,
        analysis,
        x1,
        y1,
        x2,
        y2,
        cx,
        cy,
        outX,
        outY,
        rawIntensity,
        effectiveHeat,
        toonColor,
      };
    });
  }, [preset.windows, metrics.windowAnalyses, rx, ry, roomW, roomH, mitigationFactor]);

  const rayTargets = (wall: WallSide, winX: number, winY: number) => {
    const rad = (compassDeg * Math.PI) / 180;
    const dx = winX - CX;
    const dy = winY - CY;
    return {
      wx: CX + dx * Math.cos(rad) - dy * Math.sin(rad),
      wy: CY + dx * Math.sin(rad) + dy * Math.cos(rad),
      wall,
    };
  };

  const selectedItem = preset.furniture.find((f) => f.id === selectedId) ?? null;

  return (
    <div className="neo-card-lg flex flex-col overflow-hidden">
      {/* Header Ribbon */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 border-b-[3px] border-ink px-4 py-3 sm:px-5 ${
          isPeakNow && mitigationFactor > 0.65 ? "bg-heat-peak text-white" : "bg-gold text-ink"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-white px-3 py-1 font-mono text-xs font-extrabold text-ink shadow-neo-sm sm:text-sm">
            <Sun className="h-4 w-4 text-pop-orange" />
            {hourLabel} · {metrics.activeAmbientTempC}°C
          </span>
          {isPeakNow && (
            <span className="inline-flex -rotate-1 items-center gap-1 rounded-full border-[2.5px] border-ink bg-ink px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wide text-gold shadow-neo-sm">
              <Flame className="h-3.5 w-3.5 text-heat-peak" />
              {lang === "th" ? "แดดบ่ายเข้าเต็มๆ!" : "PEAK 13–16H!"}
            </span>
          )}
          <span className="hidden rounded-full border-2 border-ink bg-cc-soft px-3 py-1 font-mono text-xs font-bold text-ink sm:inline">
            {preset.areaSqm} m² · {preset.furniture.filter((f) => f.kind === "ac").length || preset.acCount}× {preset.acBtu.toLocaleString()} BTU
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-white px-3 py-1 font-mono font-bold text-ink shadow-neo-sm">
            <Flame className="h-3.5 w-3.5 text-heat-peak" />
            {t.indoorBefore}: <strong className="text-heat-peak">{metrics.indoorTempBeforeC}°C</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-heat-safe-soft px-3 py-1 font-mono font-bold text-ink shadow-neo-sm">
            <Snowflake className="h-3.5 w-3.5 text-heat-safe" />
            {t.indoorAfter}: <strong className="text-[#167a53]">{metrics.indoorTempAfterC}°C</strong>
          </span>
        </div>
      </div>

      {/* Interactive Edit Toolbar (Drag AC / Add Furniture / Delete / Reset) */}
      <div className="neo-subsurface flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-ink px-4 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="neo-text-ink inline-flex items-center gap-1 font-extrabold">
            <Move className="h-3.5 w-3.5 text-cc-600" />
            {lang === "th" ? "ลากย้าย/เพิ่มของ:" : "Drag or Add:"}
          </span>
          {ADD_ITEMS.map((item) => (
            <button
              key={item.kind}
              type="button"
              onClick={() => onAddFurniture(item.kind)}
              className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[11px] font-bold text-ink transition hover:bg-gold"
            >
              <Plus className="h-3 w-3" />
              {lang === "th" ? item.th : item.en}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {selectedItem && (
            <button
              type="button"
              onClick={() => {
                onDeleteFurniture(selectedItem.id);
                setSelectedId(null);
              }}
              className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-heat-peak px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-neo-sm"
            >
              <Trash2 className="h-3 w-3" />
              {lang === "th" ? `ลบ ${selectedItem.label}` : `Delete ${selectedItem.label}`}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onResetFurniture();
              setSelectedId(null);
            }}
            className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[11px] font-bold text-ink hover:bg-cc-lilac"
            title="Reset room layout"
          >
            <RotateCcw className="h-3 w-3" />
            {lang === "th" ? "รีเซ็ตผัง" : "Reset"}
          </button>
        </div>
      </div>

      {/* Main SVG Toon Floor Plan Studio */}
      <div className="toon-grid relative aspect-[17/11] w-full select-none overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-2.5 flex justify-center">
          <span className="rounded-md border-2 border-ink bg-white px-2.5 py-0.5 font-display text-[11px] font-black tracking-widest text-ink shadow-neo-sm">
            N · 0°
          </span>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center">
          <span className="rounded-md border-2 border-ink bg-white px-2.5 py-0.5 font-display text-[11px] font-black tracking-widest text-ink shadow-neo-sm">
            S · 180°
          </span>
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
          <span className="rounded-md border-2 border-ink bg-white px-2 py-1 font-display text-[11px] font-black text-ink shadow-neo-sm">
            W
          </span>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          <span className="rounded-md border-2 border-ink bg-white px-2 py-1 font-display text-[11px] font-black text-ink shadow-neo-sm">
            E
          </span>
        </div>

        {/* Live AC Placement Feedback Pill */}
        <div className="pointer-events-none absolute right-3 top-2.5 z-10">
          <span
            className={`inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-1 font-mono text-[10px] font-extrabold shadow-neo-sm ${
              metrics.acPlacementStatus === "optimal"
                ? "bg-heat-safe text-white"
                : metrics.acPlacementStatus === "hot_wall"
                ? "bg-heat-peak text-white"
                : "bg-white text-ink"
            }`}
          >
            {metrics.acPlacementNote}
          </span>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="h-full w-full touch-none"
          role="img"
          aria-label="Interactive draggable 2D floor plan heat-trap visualization"
          onPointerMove={handlePointerMoveSvg}
          onPointerUp={handlePointerUpSvg}
          onPointerCancel={handlePointerUpSvg}
          onClick={() => setSelectedId(null)}
        >
          <defs>
            <clipPath id="toonRoomClip">
              <rect x={rx} y={ry} width={roomW} height={roomH} rx="14" />
            </clipPath>
            {windowCoords.map((wc) => (
              <radialGradient
                key={`grad-${wc.win.id}`}
                id={`toon-heat-${wc.win.id}`}
                cx={wc.cx}
                cy={wc.cy}
                r={Math.max(roomW, roomH) * 0.72}
                gradientUnits="userSpaceOnUse"
              >
                <stop
                  offset="0%"
                  stopColor={wc.toonColor}
                  stopOpacity={Math.max(0.28, Math.min(0.92, wc.effectiveHeat * 0.92 + 0.14))}
                />
                <stop
                  offset="55%"
                  stopColor={wc.toonColor}
                  stopOpacity={Math.max(0.14, wc.effectiveHeat * 0.48)}
                />
                <stop offset="100%" stopColor="#86d4ff" stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>

          <ellipse
            cx={CX}
            cy={CY}
            rx="222"
            ry="152"
            fill="none"
            stroke="currentColor"
            className="text-ink/25 dark:text-cc-lilac/25"
            strokeWidth="2"
            strokeDasharray="6 8"
          />

          {/* Bold Cartoon Sun Rays */}
          {sunVisible &&
            windowCoords.map((wc) => {
              if (wc.rawIntensity < 0.2) return null;
              const target = rayTargets(wc.win.wall, wc.cx, wc.cy);
              return (
                <g key={`ray-${wc.win.id}`}>
                  <line
                    x1={sunX}
                    y1={sunY}
                    x2={target.wx}
                    y2={target.wy}
                    stroke="#1e0b4b"
                    strokeWidth={mitigations.blackoutCurtains ? 6 : 9}
                    strokeLinecap="round"
                    opacity="0.22"
                  />
                  <line
                    x1={sunX}
                    y1={sunY}
                    x2={target.wx}
                    y2={target.wy}
                    stroke={wc.toonColor}
                    strokeWidth={mitigations.blackoutCurtains ? 3 : 5}
                    strokeDasharray={mitigations.uvFilm ? "8 8" : "none"}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

          {/* Rotating Building Group */}
          <g
            transform={`rotate(${compassDeg} ${CX} ${CY})`}
            style={{
              transition: dragState ? "none" : "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            <rect x={rx + 8} y={ry + 8} width={roomW} height={roomH} rx="14" fill="#1e0b4b" />
            <rect
              x={rx}
              y={ry}
              width={roomW}
              height={roomH}
              rx="14"
              fill="#eef8ff"
              stroke="#1e0b4b"
              strokeWidth="5"
            />

            {preset.isCustomCv && preset.customImageUrl && (
              <image
                href={preset.customImageUrl}
                x={rx}
                y={ry}
                width={roomW}
                height={roomH}
                opacity="0.55"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#toonRoomClip)"
              />
            )}

            <g clipPath="url(#toonRoomClip)">
              {windowCoords.map((wc) => (
                <rect
                  key={`hm-${wc.win.id}`}
                  x={rx}
                  y={ry}
                  width={roomW}
                  height={roomH}
                  fill={`url(#toon-heat-${wc.win.id})`}
                />
              ))}
              <path
                d={`M${rx} ${ry + roomH * 0.33} H${rx + roomW} M${rx} ${ry + roomH * 0.66} H${rx + roomW}`}
                stroke="#1e0b4b"
                strokeOpacity="0.06"
                strokeWidth="1.5"
              />
            </g>

            <rect
              x={rx}
              y={ry}
              width={roomW}
              height={roomH}
              rx="14"
              fill="none"
              stroke="#1e0b4b"
              strokeWidth="5"
            />

            {/* DRAGGABLE Toon Furniture & AC Stickers */}
            {preset.furniture.map((f) => {
              const fx = rx + f.x * roomW;
              const fy = ry + f.y * roomH;
              const fw = f.w * roomW;
              const fh = f.h * roomH;
              const fcx = fx + fw / 2;
              const fcy = fy + fh / 2;
              const isAc = f.kind === "ac";
              const isWardrobe = f.kind === "wardrobe";
              const isVertical = fh > fw * 1.25;
              const isSelected = selectedId === f.id;
              const shortLabel =
                isAc && f.label.length > 7 ? f.label.replace(" BTU", "") : f.label;
              const fontSize = isAc ? (isVertical ? "9" : "9.5") : fw < 75 ? "9.5" : "10.5";

              return (
                <g
                  key={f.id}
                  onPointerDown={(e) => handlePointerDownItem(e, f)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(f.id);
                  }}
                  style={{ cursor: dragState?.id === f.id ? "grabbing" : "grab" }}
                >
                  <rect x={fx + 3} y={fy + 3} width={fw} height={fh} rx="7" fill="#1e0b4b" />
                  <rect
                    x={fx}
                    y={fy}
                    width={fw}
                    height={fh}
                    rx="7"
                    fill={
                      isAc
                        ? mitigations.label5Inverter
                          ? "#2fbf86"
                          : "#86d4ff"
                        : isWardrobe
                        ? "#e4cdf8"
                        : "#ffffff"
                    }
                    stroke={isSelected ? "#ff4f7b" : "#1e0b4b"}
                    strokeWidth={isSelected ? "3.5" : "2.6"}
                  />
                  <text
                    x={fcx}
                    y={fcy + 3.5}
                    textAnchor="middle"
                    transform={isVertical ? `rotate(-90 ${fcx} ${fcy})` : undefined}
                    fill={isAc && mitigations.label5Inverter ? "#ffffff" : "#1e0b4b"}
                    fontSize={fontSize}
                    fontWeight="800"
                    className="pointer-events-none"
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}

            {/* Windows & OUTSIDE kW Heat Badges */}
            {windowCoords.map((wc) => {
              const badgeX = wc.cx + wc.outX * 42;
              const badgeY = wc.cy + wc.outY * 26;
              return (
                <g key={wc.win.id}>
                  <line
                    x1={wc.x1}
                    y1={wc.y1}
                    x2={wc.x2}
                    y2={wc.y2}
                    stroke="#1e0b4b"
                    strokeWidth="15"
                    strokeLinecap="round"
                  />
                  <line
                    x1={wc.x1}
                    y1={wc.y1}
                    x2={wc.x2}
                    y2={wc.y2}
                    stroke={wc.toonColor}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  {(mitigations.uvFilm || mitigations.blackoutCurtains) && (
                    <line
                      x1={wc.x1}
                      y1={wc.y1}
                      x2={wc.x2}
                      y2={wc.y2}
                      stroke={mitigations.blackoutCurtains ? "#1e0b4b" : "#ffffff"}
                      strokeWidth="3"
                      strokeDasharray="6 6"
                    />
                  )}
                  <g transform={`translate(${badgeX}, ${badgeY})`}>
                    <rect x="-31" y="-10" width="66" height="26" rx="13" fill="#1e0b4b" />
                    <rect
                      x="-33"
                      y="-13"
                      width="66"
                      height="26"
                      rx="13"
                      fill={wc.toonColor}
                      stroke="#1e0b4b"
                      strokeWidth="2.6"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill={wc.effectiveHeat >= 0.8 ? "#ffffff" : "#1e0b4b"}
                      fontSize="10.5"
                      fontWeight="800"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {wc.analysis?.solarGainKw.toFixed(2) ?? "0.00"}kW
                    </text>
                  </g>
                </g>
              );
            })}

            <polygon
              points={`${rx + roomW / 2},${ry - 26} ${rx + roomW / 2 - 9},${ry - 10} ${rx + roomW / 2 + 9},${ry - 10}`}
              fill="#ff8ae2"
              stroke="#1e0b4b"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </g>

          {/* Cartoon Die-Cut Sun Disc */}
          {sunVisible && (
            <g transform={`translate(${sunX}, ${sunY})`} style={{ transition: "all 0.25s ease-out" }}>
              <circle cx="3" cy="3" r="24" fill="#1e0b4b" />
              <circle r="24" fill="#ffffff" stroke="#1e0b4b" strokeWidth="3" />
              <circle r="16.5" fill="#ffd76a" stroke="#1e0b4b" strokeWidth="2.8" />
              <circle cx="-4.5" cy="-2" r="2.2" fill="#1e0b4b" />
              <circle cx="4.5" cy="-2" r="2.2" fill="#1e0b4b" />
              <path d="M-5.5 4.5 Q0 9 5.5 4.5" stroke="#1e0b4b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </g>
          )}
        </svg>

        <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-neo-sm">
          <span className="h-3 w-16 rounded-full border-2 border-ink bg-gradient-to-r from-heat-cool via-heat-warn to-heat-peak" />
          <span className="font-mono">
            {metrics.totalSolarGainBeforeKw.toFixed(2)} →{" "}
            <strong className="text-[#167a53]">
              {metrics.totalSolarGainAfterKw.toFixed(2)} kW
            </strong>
          </span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="neo-subsurface grid gap-4 border-t-[3px] border-ink p-4 sm:grid-cols-12 sm:items-center sm:px-5">
        <div className="sm:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="neo-text-ink font-bold">{t.sunTime}</span>
            <span className="rounded-md border-2 border-ink bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-ink shadow-neo-sm">
              {hourLabel} · {metrics.sunElevationDeg}° · {metrics.sunAzimuthDeg}°
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={onTogglePlay}
              className="neo-btn neo-btn-gold inline-flex h-11 shrink-0 items-center gap-1.5 px-4 text-sm"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-ink" />}
              <span>{isPlaying ? t.pause : t.play}</span>
            </button>
            <input
              type="range"
              min={6}
              max={18}
              step={0.25}
              value={activeHour}
              onChange={(e) => onChangeHour(Number(e.target.value))}
              className="solar-slider w-full"
              aria-label="Time of day solar slider"
            />
          </div>
          <div className="mt-1.5 flex justify-between pl-28 font-mono text-xs font-bold neo-text-muted">
            <span>06:00</span>
            <span>09:00</span>
            <span>12:00</span>
            <span className="text-heat-peak">15:00 PEAK</span>
            <span>18:00</span>
          </div>
        </div>

        <div className="border-t-2 border-dashed border-ink/30 pt-3 sm:col-span-5 sm:border-l-[3px] sm:border-t-0 sm:pl-4 sm:pt-0 sm:border-solid sm:border-ink">
          <div className="flex items-center justify-between text-sm">
            <span className="neo-text-ink inline-flex items-center gap-1.5 font-bold">
              <Compass className="h-4 w-4 text-pop-orange" />
              {t.compass}
            </span>
            <span className="rounded-md border-2 border-ink bg-gold px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink shadow-neo-sm">
              {Math.round(compassDeg)}°
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={compassDeg}
              onChange={(e) => onChangeCompass(Number(e.target.value))}
              className="cool-slider w-full"
              aria-label="Building compass angle"
            />
            <div className="flex shrink-0 gap-1">
              {COMPASS_POINTS.map((cp) => {
                const active = Math.abs(compassDeg - cp.deg) < 15;
                return (
                  <button
                    key={cp.label}
                    type="button"
                    onClick={() => onChangeCompass(cp.deg)}
                    className={`h-9 w-9 rounded-lg border-2 border-ink font-display text-xs font-black transition ${
                      active
                        ? "bg-pop-orange text-white shadow-neo-sm"
                        : "bg-white text-ink hover:bg-gold"
                    }`}
                  >
                    {cp.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
