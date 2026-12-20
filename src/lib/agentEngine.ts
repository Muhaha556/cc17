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
  const { preset, compassDeg, activeHour, provinceName, forecast, metrics, mitigations, lang } = ctx;
  const tips = egatRaw.knowledgeTips as Array<{ title: string; excerpt: string; url: string }>;
  const acOptions = egatRaw.acOptions as Array<{ option: string; watt: number; co2KgPerYear: number }>;

  const washTip = tips.find((t) => t.title.includes("ล้างแอร์")) ?? tips[0];
  const label5Tip = tips.find((t) => t.title.includes("เบอร์ 5")) ?? tips[1];
  const curtainTip = tips.find((t) => t.title.includes("ผ้าม่าน") || t.title.includes("ฟิล์ม")) ?? tips[2];
  const fanTip = tips.find((t) => t.title.includes("26") || t.title.includes("พัดลม")) ?? tips[3];

  const hotWindows = metrics.windowAnalyses.filter((w) => w.isHotNow);
  const hourStr = `${String(Math.floor(activeHour)).padStart(2, "0")}:${String(
    Math.round((activeHour % 1) * 60)
  ).padStart(2, "0")}`;

  // Intent 1: Scale / 10,000 / 100,000 / CO2 / Trees
  if (
    q.includes("10,000") ||
    q.includes("10000") ||
    q.includes("100,000") ||
    q.includes("100000") ||
    q.includes("co2") ||
    q.includes("co₂") ||
    q.includes("คาร์บอน") ||
    q.includes("tree") ||
    q.includes("ต้นไม้") ||
    q.includes("scale")
  ) {
    const scale = q.includes("100,000") || q.includes("100000") ? 100000 : q.includes("1,000") || q.includes("1000") ? 1000 : 10000;
    const baseAnnualKwh = metrics.kwhSavedPerYear > 0 ? metrics.kwhSavedPerYear : 1120;
    const usedPlaceholder = metrics.kwhSavedPerYear === 0;
    const mwh = Math.round((baseAnnualKwh * scale) / 1000);
    const millionThb = ((baseAnnualKwh * EGAT_TARIFF_THB_PER_KWH * scale) / 1_000_000).toFixed(1);
    const tonsCo2 = Math.round((baseAnnualKwh * EGAT_CO2_KG_PER_KWH * scale) / 1000);
    const trees = Math.round((tonsCo2 * 1000) / 21);
    const peakMw = ((Math.max(metrics.peakDemandShavedKw, 0.35) * scale) / 1000).toFixed(1);

    const content =
      lang === "th"
        ? `หากขยายผลจาก **${preset.nameTh}** ไปสู่ **${scale.toLocaleString()} อาคารในไทย** (ค่าจริงจาก กฟผ. idea3: ${EGAT_CO2_KG_PER_KWH} kgCO₂eq/kWh · ${EGAT_TARIFF_THB_PER_KWH} บาท/kWh)${usedPlaceholder ? " *(ตัวอย่างเมื่อเปิดมาตรการ)*" : ""}:\n• ลดพลังงานได้ **${mwh.toLocaleString()} MWh/ปี**\n• ประหยัดค่าไฟรวม **${millionThb} ล้านบาท/ปี**\n• ลดก๊าซเรือนกระจก **${tonsCo2.toLocaleString()} ตัน CO₂/ปี** (≈ ปลูกต้นไม้ **${trees.toLocaleString()} ต้น/ปี**)\n• ลดโหลดพีค 13:00–16:00 น. ลง **${peakMw} MW**`
        : `Scaling **${preset.nameEn}** across **${scale.toLocaleString()} Thai buildings** (EGAT \`idea3\`: **${EGAT_CO2_KG_PER_KWH} kgCO₂eq/kWh**, **${EGAT_TARIFF_THB_PER_KWH} THB/kWh**)${usedPlaceholder ? " *(sample baseline — toggle fixes to update live)*" : ""}:\n• **${mwh.toLocaleString()} MWh/yr** avoided\n• **${millionThb}M THB/yr** saved collectively\n• **${tonsCo2.toLocaleString()} tons CO₂/yr** prevented (≈ **${trees.toLocaleString()} trees/yr**)\n• **${peakMw} MW** afternoon peak demand shaved (13:00–16:00)`;

    return {
      content,
      citations: [
        { label: `Grid factor ${EGAT_CO2_KG_PER_KWH} kgCO2eq/kWh`, file: "idea3-carbon-footprint.csv" },
        { label: `Tariff ${EGAT_TARIFF_THB_PER_KWH} THB/kWh`, file: "idea3-carbon-footprint.csv" },
      ],
      engineMode: "local-egat",
    };
  }

  // Intent 2: EGAT Label No. 5 AC recommendation + star comparison
  if (
    q.includes("label") ||
    q.includes("no. 5") ||
    q.includes("เบอร์ 5") ||
    q.includes("model") ||
    q.includes("inverter") ||
    q.includes("รุ่น") ||
    q.includes("btu")
  ) {
    const up = metrics.matchedUpgrade;
    const prefix = `${preset.acBtu} BTU`;
    const star3 = acOptions.find((o) => o.option === `${prefix} Inverter เบอร์ 5 3 ดาว`);
    const star5 = acOptions.find((o) => o.option === `${prefix} Inverter เบอร์ 5 5 ดาว`);
    const pctDrop =
      metrics.baselineAcWatt > 0
        ? Math.round(((metrics.baselineAcWatt - metrics.label5AcWatt) / metrics.baselineAcWatt) * 100)
        : 0;

    const content =
      lang === "th"
        ? `สำหรับห้อง **${preset.nameTh}** (${preset.areaSqm} ตร.ม. · ${preset.acCount}× **${preset.acBtu.toLocaleString()} BTU**):\n• รุ่นแนะนำจากไฟล์ กฟผ. (idea2): **${up.label5Model}**\n• กำลังไฟเฉลี่ย (idea3): Fixed Speed **${Math.round(metrics.baselineAcWatt)}W** → Inverter 3★ **${star3 ? Math.round(star3.watt) : "—"}W** → Inverter 5★ **${star5 ? Math.round(star5.watt) : Math.round(metrics.label5AcWatt)}W** (**ลด ${pctDrop}%!**)\n• ข้อมูลอ้างอิง (n=${up.sampleCount}) ประหยัดเฉลี่ย **${up.avgKwhYearSaving} kWh/ปี** (~**${up.avgBahtYearSaving.toLocaleString()} บาท/ปี** · **${up.avgCo2YearSaving} kgCO₂/ปี**) ต่อเครื่อง`
        : `For **${preset.nameEn}** (${preset.areaSqm} m² · ${preset.acCount}× **${preset.acBtu.toLocaleString()} BTU**):\n• **EGAT Label No. 5** match (\`idea2\`): **${up.label5Model}**\n• Power ladder (\`idea3\`): No-Star Fixed **${Math.round(metrics.baselineAcWatt)}W** → 3★ Inverter **${star3 ? Math.round(star3.watt) : "—"}W** → 5★ Inverter **${star5 ? Math.round(star5.watt) : Math.round(metrics.label5AcWatt)}W** (**-${pctDrop}%!**)\n• Reference average (n=${up.sampleCount}): saves **${up.avgKwhYearSaving} kWh/yr** (**${up.avgBahtYearSaving.toLocaleString()} THB/yr**, **${up.avgCo2YearSaving} kgCO₂/yr**) per unit.`;

    return {
      content,
      citations: [
        { label: up.label5Model, file: "idea2-electricity-usage-agent.csv" },
        { label: label5Tip.title, url: label5Tip.url, file: "idea1-energy-saving-assistant.csv" },
      ],
      engineMode: "local-egat",
    };
  }

  // Intent 3: Film, Curtains, Shading, Payback, ROI
  if (
    q.includes("film") ||
    q.includes("curtain") ||
    q.includes("ฟิล์ม") ||
    q.includes("ม่าน") ||
    q.includes("payback") ||
    q.includes("roi") ||
    q.includes("คืนทุน") ||
    q.includes("cheap") ||
    q.includes("budget") ||
    q.includes("ประหยัดสุด")
  ) {
    const content =
      lang === "th"
        ? `คำแนะนำตามทิศทางอาคารปัจจุบัน (**${Math.round(compassDeg)}°**) และค่าใช้จ่าย:\n• **คุ้มค่าเร็วสุด (0 บาท):** เปิด **Smart Pre-Cooling** (11–13 น. และปรับ 26°C + พัดลมช่วง 13–16 น.) + ล้างแผ่นกรองแอร์\n• **ตัดแดดกระจก:** **ฟิล์มกันความร้อน** ลดภาระกระจก ~52% + **ม่านทึบเบอร์ 5** ลดรังสีตรง ~40%\n• สถานะแผนปัจจุบัน: ลงทุนประมาณ **฿${metrics.upgradeCapexThb.toLocaleString()}** · คืนทุนประมาณ **${metrics.paybackYears === null ? "—" : metrics.paybackYears === 0 ? "ทันที (0 บาท)" : `${metrics.paybackYears} ปี`}** *(ราคาตลาดโดยประมาณ)*`
        : `Best ROI order for your **${Math.round(compassDeg)}°** orientation:\n• **0 THB instant win:** Turn on **Smart Pre-Cooling** (cool 11:00–13:00, then 26°C + fan 13:00–16:00) + clean AC filter\n• **Stop window heat first:** **UV Film** cuts glass heat ~52% + **Blackout Curtains** cut direct afternoon rays ~40%\n• Current active plan: Est. Capex **฿${metrics.upgradeCapexThb.toLocaleString()}** · Payback **${metrics.paybackYears === null ? "—" : metrics.paybackYears === 0 ? "Instant (0 THB)" : `${metrics.paybackYears} yr`}** *(indicative Thai market price)*`;

    return {
      content,
      citations: [
        { label: curtainTip.title, url: curtainTip.url, file: "idea1-energy-saving-assistant.csv" },
        { label: fanTip.title, url: fanTip.url, file: "idea1-energy-saving-assistant.csv" },
      ],
      engineMode: "local-egat",
    };
  }

  // Intent 4: Save / Share / Supabase / Database
  if (
    q.includes("save") ||
    q.includes("share") ||
    q.includes("supabase") ||
    q.includes("database") ||
    q.includes("บันทึก") ||
    q.includes("แชร์")
  ) {
    const content =
      lang === "th"
        ? `คุณสามารถบันทึกแผนห้องนี้ลงฐานข้อมูล **Supabase (\`cc17\`)** เพื่อสร้างลิงก์แชร์ให้กรรมการเปิดดูได้ทันทีครับ กดปุ่ม **Save & Share** บนแถบเมนูด้านบนได้เลย`
        : `You can save this exact room setup (compass, hour, province, mitigations & EGAT KPIs) to **Supabase (\`cc17\`)** and copy a shareable \`/?sim=CODE\` link! Click **Save & Share** in the top navbar.`;

    return {
      content,
      citations: [{ label: "public.room_simulations", file: "Supabase Postgres" }],
      engineMode: "local-egat",
    };
  }

  // Intent 5: Maintenance / Cleaning / 26°C tips
  if (q.includes("clean") || q.includes("wash") || q.includes("ล้าง") || q.includes("26") || q.includes("tip") || q.includes("วิธี")) {
    const content =
      lang === "th"
        ? `เคล็ดลับลดภาระแอร์จากบทความจริงของ กฟผ. (idea1):\n• **${washTip.title}** — ล้างแอร์ทุก 6 เดือนช่วยลดการทำงานหนักของคอมเพรสเซอร์\n• **เปิดแอร์ 26–27°C ร่วมกับพัดลม** — ทุก 1°C ที่ลดลงอาจกินไฟเพิ่มราว 10%\n• กดลิงก์ด้านล่างเพื่ออ่านต้นฉบับจาก กฟผ. ได้โดยตรงครับ`
        : `Top evidence-based AC tips from EGAT (\`idea1\`):\n• **${washTip.title}** — Cleaning coils/filters every 6 months keeps compressor efficiency high.\n• **Set AC to 26–27°C + Fan** — Every 1°C colder can add ~10% extra energy load.\n• Tap the cited EGAT links below to open the original Thai articles.`;

    return {
      content,
      citations: [
        { label: washTip.title, url: washTip.url, file: "idea1-energy-saving-assistant.csv" },
        { label: fanTip.title, url: fanTip.url, file: "idea1-energy-saving-assistant.csv" },
      ],
      engineMode: "local-egat",
    };
  }

  // Default Intent: Live Heat Spike Diagnosis
  const activeFixes = [
    mitigations.uvFilm && "UV Film",
    mitigations.blackoutCurtains && "Blackout Curtains",
    mitigations.label5Inverter && "Label No. 5 Inverter",
    mitigations.smartPreCooling && "Smart Pre-Cooling",
  ].filter(Boolean);

  const windowList =
    hotWindows.length > 0
      ? hotWindows.map((w) => `${w.wall}-wall (${Math.round(w.effectiveFacingDeg)}°)`).join(", ")
      : lang === "th"
      ? "แดดไม่ส่องหน้าต่างโดยตรงในชั่วโมงนี้"
      : "minimal direct glazing hit at this hour";

  const content =
    lang === "th"
      ? `ณ เวลา **${hourStr} น.** จังหวัด**${provinceName}** อุณหภูมิภายนอก **${metrics.activeAmbientTempC}°C** (พีควันนี้ ${forecast.peakTempC}°C ช่วง ${forecast.peakHour}:00 น.)\n• หน้าต่างรับแดดหนักตอนนี้: **${windowList}**\n• ความร้อนเข้าห้อง: **${metrics.totalSolarGainBeforeKw} kW** → หลังมาตรการ **${metrics.totalSolarGainAfterKw} kW**\n• อุณหภูมิห้องประเมิน: **${metrics.indoorTempBeforeC}°C** → **${metrics.indoorTempAfterC}°C**\n• ลดโหลดพีค 13:00–16:00 น.: **${metrics.peakDemandShavedKw} kW (${metrics.peakReductionPct}%)**\n${activeFixes.length === 0 ? "💡 แนะนำเปิด **ฟิล์ม UV + ม่านทึบ + Smart Pre-Cool** เพื่อลดกราฟพีคทันทีครับ" : `✅ มาตรการที่เปิดอยู่: ${activeFixes.join(", ")}`}`
      : `At **${hourStr}** in **${provinceName}**, ambient heat is **${metrics.activeAmbientTempC}°C** (daily peak **${forecast.peakTempC}°C** at ${forecast.peakHour}:00).\n• Active heat-entry glazing: **${windowList}**\n• Solar heat gain: **${metrics.totalSolarGainBeforeKw} kW** before → **${metrics.totalSolarGainAfterKw} kW** after\n• Room temp estimate: **${metrics.indoorTempBeforeC}°C** → **${metrics.indoorTempAfterC}°C**\n• Peak (13:00–16:00) shaved: **${metrics.peakDemandShavedKw} kW (${metrics.peakReductionPct}%)**\n${activeFixes.length === 0 ? "Tip: Toggle **UV Film + Blackout Curtains + Smart Pre-Cooling** to immediately flatten the EGAT peak spike." : `Active fixes: ${activeFixes.join(", ")}.`}`;

  return {
    content,
    citations: [
      { label: washTip.title, url: washTip.url, file: "idea1-energy-saving-assistant.csv" },
      { label: `Carbon factor ${EGAT_CO2_KG_PER_KWH} kgCO2eq/kWh`, file: "idea3-carbon-footprint.csv" },
    ],
    engineMode: "local-egat",
  };
}
