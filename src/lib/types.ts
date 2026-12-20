export type Language = "en" | "th";

export type WallSide = "N" | "E" | "S" | "W";

export interface WindowSegment {
  id: string;
  wall: WallSide;
  startRatio: number; // 0..1 along that wall
  endRatio: number;   // 0..1 along that wall
  label: string;
  shgcBase: number;   // Solar Heat Gain Coefficient (0.3–0.85)
}

export interface RoomFurniture {
  id: string;
  label: string;
  x: number; // 0..1 normalized inside room
  y: number;
  w: number;
  h: number;
  kind: "bed" | "sofa" | "desk" | "table" | "ac" | "counter" | "wardrobe";
}

export interface CustomBillInput {
  mode: "auto" | "monthly_thb" | "monthly_kwh";
  value: number | null;
  tariffThbPerKwh: number;
}

export interface FloorPlanPreset {
  id: string;
  nameEn: string;
  nameTh: string;
  tagEn: string;
  tagTh: string;
  areaSqm: number;
  ceilingHeightM: number;
  acCount: number;
  acBtu: 9000 | 12000 | 18000 | 24000;
  defaultCompassDeg: number; // 0 = North up, rotates building clockwise
  defaultProvinceId: string;
  roomAspect: number; // width / height
  windows: WindowSegment[];
  furniture: RoomFurniture[];
  isCustomCv?: boolean;
  customImageUrl?: string;
}

export interface MitigationState {
  uvFilm: boolean;         // UV / Heat-Rejection Window Film
  blackoutCurtains: boolean; // Blackout Curtains / Exterior Shading
  label5Inverter: boolean; // EGAT Label No. 5 (5-Star Inverter) upgrade
  smartPreCooling: boolean; // Pre-cool before 13:00, shift to 26°C + fan 13:00–16:00
}

export interface ProvinceInfo {
  id: string;
  nameEn: string;
  nameTh: string;
  lat: number;
  lon: number;
  fallbackHourlyTemp: number[]; // 24 values (00:00..23:00)
}

export interface WeatherForecast {
  provinceId: string;
  source: "open-meteo" | "offline-fallback";
  dateLabel: string;
  hourlyTempC: number[]; // 24 values
  peakTempC: number;
  peakHour: number;
}

export interface WindowHeatAnalysis {
  windowId: string;
  wall: WallSide;
  effectiveFacingDeg: number;
  intensity: number; // 0..1 direct solar intensity right now
  solarGainKw: number;
  isHotNow: boolean;
}

export interface HourlyDemandPoint {
  hour: number;
  label: string;
  tempC: number;
  beforeKw: number;
  afterKw: number;
  isPeakZone: boolean;
}

export interface EgatAcUpgrade {
  currentOption: string;
  label5Model: string;
  wattEach: number;
  sampleCount: number;
  avgKwhYearNow: number;
  avgKwhYearSaving: number;
  avgBahtYearSaving: number;
  avgCo2YearSaving: number;
}

export interface SimulationMetrics {
  sunElevationDeg: number;
  sunAzimuthDeg: number;
  activeAmbientTempC: number;
  indoorTempBeforeC: number;
  indoorTempAfterC: number;
  totalSolarGainBeforeKw: number;
  totalSolarGainAfterKw: number;
  windowAnalyses: WindowHeatAnalysis[];
  hourlyCurve: HourlyDemandPoint[];
  peakDemandBeforeKw: number;
  peakDemandAfterKw: number;
  peakDemandShavedKw: number;
  peakReductionPct: number;
  // Always-visible Baseline ("Before") & After comparisons
  dailyKwhBefore: number;
  dailyKwhAfter: number;
  dailyThbBefore: number;
  dailyThbAfter: number;
  monthlyKwhBefore: number;
  monthlyKwhAfter: number;
  monthlyThbBefore: number;
  monthlyThbAfter: number;
  annualThbBefore: number;
  annualThbAfter: number;
  annualCo2BeforeKg: number;
  annualCo2AfterKg: number;
  sunHeatWasteThbPerMonth: number;
  usedCustomBill: boolean;
  tariffUsedThbPerKwh: number;
  acPlacementScorePct: number; // positive = good efficiency, negative = penalty near hot glass
  acPlacementStatus: "optimal" | "neutral" | "hot_wall";
  acPlacementNote: string;
  kwhSavedPerYear: number;
  thbSavedPerMonth: number;
  thbSavedPerYear: number;
  co2KgSavedPerYear: number;
  treesEquivalent: number;
  upgradeCapexThb: number;
  paybackYears: number | null;
  matchedUpgrade: EgatAcUpgrade;
  baselineAcWatt: number;
  label5AcWatt: number;
}

export interface CvDetectionResult {
  imageWidth: number;
  imageHeight: number;
  edgeDensity: number;
  looksLikePhoto: boolean;
  bounds: { x: number; y: number; w: number; h: number }; // 0..1 normalized
  detectedWalls: Record<WallSide, number>; // edge strength score 0..1
  detectedWindows: WindowSegment[];
  summary: string;
  previewDataUrl: string;
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Array<{ label: string; url?: string; file?: string }>;
  timestamp: string;
  engineMode?: "llm" | "local-egat";
}
