"use client";

import { useState } from "react";
import { ExternalLink, MessageSquare, Send, Sparkles, X } from "lucide-react";
import type {
  AgentMessage,
  FloorPlanPreset,
  Language,
  MitigationState,
  SimulationMetrics,
  WeatherForecast,
} from "@/lib/types";
import { UI_COPY } from "@/lib/i18n";
import { buildGroundedAgentReply } from "@/lib/agentEngine";
import { SunMascotIcon } from "@/components/HeaderBar";

interface AiAgentDrawerProps {
  preset: FloorPlanPreset;
  compassDeg: number;
  activeHour: number;
  provinceName: string;
  forecast: WeatherForecast;
  mitigations: MitigationState;
  metrics: SimulationMetrics;
  lang: Language;
}

export function AiAgentDrawer({
  preset,
  compassDeg,
  activeHour,
  provinceName,
  forecast,
  mitigations,
  metrics,
  lang,
}: AiAgentDrawerProps) {
  const t = UI_COPY[lang];
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AgentMessage[]>([]);

  const welcomeText =
    lang === "th"
      ? `สวัสดีครับ! พร้อมวิเคราะห์ห้อง **${preset.nameTh}** แล้ว ลองกดปุ่มคำถามด้านบนเพื่อดูคำตอบจากไฟล์ CSV กฟผ. ได้ทันที! (ถามเรื่อง แอร์เบอร์ 5, ฟิล์ม/ม่าน, ล้างแอร์, 10,000 คอนโด หรือบันทึก Supabase ได้)`
      : `Hey! I'm tracking **${preset.nameEn}** at ${Math.floor(activeHour)}:00. Tap a quick-ask chip or ask about Label No. 5 ACs, film/curtains ROI, 10,000-condo CO₂, or saving to Supabase!`;

  const askQuestion = async (question: string) => {
    const clean = question.trim();
    if (!clean || loading) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: clean, timestamp: "Now" },
    ]);
    setInput("");
    setLoading(true);

    const payload = {
      question: clean,
      preset,
      compassDeg,
      activeHour,
      provinceName,
      forecast,
      mitigations,
      metrics,
      lang,
    };

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("fallback");
      const data = (await res.json()) as {
        content: string;
        citations?: Array<{ label: string; url?: string; file?: string }>;
        engineMode?: "llm" | "local-egat";
      };
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.content,
          citations: data.citations,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          engineMode: data.engineMode ?? "local-egat",
        },
      ]);
    } catch {
      const local = buildGroundedAgentReply(clean, payload);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: local.content,
          citations: local.citations,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          engineMode: "local-egat",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderMarkdownLite = (text: string) =>
    text.split("\n").map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className={i > 0 ? "mt-1" : ""}>
          {parts.map((part, idx) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={idx} className="font-extrabold text-ink">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={idx}>{part}</span>
            )
          )}
        </p>
      );
    });

  const chips = [
    { text: t.chip1, tilt: "-rotate-1 bg-cc-lilac" },
    { text: t.chip2, tilt: "rotate-1 bg-pop-pink/70" },
    { text: t.chip3, tilt: "-rotate-1 bg-heat-cool/80" },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 print:hidden">
      {/* Pop-up Comic Chat Console */}
      {open && (
        <div className="neo-card-lg flex max-h-[75vh] w-[calc(100vw-2.5rem)] max-w-[400px] flex-col overflow-hidden">
          {/* Comic Header Ribbon */}
          <div className="flex items-center justify-between gap-2 border-b-[3px] border-ink bg-gold px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="-rotate-3">
                <SunMascotIcon size={36} />
              </div>
              <div className="leading-tight">
                <h2 className="font-display text-sm font-black text-ink">
                  {t.agentTitle}
                </h2>
                <p className="text-[11px] font-semibold text-ink/80">
                  {lang === "th" ? "โหมดข้อมูลจริง กฟผ. (ไม่ต้องใช้ API Key)" : "Local EGAT-grounded mode"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="neo-btn neo-btn-white flex h-8 w-8 items-center justify-center p-0"
              aria-label="Close AI helper"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Chat Body */}
          <div className="neo-surface-paper flex flex-1 flex-col overflow-hidden p-3.5">
            {/* Quick-Ask Chips */}
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {chips.map((c) => (
                <button
                  key={c.text}
                  type="button"
                  onClick={() => askQuestion(c.text)}
                  className={`rounded-full border-2 border-ink px-2.5 py-1 text-left text-[11px] font-bold text-ink shadow-neo-sm transition-transform hover:rotate-0 hover:-translate-y-0.5 ${c.tilt}`}
                >
                  {c.text}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="max-h-[280px] flex-1 space-y-2.5 overflow-y-auto px-2 py-1">
              {/* Live-translated welcome bubble */}
              <div className="bubble-bot relative mr-4 rounded-2xl border-[2.5px] border-ink bg-white px-3.5 py-2.5 text-xs font-medium leading-relaxed text-ink shadow-neo-sm">
                {renderMarkdownLite(welcomeText)}
              </div>
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`relative rounded-2xl border-[2.5px] border-ink px-3.5 py-2.5 text-xs font-medium leading-relaxed text-ink shadow-neo-sm ${
                    m.role === "user"
                      ? "bubble-user ml-6 bg-gold font-bold"
                      : "bubble-bot mr-4 bg-white"
                  }`}
                >
                  {renderMarkdownLite(m.content)}
                  {m.citations && m.citations.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 border-t-2 border-dashed border-ink/20 pt-1.5">
                      {m.citations.map((c, idx) =>
                        c.url ? (
                          <a
                            key={idx}
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-cc-soft px-2 py-0.5 font-mono text-[9.5px] font-bold text-ink hover:bg-heat-cool"
                          >
                            {c.file ?? c.label}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ) : (
                          <span
                            key={idx}
                            className="rounded-full border-2 border-ink bg-cc-soft px-2 py-0.5 font-mono text-[9.5px] font-bold text-ink"
                          >
                            {c.file}: {c.label}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="bubble-bot relative mr-6 rounded-2xl border-[2.5px] border-ink bg-white px-3.5 py-2 text-xs font-bold text-cc-700 shadow-neo-sm">
                  Crunching EGAT CSV data...
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              className="mt-2.5 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                askQuestion(input);
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.askPlaceholder}
                className="flex-1 rounded-full border-[2.5px] border-ink bg-white px-3.5 py-2 text-xs font-semibold text-ink placeholder:text-cc-800/50 shadow-neo-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="neo-btn neo-btn-mint inline-flex items-center gap-1 px-3.5 py-2 text-xs disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{t.send}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Mascot Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="neo-btn neo-btn-gold group inline-flex items-center gap-2 py-2 pl-2 pr-4 shadow-neo"
        aria-label={open ? "Close SunTrap AI assistant" : "Open SunTrap AI assistant"}
        aria-expanded={open}
      >
        <div className="transition-transform duration-200 group-hover:rotate-6">
          <SunMascotIcon size={38} />
        </div>
        <div className="flex flex-col items-start leading-tight">
          <span className="inline-flex items-center gap-1 font-display text-xs font-black text-ink">
            {open ? (
              <>
                <X className="h-3.5 w-3.5" />
                {lang === "th" ? "ปิด" : "Close"}
              </>
            ) : (
              <>
                <MessageSquare className="h-3.5 w-3.5" />
                {lang === "th" ? "ถาม AI" : "Ask AI"}
              </>
            )}
          </span>
          <span className="inline-flex items-center gap-0.5 font-mono text-[9.5px] font-bold text-cc-800">
            <Sparkles className="h-2.5 w-2.5" />
            EGAT Helper
          </span>
        </div>
      </button>
    </div>
  );
}
