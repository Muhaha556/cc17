import type { Language } from "@/lib/types";

export const UI_COPY: Record<
  Language,
  {
    tagline: string;
    egatSources: string;
    uploadFloorPlan: string;
    sunTime: string;
    compass: string;
    peakDanger: string;
    mitigationTitle: string;
    mitigationSub: string;
    uvFilm: string;
    uvFilmSub: string;
    curtains: string;
    curtainsSub: string;
    label5: string;
    label5Sub: string;
    preCool: string;
    preCoolSub: string;
    peakShaved: string;
    monthlySaved: string;
    energySaved: string;
    co2Reduced: string;
    payback: string;
    treesUnit: string;
    provinceLabel: string;
    liveApi: string;
    offlineFallback: string;
    demandCurveTitle: string;
    demandCurveSub: string;
    before: string;
    after: string;
    impactTitle: string;
    impactSub: string;
    buildings: string;
    agentTitle: string;
    agentSub: string;
    askPlaceholder: string;
    send: string;
    chip1: string;
    chip2: string;
    chip3: string;
    play: string;
    pause: string;
    indoorBefore: string;
    indoorAfter: string;
  }
> = {
  en: {
    tagline: "Beat Thailand's Peak Heat · 2D Heat-Trap Studio",
    egatSources: "EGAT Data Sources",
    uploadFloorPlan: "Upload Floor Plan (CV)",
    sunTime: "Sun Time (Bangkok Solar Path)",
    compass: "Building Compass",
    peakDanger: "Peak Zone 13:00–16:00",
    mitigationTitle: "1-Click Cooling Mitigations",
    mitigationSub: "Toggle fixes to cool the floor plan live",
    uvFilm: "UV / Heat-Rejection Film",
    uvFilmSub: "Blocks ~52% solar heat gain on glass",
    curtains: "Blackout Curtains / Exterior Shading",
    curtainsSub: "Cuts direct afternoon window load ~40%",
    label5: "EGAT Label No. 5 (5-Star Inverter)",
    label5Sub: "Grounded in idea2 & idea3 CSV models",
    preCool: "Smart Pre-Cooling Schedule",
    preCoolSub: "Pre-cool 11:00–13:00 · 26°C + fan 13:00–16:00",
    peakShaved: "Peak Demand Shaved",
    monthlySaved: "Bill Saved",
    energySaved: "Energy Saved / Yr",
    co2Reduced: "CO₂ Avoided / Yr",
    payback: "Est. Payback",
    treesUnit: "trees/yr",
    provinceLabel: "Thai Heat Forecast",
    liveApi: "Open-Meteo Live",
    offlineFallback: "Offline Heat Profile",
    demandCurveTitle: "Before vs. After Peak Electricity Curve (00:00–23:00)",
    demandCurveSub: "Thailand's EGAT afternoon peak spike (13:00–16:00) vs. mitigated load",
    before: "Before (Baseline)",
    after: "After (SunTrap Plan)",
    impactTitle: "National Impact Scale Calculator",
    impactSub: "Multiply this building's verified EGAT-CSV savings across Thailand",
    buildings: "Thai buildings",
    agentTitle: "SunTrap AI Agent",
    agentSub: "Grounded in your room, compass, weather & real EGAT CSV rows",
    askPlaceholder: "Ask about heat gain, Label No. 5 AC, or CO₂ savings...",
    send: "Ask",
    chip1: "Why is my AC bill spiking right now?",
    chip2: "Which EGAT Label No. 5 AC fits this room?",
    chip3: "How much CO₂ does 10,000 condos save?",
    play: "Play Day",
    pause: "Pause",
    indoorBefore: "Room Before",
    indoorAfter: "Room After",
  },
  th: {
    tagline: "ลดความร้อนช่วงแดดบ่ายของไทย · สตูดิโอวิเคราะห์ผังห้อง 2 มิติ",
    egatSources: "แหล่งข้อมูล กฟผ.",
    uploadFloorPlan: "อัปโหลดผังห้อง (CV)",
    sunTime: "เวลาแสงอาทิตย์ (เส้นทางแดดไทย)",
    compass: "เข็มทิศหันตัวอาคาร",
    peakDanger: "ช่วงพีคอันตราย 13:00–16:00 น.",
    mitigationTitle: "มาตรการลดความร้อนแบบ 1 คลิก",
    mitigationSub: "เปิด–ปิดเพื่อดูแผนที่ความร้อนเย็นลงแบบเรียลไทม์",
    uvFilm: "ฟิล์มกันความร้อน / UV",
    uvFilmSub: "ลดความร้อนจากกระจกได้ราว 52%",
    curtains: "ม่านทึบกันแดด / กันสาดภายนอก",
    curtainsSub: "ตัดรังสีแดดบ่ายที่เข้าหน้าต่าง ~40%",
    label5: "อัปเกรดแอร์ฉลากเบอร์ 5 (อินเวอร์เตอร์ 5 ดาว)",
    label5Sub: "อ้างอิงรุ่นจริงจากไฟล์ idea2 & idea3 กฟผ.",
    preCool: "ตาราง Pre-Cool อัจฉริยะ",
    preCoolSub: "ทำความเย็นล่วงหน้า 11–13 น. · ปรับ 26°C + พัดลม 13–16 น.",
    peakShaved: "ลดโหลดไฟช่วงพีค",
    monthlySaved: "ประหยัดค่าไฟ",
    energySaved: "ประหยัดพลังงาน/ปี",
    co2Reduced: "ลดคาร์บอน/ปี",
    payback: "คืนทุนประมาณ",
    treesUnit: "ต้น/ปี",
    provinceLabel: "พยากรณ์อากาศร้อนไทย",
    liveApi: "ข้อมูลจริง Open-Meteo",
    offlineFallback: "ข้อมูลจำลองออฟไลน์",
    demandCurveTitle: "กราฟโหลดไฟฟ้าก่อน–หลัง (00:00–23:00 น.)",
    demandCurveSub: "เทียบช่วงความต้องการไฟสูงสุดของ กฟผ. (13:00–16:00 น.)",
    before: "ก่อนปรับปรุง",
    after: "หลังใช้แผน SunTrap",
    impactTitle: "เครื่องคำนวณผลกระทบระดับประเทศ",
    impactSub: "ขยายผลประหยัดจากห้องนี้ไปสู่ 1,000 – 100,000 อาคารในไทย",
    buildings: "อาคารในไทย",
    agentTitle: "ผู้ช่วย AI SunTrap",
    agentSub: "วิเคราะห์จากผังห้อง ทิศทางแดด อากาศ และข้อมูล CSV จริงของ กฟผ.",
    askPlaceholder: "ถามเรื่องค่าไฟแดดบ่าย แอร์เบอร์ 5 หรือคาร์บอน...",
    send: "ส่ง",
    chip1: "ทำไมค่าไฟแอร์ถึงพุ่งสูงในช่วงเวลานี้?",
    chip2: "แอร์ฉลากเบอร์ 5 รุ่นไหนเหมาะกับห้องนี้?",
    chip3: "ถ้าทำใน 10,000 คอนโดจะลด CO₂ ได้เท่าไร?",
    play: "เล่นจำลอง",
    pause: "หยุด",
    indoorBefore: "ก่อนปรับ",
    indoorAfter: "หลังปรับ",
  },
};
