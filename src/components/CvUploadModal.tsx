"use client";

import { useState } from "react";
import { CheckCircle2, ScanLine, UploadCloud, X } from "lucide-react";
import { analyzeFloorPlanImage } from "@/lib/floorPlanCV";
import type { CvDetectionResult, FloorPlanPreset, WallSide } from "@/lib/types";

interface CvUploadModalProps {
  open: boolean;
  onClose: () => void;
  onApplyPreset: (preset: FloorPlanPreset, northOffsetDeg: number) => void;
}

export function CvUploadModal({
  open,
  onClose,
  onApplyPreset,
}: CvUploadModalProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CvDetectionResult | null>(null);
  const [selectedWalls, setSelectedWalls] = useState<WallSide[]>(["W"]);
  const [northOffset, setNorthOffset] = useState(0);
  const [areaSqm, setAreaSqm] = useState(36);

  if (!open) return null;

  const handleFile = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload a PNG or JPG floor plan image.");
      return;
    }
    setError(null);
    setAnalyzing(true);
    try {
      const detected = await analyzeFloorPlanImage(file);
      setResult(detected);
      setSelectedWalls(detected.detectedWindows.map((w) => w.wall));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to analyze image.");
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleWall = (wall: WallSide) => {
    setSelectedWalls((prev) =>
      prev.includes(wall)
        ? prev.length > 1
          ? prev.filter((w) => w !== wall)
          : prev
        : [...prev, wall]
    );
  };

  const handleApply = () => {
    if (!result) return;
    const windows = selectedWalls.map((wall) => {
      const found = result.detectedWindows.find((w) => w.wall === wall);
      return (
        found ?? {
          id: `cv-manual-${wall}`,
          wall,
          startRatio: 0.2,
          endRatio: 0.8,
          label: `${wall} Window Zone`,
          shgcBase: 0.74,
        }
      );
    });

    const aspect =
      result.bounds.h > 0
        ? Math.max(1.0, Math.min(1.85, result.bounds.w / result.bounds.h))
        : 1.4;

    const customPreset: FloorPlanPreset = {
      id: `cv-${Date.now()}`,
      nameEn: "Custom CV Floor Plan",
      nameTh: "ผังห้องจากการวิเคราะห์ CV",
      tagEn: `CV Upload · ${areaSqm} m²`,
      tagTh: `อัปโหลด CV · ${areaSqm} ตร.ม.`,
      areaSqm,
      ceilingHeightM: 2.8,
      acCount: areaSqm >= 48 ? 2 : 1,
      acBtu: areaSqm >= 48 ? 18000 : 12000,
      defaultCompassDeg: northOffset,
      defaultProvinceId: "bangkok",
      roomAspect: aspect,
      windows,
      furniture: [
        { id: "cv-ac", label: "AC Unit", x: 0.86, y: 0.35, w: 0.1, h: 0.26, kind: "ac" },
      ],
      isCustomCv: true,
      customImageUrl: result.previewDataUrl,
    };

    onApplyPreset(customPreset, northOffset);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm">
      <div className="neo-card-lg w-full max-w-xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b-[3px] border-ink bg-heat-cool px-6 py-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-black text-ink">
              <ScanLine className="h-5 w-5" />
              Floor Plan Computer Vision
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-ink/80">
              100% browser-side HTML5 Canvas Sobel edge & window detection — zero uploads leave your device!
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

        <div className="bg-cc-paper p-6">
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files?.[0] ?? null);
            }}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-[3px] border-dashed border-ink bg-white px-4 py-8 text-center transition hover:bg-heat-warn-soft"
          >
            <UploadCloud className="h-9 w-9 text-cc-600" />
            <span className="mt-2 text-sm font-extrabold text-ink">
              {analyzing
                ? "Scanning walls & bright openings..."
                : "Drop a PNG / JPG floor plan or click to browse"}
            </span>
            <span className="mt-1 text-xs font-medium text-cc-800">
              Works with condo layouts, sketches, or screenshots
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
          </label>

          {error && (
            <p className="mt-3 rounded-xl border-[2.5px] border-ink bg-heat-peak px-3 py-2 text-xs font-bold text-white shadow-neo-sm">
              {error}
            </p>
          )}

          {result && (
            <div className="mt-4 space-y-4 rounded-2xl border-[3px] border-ink bg-white p-4 shadow-neo-sm">
              <div className="flex items-start gap-3">
                <img
                  src={result.previewDataUrl}
                  alt="Detected floor plan preview"
                  className="h-24 w-24 rounded-xl border-[2.5px] border-ink object-cover"
                />
                <div className="flex-1 text-xs">
                  <div className="flex items-center gap-1.5 font-extrabold text-[#167a53]">
                    <CheckCircle2 className="h-4 w-4" />
                    Segmentation complete!
                  </div>
                  <p className="mt-1 font-medium text-ink">{result.summary}</p>
                  <div className="mt-2 grid grid-cols-4 gap-1 font-mono text-[10px] font-bold">
                    {(["N", "E", "S", "W"] as WallSide[]).map((side) => (
                      <div key={side} className="rounded-md border-2 border-ink bg-cc-soft px-1.5 py-1 text-center">
                        {side}: {Math.round(result.detectedWalls[side] * 100)}%
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="text-xs font-extrabold text-ink">Confirm Window Walls</span>
                  <div className="mt-1.5 flex gap-1.5">
                    {(["N", "E", "S", "W"] as WallSide[]).map((side) => {
                      const active = selectedWalls.includes(side);
                      return (
                        <button
                          key={side}
                          type="button"
                          onClick={() => toggleWall(side)}
                          className={`flex-1 rounded-xl border-[2.5px] border-ink py-1.5 font-display text-xs font-black transition ${
                            active
                              ? "bg-gold text-ink shadow-neo-sm"
                              : "bg-cc-soft text-cc-800"
                          }`}
                        >
                          {side}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block text-xs">
                  <span className="font-extrabold text-ink">
                    Area (m²) & North ({northOffset}°)
                  </span>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="number"
                      min={10}
                      max={200}
                      value={areaSqm}
                      onChange={(e) => setAreaSqm(Math.max(10, Number(e.target.value) || 32))}
                      className="w-20 rounded-xl border-[2.5px] border-ink bg-cc-soft px-2 py-1.5 font-mono text-xs font-bold text-ink"
                    />
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={northOffset}
                      onChange={(e) => setNorthOffset(Number(e.target.value))}
                      className="cool-slider flex-1"
                    />
                  </div>
                </label>
              </div>

              <button
                type="button"
                onClick={handleApply}
                className="neo-btn neo-btn-gold w-full py-2.5 text-sm"
              >
                Load into Heat-Trap Studio!
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
