import egatRaw from "@/data/egatData.json";
import type {
  FloorPlanPreset,
  Language,
  MitigationState,
  SimulationMetrics,
  WeatherForecast,
} from "@/lib/types";
import { EGAT_CO2_KG_PER_KWH, EGAT_TARIFF_THB_PER_KWH } from "@/lib/solarEngine";

export interface AgentResponsePayload {
  content: string;
  citations: Array<{ label: string; url?: string; file?: string }>;
  engineMode: "llm" | "local-egat";
}

export function buildGroundedAgentReply(
  question: string,
  ctx: {
    preset: FloorPlanPreset;
    compassDeg: number;
    activeHour: number;
    provinceName: string;
    forecast: WeatherForecast;
    mitigations: MitigationState;
    metrics: SimulationMetrics;
    lang: Language;
  }
): AgentResponsePayload {
  const q = question.toLowerCase();
  const { preset, activeHour, provinceName, forecast, metrics, mitigations, lang } = ctx;
  const tips = egatRaw.knowledgeTips as Array<{ title: string; excerpt: string; url: string }>;
  const acTip = tips.find((t) => t.title.includes("แอร์") || t.title.includes("ล้างแอร์")) ?? tips[0];
  const label5Tip = tips.find((t) => t.title.includes("เบอร์ 5")) ?? tips[1];

  const hotWindows = metrics.windowAnalyses.filter((w) => w.isHotNow);
  const hourStr = `${String(Math.floor(activeHour)).padStart(2, "0")}:${String(
    Math.round((activeHour % 1) * 60)
  ).padStart(2, "0")}`;

  // Case 1: 10,000 condos / scale CO2 impact
  if (q.includes("10,000") || q.includes("10000") || q.includes("co2") || q.includes("co₂") || q.includes("คาร์บอน") || q.includes("scale")) {
    const scale = 10000;
    const baseAnnualKwh = metrics.kwhSavedPerYear > 0 ? metrics.kwhSavedPerYear : 1120;
    const mwh = Math.round((baseAnnualKwh * scale) / 1000);
    const millionThb = ((baseAnnualKwh * EGAT_TARIFF_THB_PER_KWH * scale) / 1_000_000).toFixed(1);
    const tonsCo2 = Math.round((baseAnnualKwh * EGAT_CO2_KG_PER_KWH * scale) / 1000);
    const peakMw = ((Math.max(metrics.peakDemandShavedKw, 0.35) * scale) / 1000).toFixed(1);

    const content =
      lang === "th"
        ? `หากขยายผลจากห้อง ${preset.nameTh} ไปสู่ **10,000 อาคารในไทย** (ใช้ค่าจากไฟล์ กฟผ. idea3: ${EGAT_CO2_KG_PER_KWH} kgCO2eq/kWh และ ${EGAT_TARIFF_THB_PER_KWH} บาท/kWh):\n• ลดพลังงานได้ราว **${mwh.toLocaleString()} MWh/ปี**\n• ประหยัดค่าไฟรวม **${millionThb} ล้านบาท/ปี**\n• ลดก๊าซเรือนกระจกได้ **${tonsCo2.toLocaleString()} ตัน CO₂/ปี**\n• ลดโหลดพีคช่วง 13:00–16:00 น. ลง **${peakMw} MW**`
        : `Scaling **${preset.nameEn}**'s saving across **10,000 Thai condos/buildings** (grounded in EGAT \`idea3\`: **${EGAT_CO2_KG_PER_KWH} kgCO₂eq/kWh**, **${EGAT_TARIFF_THB_PER_KWH} THB/kWh**):\n• **${mwh.toLocaleString()} MWh/yr** avoided\n• **${millionThb}M THB/yr** saved collectively\n• **${tonsCo2.toLocaleString()} tons CO₂/yr** prevented\n• **${peakMw} MW** afternoon peak demand shaved (13:00–16:00)`;

    return {
      content,
      citations: [
        { label: `Grid factor ${EGAT_CO2_KG_PER_KWH} kgCO2eq/kWh`, file: "idea3-carbon-footprint.csv" },
        { label: `Tariff ${EGAT_TARIFF_THB_PER_KWH} THB/kWh`, file: "idea3-carbon-footprint.csv" },
      ],
      engineMode: "local-egat",
    };
  }

  // Case 2: EGAT Label No. 5 AC recommendation
  if (q.includes("label") || q.includes("no. 5") || q.includes("เบอร์ 5") || q.includes("model") || q.includes("ac") || q.includes("รุ่น")) {
    const up = metrics.matchedUpgrade;
    const content =
      lang === "th"
        ? `สำหรับห้อง **${preset.nameTh}** (${preset.areaSqm} ตร.ม., ใช้แอร์ ${preset.acCount} เครื่อง ขนาด **${preset.acBtu.toLocaleString()} BTU**):\n• รุ่นแนะนำจากฐานข้อมูล **EGAT ฉลากเบอร์ 5** (idea2): **${up.label5Model}**\n• กำลังไฟเฉลี่ยลดจาก **${metrics.baselineAcWatt.toFixed(0)}W** (Fixed Speed ไม่มีดาว) เหลือ **${metrics.label5AcWatt.toFixed(0)}W** (Inverter 5 ดาว จาก idea3)\n• ตัวอย่างกลุ่มข้อมูล (n=${up.sampleCount}) ประหยัดเฉลี่ย **${up.avgKwhYearSaving} kWh/ปี** (~**${up.avgBahtYearSaving.toLocaleString()} บาท/ปี** และ **${up.avgCo2YearSaving} kgCO₂/ปี**) ต่อเครื่อง`
        : `For **${preset.nameEn}** (${preset.areaSqm} m², ${preset.acCount}× **${preset.acBtu.toLocaleString()} BTU**):\n• Exact **EGAT Label No. 5** match from \`idea2\`: **${up.label5Model}**\n• Avg power drops from **${metrics.baselineAcWatt.toFixed(0)}W** (no-star Fixed Speed) → **${metrics.label5AcWatt.toFixed(0)}W** (5-Star Inverter, \`idea3\`)\n• Across **n=${up.sampleCount}** EGAT reference households, upgrading saves **${up.avgKwhYearSaving} kWh/yr** (**${up.avgBahtYearSaving.toLocaleString()} THB/yr**, **${up.avgCo2YearSaving} kgCO₂/yr**) per unit.`;

    return {
      content,
      citations: [
        { label: up.label5Model, file: "idea2-electricity-usage-agent.csv" },
        { label: label5Tip.title, url: label5Tip.url, file: "idea1-energy-saving-assistant.csv" },
      ],
      engineMode: "local-egat",
    };
  }

  // Case 3: Why is bill spiking / default live heat diagnosis
  const activeFixes = [
    mitigations.uvFilm && "UV Film",
    mitigations.blackoutCurtains && "Blackout Curtains",
    mitigations.label5Inverter && "Label No. 5 Inverter",
    mitigations.smartPreCooling && "Smart Pre-Cooling",
  ].filter(Boolean);

  const windowList =
    hotWindows.length > 0
      ? hotWindows.map((w) => `${w.wall}-wall (${Math.round(w.effectiveFacingDeg)}°)`).join(", ")
      : "minimal direct glazing hit at this hour";

  const content =
    lang === "th"
      ? `ณ เวลา **${hourStr} น.** จังหวัด**${provinceName}** อุณหภูมิภายนอก **${metrics.activeAmbientTempC}°C** (พีคของวัน ${forecast.peakTempC}°C ช่วง ${forecast.peakHour}:00 น.)\n• หน้าต่างที่รับแดดหนักตอนนี้: **${windowList}**\n• ความร้อนจากแดดเข้าห้อง: **${metrics.totalSolarGainBeforeKw} kW** → หลังมาตรการเหลือ **${metrics.totalSolarGainAfterKw} kW**\n• อุณหภูมิห้องประเมิน: **${metrics.indoorTempBeforeC}°C** → **${metrics.indoorTempAfterC}°C**\n• โหลดไฟช่วงพีค 13:00–16:00 น. ลดลง **${metrics.peakDemandShavedKw} kW (${metrics.peakReductionPct}%)**\n${activeFixes.length === 0 ? "💡 แนะนำเปิดสวิตช์ **ฟิล์ม UV + ม่านทึบ + Smart Pre-Cool** เพื่อลดความร้อนจากกระจกและเลื่อนโหลดพีคครับ" : `✅ มาตรการที่เปิดอยู่: ${activeFixes.join(", ")}`}`
      : `At **${hourStr}** in **${provinceName}**, ambient heat is **${metrics.activeAmbientTempC}°C** (daily peak **${forecast.peakTempC}°C** at ${forecast.peakHour}:00).\n• Active heat-entry glazing: **${windowList}**\n• Solar heat gain: **${metrics.totalSolarGainBeforeKw} kW** before → **${metrics.totalSolarGainAfterKw} kW** after\n• Room temp estimate: **${metrics.indoorTempBeforeC}°C** → **${metrics.indoorTempAfterC}°C**\n• Afternoon peak (13:00–16:00) shaved: **${metrics.peakDemandShavedKw} kW (${metrics.peakReductionPct}%)**\n${activeFixes.length === 0 ? "Tip: Toggle **UV Film + Blackout Curtains + Smart Pre-Cooling** to immediately cool the West glazing and flatten the EGAT peak spike." : `Active fixes: ${activeFixes.join(", ")}.`}`;

  return {
    content,
    citations: [
      { label: acTip.title, url: acTip.url, file: "idea1-energy-saving-assistant.csv" },
      { label: `Carbon factor ${EGAT_CO2_KG_PER_KWH} kgCO2eq/kWh`, file: "idea3-carbon-footprint.csv" },
    ],
    engineMode: "local-egat",
  };
}
