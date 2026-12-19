import { NextResponse } from "next/server";
import { buildGroundedAgentReply } from "@/lib/agentEngine";
import type {
  FloorPlanPreset,
  Language,
  MitigationState,
  SimulationMetrics,
  WeatherForecast,
} from "@/lib/types";

interface AgentRequestBody {
  question: string;
  preset: FloorPlanPreset;
  compassDeg: number;
  activeHour: number;
  provinceName: string;
  forecast: WeatherForecast;
  mitigations: MitigationState;
  metrics: SimulationMetrics;
  lang: Language;
}

/**
 * Optional LLM-backed endpoint.
 * - Uses OPENAI_API_KEY only if explicitly configured in server env vars.
 * - Otherwise seamlessly returns the deterministic EGAT-CSV-grounded local engine.
 * - Never exposes or hardcodes any API keys.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AgentRequestBody;
    const grounded = buildGroundedAgentReply(body.question, body);

    const openAiKey = process.env.OPENAI_API_KEY;
    if (!openAiKey) {
      return NextResponse.json(grounded);
    }

    const systemPrompt =
      "You are SunTrap AI, a Thai building-energy engineer. Answer concisely using ONLY the grounded EGAT metrics provided in the context. Do not invent numbers or URLs.";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Question: ${body.question}\n\nGrounded EGAT Data:\n${grounded.content}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      return NextResponse.json(grounded);
    }
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const llmText = json.choices?.[0]?.message?.content?.trim();
    if (!llmText) {
      return NextResponse.json(grounded);
    }

    return NextResponse.json({
      content: llmText,
      citations: grounded.citations,
      engineMode: "llm",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process agent request" },
      { status: 400 }
    );
  }
}
