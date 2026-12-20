"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Database,
  History,
  MessageSquareHeart,
  Share2,
  Star,
  X,
} from "lucide-react";
import {
  fetchRecentSimulations,
  saveRoomSimulation,
  submitJudgeFeedback,
  type SavedSimulationRecord,
} from "@/lib/supabaseApi";
import type {
  FloorPlanPreset,
  Language,
  MitigationState,
  SimulationMetrics,
  WeatherForecast,
} from "@/lib/types";

interface SaveShareModalProps {
  open: boolean;
  onClose: () => void;
  preset: FloorPlanPreset;
  provinceId: string;
  compassDeg: number;
  activeHour: number;
  mitigations: MitigationState;
  metrics: SimulationMetrics;
  forecast: WeatherForecast;
  lang: Language;
  onLoadSimulation: (record: SavedSimulationRecord) => void;
}

type TabKey = "save" | "history" | "feedback";

export function SaveShareModal({
  open,
  onClose,
  preset,
  provinceId,
  compassDeg,
  activeHour,
  mitigations,
  metrics,
  forecast,
  lang,
  onLoadSimulation,
}: SaveShareModalProps) {
  const [tab, setTab] = useState<TabKey>("save");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<SavedSimulationRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const [history, setHistory] = useState<SavedSimulationRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [rating, setRating] = useState<number>(5);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [sendingFeedback, setSendingFeedback] = useState(false);
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || tab !== "history") return;
    setLoadingHistory(true);
    setHistoryError(null);
    fetchRecentSimulations(12)
      .then((res) => {
        if (res.error) setHistoryError(res.error);
        else setHistory(res.data);
      })
      .finally(() => setLoadingHistory(false));
  }, [open, tab]);

  if (!open) return null;

  const shareUrl = savedRecord
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/?sim=${savedRecord.share_code}`
    : "";

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setCopied(false);
    const { data, error } = await saveRoomSimulation({
      preset,
      provinceId,
      compassDeg,
      activeHour,
      mitigations,
      metrics,
      forecast,
    });
    setSaving(false);
    if (error) {
      setSaveError(error);
    } else if (data) {
      setSavedRecord(data);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingFeedback(true);
    setFeedbackError(null);
    setFeedbackDone(false);
    const { ok, error } = await submitJudgeFeedback({
      simulationId: savedRecord?.id ?? null,
      rating,
      message: feedbackMsg,
    });
    setSendingFeedback(false);
    if (!ok) {
      setFeedbackError(error ?? "Unable to save feedback");
    } else {
      setFeedbackDone(true);
      setFeedbackMsg("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm">
      <div className="neo-card-lg w-full max-w-xl overflow-hidden">
        {/* Header Ribbon */}
        <div className="flex items-start justify-between gap-3 border-b-[3px] border-ink bg-heat-safe px-5 py-4 text-white">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-black">
              <Database className="h-5 w-5" />
              {lang === "th" ? "บันทึก & แชร์ผ่าน Supabase" : "Save & Share (Supabase)"}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-emerald-50">
              {lang === "th"
                ? "ฐานข้อมูลจริง cc17 · บันทึกผลวิเคราะห์และสร้างลิงก์แชร์ให้กรรมการได้ทันที"
                : "Live Postgres backend (cc17) · Immutable shareable demo snapshots"}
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

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-2 border-b-[3px] border-ink bg-cc-soft p-2.5">
          {[
            { id: "save" as const, icon: <Share2 className="h-3.5 w-3.5" />, label: lang === "th" ? "บันทึก & แชร์" : "Save & Share" },
            { id: "history" as const, icon: <History className="h-3.5 w-3.5" />, label: lang === "th" ? "รายการที่บันทึก" : "Saved List" },
            { id: "feedback" as const, icon: <MessageSquareHeart className="h-3.5 w-3.5" />, label: lang === "th" ? "ส่งฟีดแบ็ก" : "Feedback" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-ink py-2 text-xs font-extrabold transition ${
                tab === item.id
                  ? "bg-gold text-ink shadow-neo-sm"
                  : "bg-white text-ink hover:bg-cc-lilac"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="neo-surface-paper p-5">
          {/* TAB 1: Save & Share */}
          {tab === "save" && (
            <div className="space-y-4">
              <div className="rounded-2xl border-[3px] border-ink bg-white p-4 text-xs text-ink shadow-neo-sm">
                <div className="font-extrabold text-sm">
                  {lang === "th" ? preset.nameTh : preset.nameEn}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[11px] font-bold">
                  <div className="rounded-lg border-2 border-ink bg-cc-soft px-2.5 py-1.5">
                    Compass: {Math.round(compassDeg)}°
                  </div>
                  <div className="rounded-lg border-2 border-ink bg-cc-soft px-2.5 py-1.5">
                    Time: {String(Math.floor(activeHour)).padStart(2, "0")}:00
                  </div>
                  <div className="rounded-lg border-2 border-ink bg-heat-safe-soft px-2.5 py-1.5 text-[#167a53]">
                    Peak: -{metrics.peakDemandShavedKw.toFixed(2)} kW
                  </div>
                  <div className="rounded-lg border-2 border-ink bg-heat-warn-soft px-2.5 py-1.5">
                    Save: ฿{metrics.thbSavedPerYear.toLocaleString()}/yr
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="neo-btn neo-btn-gold inline-flex w-full items-center justify-center gap-2 py-3 text-sm disabled:opacity-60"
              >
                <Share2 className="h-4 w-4" />
                {saving
                  ? lang === "th" ? "กำลังบันทึกลง Supabase..." : "Saving to Supabase..."
                  : lang === "th" ? "บันทึก & สร้างลิงก์แชร์" : "Save Snapshot & Generate Link"}
              </button>

              {saveError && (
                <div className="rounded-xl border-2 border-ink bg-heat-peak px-3 py-2 text-xs font-bold text-white">
                  {saveError}
                </div>
              )}

              {savedRecord && (
                <div className="rounded-2xl border-[3px] border-ink bg-heat-safe-soft p-4 text-xs text-ink shadow-neo-sm">
                  <div className="flex items-center gap-1.5 font-extrabold text-[#167a53]">
                    <Check className="h-4 w-4" />
                    Saved to Supabase! Share Code:{" "}
                    <span className="rounded border-2 border-ink bg-white px-2 py-0.5 font-mono text-ink">
                      {savedRecord.share_code}
                    </span>
                  </div>
                  <div className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      className="flex-1 rounded-xl border-2 border-ink bg-white px-3 py-2 font-mono text-[11px] font-bold text-ink"
                    />
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="neo-btn neo-btn-white inline-flex items-center gap-1 px-3 py-2 text-xs"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-[#167a53]" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Saved Gallery */}
          {tab === "history" && (
            <div className="space-y-3">
              {loadingHistory ? (
                <p className="py-6 text-center text-xs font-bold text-cc-800">
                  Loading saved snapshots from Supabase...
                </p>
              ) : historyError ? (
                <p className="rounded-xl border-2 border-ink bg-heat-peak px-3 py-2 text-xs font-bold text-white">
                  {historyError}
                </p>
              ) : history.length === 0 ? (
                <p className="rounded-xl border-2 border-dashed border-ink bg-white py-6 text-center text-xs font-bold text-cc-800">
                  No snapshots saved yet. Save your first simulation from the &ldquo;Save &amp; Share&rdquo; tab!
                </p>
              ) : (
                <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                  {history.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-[2.5px] border-ink bg-white p-3 text-xs text-ink shadow-neo-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 font-extrabold">
                          <span className="rounded border border-ink bg-gold px-1.5 py-0.5 font-mono text-[10px]">
                            {rec.share_code}
                          </span>
                          <span className="truncate">{rec.preset_name}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold text-cc-800">
                          <span>{Math.round(rec.compass_deg)}°</span>
                          <span>฿{Number(rec.thb_saved_per_year).toLocaleString()}/yr</span>
                          <span>-{Number(rec.peak_shaved_kw).toFixed(2)}kW</span>
                          <span className="inline-flex items-center gap-0.5 text-cc-600">
                            <Clock className="h-3 w-3" />
                            {new Date(rec.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onLoadSimulation(rec);
                          onClose();
                        }}
                        className="neo-btn neo-btn-lilac px-3 py-1.5 text-[11px]"
                      >
                        Load
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Judge Feedback (Write-only RLS) */}
          {tab === "feedback" && (
            <form onSubmit={handleSendFeedback} className="space-y-4">
              <div>
                <span className="text-xs font-extrabold neo-text-ink">
                  {lang === "th" ? "ให้คะแนนความประทับใจ (1–5 ดาว)" : "Quick Rating (1–5)"}
                </span>
                <div className="mt-2 flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border-[2.5px] border-ink transition ${
                        rating >= star
                          ? "bg-gold text-ink shadow-neo-sm"
                          : "bg-white text-slate-400"
                      }`}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star className={`h-5 w-5 ${rating >= star ? "fill-ink" : ""}`} />
                    </button>
                  ))}
                </div>
              </div>

              <label className="block text-xs">
                <span className="font-extrabold neo-text-ink">
                  {lang === "th" ? "ข้อเสนอแนะถึงทีม SunTrap AI" : "Feedback or Hackathon Note"}
                </span>
                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  value={feedbackMsg}
                  onChange={(e) => setFeedbackMsg(e.target.value)}
                  placeholder={
                    lang === "th"
                      ? "ชอบฟีเจอร์ไหน หรืออยากให้เพิ่มอะไร..."
                      : "Share what stood out or what we should improve..."
                  }
                  className="mt-1.5 w-full rounded-xl border-[2.5px] border-ink bg-white p-3 text-xs font-semibold text-ink shadow-neo-sm"
                />
              </label>

              <button
                type="submit"
                disabled={sendingFeedback}
                className="neo-btn neo-btn-mint w-full py-2.5 text-sm disabled:opacity-60"
              >
                {sendingFeedback
                  ? "Submitting..."
                  : lang === "th" ? "ส่งฟีดแบ็กลง Supabase" : "Submit Feedback"}
              </button>

              {feedbackError && (
                <p className="rounded-xl border-2 border-ink bg-heat-peak px-3 py-2 text-xs font-bold text-white">
                  {feedbackError}
                </p>
              )}
              {feedbackDone && (
                <p className="rounded-xl border-2 border-ink bg-heat-safe-soft px-3 py-2 text-xs font-extrabold text-[#167a53]">
                  <Check className="mr-1 inline h-4 w-4" />
                  Thank you! Stored securely in Supabase (`public.simulation_feedback`, write-only RLS).
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
