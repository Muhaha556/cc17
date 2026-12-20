import type { FloorPlanPreset, ProvinceInfo } from "@/lib/types";

export const THAI_PRESETS: FloorPlanPreset[] = [
  {
    id: "bkk-condo",
    nameEn: "Bangkok Condo (West Glass)",
    nameTh: "คอนโดกรุงเทพฯ (กระจกทิศตะวันตก)",
    tagEn: "Condo · 32 m²",
    tagTh: "คอนโด · 32 ตร.ม.",
    areaSqm: 32,
    ceilingHeightM: 2.7,
    acCount: 1,
    acBtu: 12000,
    defaultCompassDeg: 0,
    defaultProvinceId: "bangkok",
    roomAspect: 1.45,
    windows: [
      { id: "w-west-main", wall: "W", startRatio: 0.14, endRatio: 0.86, label: "Floor-to-Ceiling Balcony Glass", shgcBase: 0.78 },
      { id: "w-south-side", wall: "S", startRatio: 0.55, endRatio: 0.85, label: "Side Casement Window", shgcBase: 0.65 },
    ],
    furniture: [
      { id: "f-bed", label: "Bed", x: 0.42, y: 0.12, w: 0.34, h: 0.36, kind: "bed" },
      { id: "f-sofa", label: "Sofa", x: 0.2, y: 0.62, w: 0.36, h: 0.22, kind: "sofa" },
      { id: "f-desk", label: "Work Desk", x: 0.08, y: 0.18, w: 0.16, h: 0.28, kind: "desk" },
      { id: "f-ac", label: "AC 12k BTU", x: 0.88, y: 0.36, w: 0.09, h: 0.24, kind: "ac" },
    ],
  },
  {
    id: "detached-house",
    nameEn: "Thai House Living Room",
    nameTh: "บ้านเดี่ยว (ห้องนั่งเล่น)",
    tagEn: "House · 56 m²",
    tagTh: "บ้านเดี่ยว · 56 ตร.ม.",
    areaSqm: 56,
    ceilingHeightM: 3.0,
    acCount: 1,
    acBtu: 24000,
    defaultCompassDeg: 10,
    defaultProvinceId: "nonthaburi",
    roomAspect: 1.5,
    windows: [
      { id: "dh-west", wall: "W", startRatio: 0.12, endRatio: 0.88, label: "Wide Sliding Patio Door", shgcBase: 0.76 },
      { id: "dh-south", wall: "S", startRatio: 0.15, endRatio: 0.78, label: "Garden Bay Window", shgcBase: 0.7 },
      { id: "dh-north", wall: "N", startRatio: 0.6, endRatio: 0.88, label: "Side Vent Window", shgcBase: 0.55 },
    ],
    furniture: [
      { id: "dh-sofa", label: "L-Sofa", x: 0.28, y: 0.38, w: 0.38, h: 0.32, kind: "sofa" },
      { id: "dh-tv", label: "TV Wall", x: 0.34, y: 0.08, w: 0.3, h: 0.12, kind: "counter" },
      { id: "dh-table", label: "Dining", x: 0.08, y: 0.12, w: 0.2, h: 0.22, kind: "table" },
      { id: "dh-ac", label: "AC 24k BTU", x: 0.88, y: 0.32, w: 0.09, h: 0.28, kind: "ac" },
    ],
  },
  {
    id: "townhouse-bedroom",
    nameEn: "Thai Townhouse Bedroom",
    nameTh: "ห้องนอนทาวน์เฮาส์ไทย",
    tagEn: "Townhouse · 24 m²",
    tagTh: "ทาวน์เฮาส์ · 24 ตร.ม.",
    areaSqm: 24,
    ceilingHeightM: 2.8,
    acCount: 1,
    acBtu: 9000,
    defaultCompassDeg: 18,
    defaultProvinceId: "nakhon-pathom",
    roomAspect: 1.25,
    windows: [
      { id: "w-west-bed", wall: "W", startRatio: 0.25, endRatio: 0.75, label: "Sliding Aluminum Window", shgcBase: 0.72 },
      { id: "w-north-vent", wall: "N", startRatio: 0.2, endRatio: 0.55, label: "North Transom Window", shgcBase: 0.58 },
    ],
    furniture: [
      { id: "tb-bed", label: "Queen Bed", x: 0.32, y: 0.26, w: 0.42, h: 0.45, kind: "bed" },
      { id: "tb-desk", label: "Desk", x: 0.06, y: 0.65, w: 0.22, h: 0.2, kind: "desk" },
      { id: "tb-ac", label: "AC 9k BTU", x: 0.88, y: 0.14, w: 0.09, h: 0.22, kind: "ac" },
    ],
  },
  {
    id: "student-dorm",
    nameEn: "Student Dorm / Studio",
    nameTh: "หอพักนักศึกษา / ห้องเช่า",
    tagEn: "Dorm · 20 m²",
    tagTh: "หอพัก · 20 ตร.ม.",
    areaSqm: 20,
    ceilingHeightM: 2.6,
    acCount: 1,
    acBtu: 9000,
    defaultCompassDeg: 5,
    defaultProvinceId: "nakhon-pathom",
    roomAspect: 1.35,
    windows: [
      { id: "sd-west", wall: "W", startRatio: 0.18, endRatio: 0.82, label: "Balcony Glass Door", shgcBase: 0.78 },
    ],
    furniture: [
      { id: "sd-bed", label: "Single Bed", x: 0.14, y: 0.12, w: 0.44, h: 0.34, kind: "bed" },
      { id: "sd-desk", label: "Study Desk", x: 0.14, y: 0.58, w: 0.34, h: 0.24, kind: "desk" },
      { id: "sd-ac", label: "AC 9k BTU", x: 0.86, y: 0.32, w: 0.1, h: 0.26, kind: "ac" },
    ],
  },
  {
    id: "shophouse-office",
    nameEn: "Shophouse / Home Office",
    nameTh: "ตึกแถว / โฮมออฟฟิศ",
    tagEn: "Office · 48 m²",
    tagTh: "ตึกแถว · 48 ตร.ม.",
    areaSqm: 48,
    ceilingHeightM: 3.1,
    acCount: 1,
    acBtu: 18000,
    defaultCompassDeg: 25,
    defaultProvinceId: "khon-kaen",
    roomAspect: 1.6,
    windows: [
      { id: "sh-west", wall: "W", startRatio: 0.12, endRatio: 0.88, label: "Front Facade Glass", shgcBase: 0.8 },
      { id: "sh-east", wall: "E", startRatio: 0.28, endRatio: 0.72, label: "Rear Alley Window", shgcBase: 0.6 },
    ],
    furniture: [
      { id: "sh-d1", label: "Desk Row A", x: 0.14, y: 0.2, w: 0.34, h: 0.22, kind: "desk" },
      { id: "sh-d2", label: "Desk Row B", x: 0.14, y: 0.56, w: 0.34, h: 0.22, kind: "desk" },
      { id: "sh-meet", label: "Meeting", x: 0.56, y: 0.3, w: 0.24, h: 0.4, kind: "table" },
      { id: "sh-ac", label: "AC 18k BTU", x: 0.88, y: 0.35, w: 0.09, h: 0.26, kind: "ac" },
    ],
  },
  {
    id: "mahidol-classroom",
    nameEn: "University Classroom (Salaya)",
    nameTh: "ห้องเรียนมหาวิทยาลัย (ศาลายา)",
    tagEn: "Campus · 72 m²",
    tagTh: "อาคารเรียน · 72 ตร.ม.",
    areaSqm: 72,
    ceilingHeightM: 3.2,
    acCount: 2,
    acBtu: 24000,
    defaultCompassDeg: 350,
    defaultProvinceId: "nakhon-pathom",
    roomAspect: 1.65,
    windows: [
      { id: "mc-west-1", wall: "W", startRatio: 0.1, endRatio: 0.45, label: "West Glass Bay A", shgcBase: 0.74 },
      { id: "mc-west-2", wall: "W", startRatio: 0.55, endRatio: 0.9, label: "West Glass Bay B", shgcBase: 0.74 },
      { id: "mc-south", wall: "S", startRatio: 0.18, endRatio: 0.82, label: "Corridor Glazing", shgcBase: 0.66 },
    ],
    furniture: [
      { id: "mc-board", label: "Lectern", x: 0.42, y: 0.08, w: 0.2, h: 0.12, kind: "counter" },
      { id: "mc-d1", label: "Desks A", x: 0.16, y: 0.3, w: 0.28, h: 0.22, kind: "table" },
      { id: "mc-d2", label: "Desks B", x: 0.54, y: 0.3, w: 0.28, h: 0.22, kind: "table" },
      { id: "mc-d3", label: "Desks C", x: 0.16, y: 0.62, w: 0.28, h: 0.22, kind: "table" },
      { id: "mc-d4", label: "Desks D", x: 0.54, y: 0.62, w: 0.28, h: 0.22, kind: "table" },
      { id: "mc-ac1", label: "AC 1", x: 0.89, y: 0.24, w: 0.08, h: 0.2, kind: "ac" },
      { id: "mc-ac2", label: "AC 2", x: 0.89, y: 0.58, w: 0.08, h: 0.2, kind: "ac" },
    ],
  },
  {
    id: "street-cafe",
    nameEn: "Small Street-Side Café",
    nameTh: "คาเฟ่ริมถนนขนาดเล็ก",
    tagEn: "Retail · 44 m²",
    tagTh: "ร้านค้า · 44 ตร.ม.",
    areaSqm: 44,
    ceilingHeightM: 3.1,
    acCount: 2,
    acBtu: 18000,
    defaultCompassDeg: 10,
    defaultProvinceId: "chiang-mai",
    roomAspect: 1.5,
    windows: [
      { id: "sc-south-front", wall: "S", startRatio: 0.08, endRatio: 0.92, label: "Street Glass Storefront", shgcBase: 0.82 },
      { id: "sc-west-corner", wall: "W", startRatio: 0.2, endRatio: 0.8, label: "Corner Display Glass", shgcBase: 0.8 },
    ],
    furniture: [
      { id: "sc-bar", label: "Espresso Bar", x: 0.45, y: 0.1, w: 0.42, h: 0.2, kind: "counter" },
      { id: "sc-t1", label: "Table 1", x: 0.14, y: 0.44, w: 0.16, h: 0.18, kind: "table" },
      { id: "sc-t2", label: "Table 2", x: 0.4, y: 0.5, w: 0.16, h: 0.18, kind: "table" },
      { id: "sc-t3", label: "Table 3", x: 0.66, y: 0.46, w: 0.16, h: 0.18, kind: "table" },
      { id: "sc-ac", label: "AC ×2", x: 0.89, y: 0.36, w: 0.08, h: 0.24, kind: "ac" },
    ],
  },
  {
    id: "coworking-corner",
    nameEn: "Library / Co-Working Zone",
    nameTh: "ห้องสมุด / Co-Working",
    tagEn: "Public · 64 m²",
    tagTh: "พื้นที่ทำงาน · 64 ตร.ม.",
    areaSqm: 64,
    ceilingHeightM: 3.2,
    acCount: 2,
    acBtu: 18000,
    defaultCompassDeg: 340,
    defaultProvinceId: "chonburi",
    roomAspect: 1.55,
    windows: [
      { id: "cw-west", wall: "W", startRatio: 0.08, endRatio: 0.92, label: "Curtain Wall West", shgcBase: 0.8 },
      { id: "cw-south", wall: "S", startRatio: 0.15, endRatio: 0.85, label: "Curtain Wall South", shgcBase: 0.76 },
    ],
    furniture: [
      { id: "cw-t1", label: "Shared Table", x: 0.16, y: 0.2, w: 0.52, h: 0.22, kind: "table" },
      { id: "cw-t2", label: "Lounge", x: 0.18, y: 0.56, w: 0.4, h: 0.24, kind: "sofa" },
      { id: "cw-ac1", label: "AC 1", x: 0.89, y: 0.2, w: 0.08, h: 0.22, kind: "ac" },
      { id: "cw-ac2", label: "AC 2", x: 0.89, y: 0.56, w: 0.08, h: 0.22, kind: "ac" },
    ],
  },
];

function makeCurve(minT: number, maxT: number): number[] {
  // Smooth realistic Thai diurnal temperature profile peaking ~14:00–15:00
  const shape = [
    0.16, 0.11, 0.07, 0.03, 0.0, 0.02, 0.09, 0.22, 0.4, 0.58, 0.74, 0.86,
    0.93, 0.98, 1.0, 0.95, 0.83, 0.66, 0.49, 0.37, 0.28, 0.23, 0.19, 0.17,
  ];
  return shape.map((f) => Math.round((minT + (maxT - minT) * f) * 10) / 10);
}

export interface ProvinceGroup {
  regionEn: string;
  regionTh: string;
  provinces: ProvinceInfo[];
}

export const THAI_PROVINCE_GROUPS: ProvinceGroup[] = [
  {
    regionEn: "Central & Metro",
    regionTh: "ภาคกลางและปริมณฑล",
    provinces: [
      { id: "bangkok", nameEn: "Bangkok", nameTh: "กรุงเทพมหานคร", lat: 13.7563, lon: 100.5018, fallbackHourlyTemp: makeCurve(26.8, 38.3) },
      { id: "nakhon-pathom", nameEn: "Nakhon Pathom / Salaya", nameTh: "นครปฐม / ศาลายา", lat: 13.7946, lon: 100.3219, fallbackHourlyTemp: makeCurve(26.0, 38.2) },
      { id: "nonthaburi", nameEn: "Nonthaburi", nameTh: "นนทบุรี", lat: 13.8621, lon: 100.5144, fallbackHourlyTemp: makeCurve(26.6, 38.1) },
      { id: "samut-prakan", nameEn: "Samut Prakan", nameTh: "สมุทรปราการ", lat: 13.5991, lon: 100.5998, fallbackHourlyTemp: makeCurve(26.8, 37.5) },
      { id: "ayutthaya", nameEn: "Ayutthaya", nameTh: "พระนครศรีอยุธยา", lat: 14.3532, lon: 100.5689, fallbackHourlyTemp: makeCurve(25.8, 39.0) },
      { id: "hua-hin", nameEn: "Prachuap / Hua Hin", nameTh: "ประจวบคีรีขันธ์ / หัวหิน", lat: 12.5684, lon: 99.9577, fallbackHourlyTemp: makeCurve(26.2, 35.8) },
    ],
  },
  {
    regionEn: "East",
    regionTh: "ภาคตะวันออก",
    provinces: [
      { id: "chonburi", nameEn: "Chonburi / Pattaya", nameTh: "ชลบุรี / พัทยา", lat: 13.3611, lon: 100.9847, fallbackHourlyTemp: makeCurve(26.6, 36.2) },
      { id: "rayong", nameEn: "Rayong", nameTh: "ระยอง", lat: 12.6814, lon: 101.2816, fallbackHourlyTemp: makeCurve(26.3, 35.6) },
    ],
  },
  {
    regionEn: "North",
    regionTh: "ภาคเหนือ",
    provinces: [
      { id: "chiang-mai", nameEn: "Chiang Mai", nameTh: "เชียงใหม่", lat: 18.7883, lon: 98.9853, fallbackHourlyTemp: makeCurve(22.2, 37.6) },
      { id: "chiang-rai", nameEn: "Chiang Rai", nameTh: "เชียงราย", lat: 19.9105, lon: 99.8406, fallbackHourlyTemp: makeCurve(21.4, 36.8) },
      { id: "lampang", nameEn: "Lampang", nameTh: "ลำปาง", lat: 18.2888, lon: 99.4908, fallbackHourlyTemp: makeCurve(23.0, 39.8) },
      { id: "phitsanulok", nameEn: "Phitsanulok", nameTh: "พิษณุโลก", lat: 16.8211, lon: 100.2659, fallbackHourlyTemp: makeCurve(24.5, 39.2) },
    ],
  },
  {
    regionEn: "Northeast (Isan)",
    regionTh: "ภาคตะวันออกเฉียงเหนือ",
    provinces: [
      { id: "khon-kaen", nameEn: "Khon Kaen", nameTh: "ขอนแก่น", lat: 16.4322, lon: 102.8236, fallbackHourlyTemp: makeCurve(24.6, 38.9) },
      { id: "korat", nameEn: "Nakhon Ratchasima (Korat)", nameTh: "นครราชสีมา (โคราช)", lat: 14.9799, lon: 102.0978, fallbackHourlyTemp: makeCurve(24.4, 38.5) },
      { id: "ubon", nameEn: "Ubon Ratchathani", nameTh: "อุบลราชธานี", lat: 15.2287, lon: 104.8564, fallbackHourlyTemp: makeCurve(24.8, 39.1) },
      { id: "udon", nameEn: "Udon Thani", nameTh: "อุดรธานี", lat: 17.4138, lon: 102.7872, fallbackHourlyTemp: makeCurve(24.2, 39.3) },
    ],
  },
  {
    regionEn: "South",
    regionTh: "ภาคใต้",
    provinces: [
      { id: "phuket", nameEn: "Phuket", nameTh: "ภูเก็ต", lat: 7.8804, lon: 98.3923, fallbackHourlyTemp: makeCurve(26.7, 34.0) },
      { id: "hat-yai", nameEn: "Songkhla / Hat Yai", nameTh: "สงขลา / หาดใหญ่", lat: 7.0086, lon: 100.4747, fallbackHourlyTemp: makeCurve(25.8, 35.4) },
      { id: "surat-thani", nameEn: "Surat Thani", nameTh: "สุราษฎร์ธานี", lat: 9.1382, lon: 99.3215, fallbackHourlyTemp: makeCurve(25.4, 35.9) },
      { id: "krabi", nameEn: "Krabi", nameTh: "กระบี่", lat: 8.0863, lon: 98.9063, fallbackHourlyTemp: makeCurve(25.9, 34.8) },
    ],
  },
];

export const THAI_PROVINCES: ProvinceInfo[] = THAI_PROVINCE_GROUPS.flatMap(
  (g) => g.provinces
);

export function getPresetById(id: string): FloorPlanPreset {
  return THAI_PRESETS.find((p) => p.id === id) ?? THAI_PRESETS[0];
}

export function getProvinceById(id: string): ProvinceInfo {
  return THAI_PROVINCES.find((p) => p.id === id) ?? THAI_PROVINCES[0];
}
