import egatRaw from "@/data/egatData.json";
import type {
  EgatAcUpgrade,
  FloorPlanPreset,
  HourlyDemandPoint,
  MitigationState,
  SimulationMetrics,
  WallSide,
  WeatherForecast,
  WindowHeatAnalysis,
} from "@/lib/types";

export const EGAT_DATA = egatRaw;
export const EGAT_CO2_KG_PER_KWH = egatRaw.gridEmissionFactor.value; // 0.475 kgCO2eq/kWh (idea3)
export const EGAT_TARIFF_THB_PER_KWH = egatRaw.referenceTariff.value; // 5.0 THB/kWh (idea3)
export const EGAT_FAN_WATT = egatRaw.fanWatt || 40; // idea3

const WALL_BASE_AZIMUTH: Record<WallSide, number> = {
  N: 0,
  E: 90,
  S: 180,
  W: 270,
};

// Typical Thai retail capex estimates (clearly disclosed as demo estimates — EGAT CSVs do not include retail prices)
const EST_FILM_THB_PER_SQM = 950;
const EST_CURTAIN_THB_PER_SQM = 650;
const EST_AC_UPGRADE_CAPEX: Record<FloorPlanPreset["acBtu"], number> = {
  9000: 14500,
  12000: 16900,
  18000: 24500,
  24000: 31900,
};

/**
 * Returns realistic Thailand solar path (~13.7°N, peak afternoon summer equinox-ish).
 * Azimuth: 90° = East (06:00), 180° = South (12:00), 270° = West (18:00).
 */
export function getThailandSunPosition(hour: number): {
  elevationDeg: number;
  azimuthDeg: number;
} {
  const clamped = Math.max(0, Math.min(24, hour));
  if (clamped < 6 || clamped > 18.5) {
    return { elevationDeg: 0, azimuthDeg: clamped < 12 ? 85 : 275 };
  }
  const dayFraction = (clamped - 6) / 12.5; // 0..1 across daylight
  const elevationDeg = Math.max(0, Math.sin(dayFraction * Math.PI) * 76);
  // Slight southern tilt at noon for realistic Thai building facade exposure
  const azimuthDeg = 82 + dayFraction * 196; // 82° (E) -> 180° (S) -> 278° (W)
  return {
    elevationDeg: Math.round(elevationDeg * 10) / 10,
    azimuthDeg: Math.round(azimuthDeg * 10) / 10,
  };
}

function angularDiffDeg(a: number, b: number): number {
  const diff = Math.abs((((a - b) % 360) + 540) % 360 - 180);
  return diff;
}

export function findEgatAcWatts(btu: FloorPlanPreset["acBtu"]): {
  baselineWatt: number;
  label5Watt: number;
  matchedUpgrade: EgatAcUpgrade;
} {
  const btuPrefix = `${btu} BTU`;
  const options = egatRaw.acOptions as Array<{ option: string; watt: number }>;

  const fixedRow =
    options.find((o) => o.option === `${btuPrefix} Fixed Speed ไม่มีดาว`) ??
    options.find((o) => o.option.startsWith(btuPrefix) && o.option.includes("ไม่มีดาว"));

  const fiveStarRow =
    options.find((o) => o.option === `${btuPrefix} Inverter เบอร์ 5 5 ดาว`) ??
    options.find((o) => o.option.startsWith(btuPrefix) && o.option.includes("5 ดาว"));

  const upgrades = egatRaw.acUpgrades as EgatAcUpgrade[];
  const matchedUpgrade =
    upgrades.find(
      (u) =>
        u.currentOption.startsWith(btuPrefix) &&
        u.currentOption.includes("Fixed Speed")
    ) ??
    upgrades.find((u) => u.currentOption.startsWith(btuPrefix)) ??
    upgrades[0];

  return {
    baselineWatt: fixedRow ? fixedRow.watt : matchedUpgrade.wattEach,
    label5Watt: fiveStarRow ? fiveStarRow.watt : Math.round(matchedUpgrade.wattEach * 0.56),
    matchedUpgrade,
  };
}

function computeWindowAnalyses(
  preset: FloorPlanPreset,
  compassDeg: number,
  hour: number,
  mitigations: MitigationState,
  applyMitigations: boolean
): { analyses: WindowHeatAnalysis[]; totalKw: number } {
  const { elevationDeg, azimuthDeg } = getThailandSunPosition(hour);
  const directSunPower = elevationDeg > 0 ? Math.sin((elevationDeg * Math.PI) / 180) : 0;
  // Low afternoon western angle hits vertical glazing much harder than high noon sun!
  const verticalFacadeFactor =
    elevationDeg > 0 ? Math.max(0.28, Math.cos((elevationDeg * Math.PI) / 180) * 1.15) : 0;

  let filmFactor = 1.0;
  let curtainFactor = 1.0;
  if (applyMitigations) {
    if (mitigations.uvFilm) filmFactor = 0.48; // Blocks ~52% solar heat gain
    if (mitigations.blackoutCurtains) curtainFactor = 0.6; // Cuts ~40% direct window load
  }

  // Approximate wall perimeter length from areaSqm & aspect ratio
  const roomHeight = Math.sqrt(preset.areaSqm / preset.roomAspect);
  const roomWidth = roomHeight * preset.roomAspect;

  let totalKw = 0;
  const analyses: WindowHeatAnalysis[] = preset.windows.map((win) => {
    const wallLength = win.wall === "N" || win.wall === "S" ? roomWidth : roomHeight;
    const windowAreaSqm =
      wallLength * Math.max(0.15, win.endRatio - win.startRatio) * (preset.ceilingHeightM * 0.72);
    const effectiveFacingDeg = (WALL_BASE_AZIMUTH[win.wall] + compassDeg + 360) % 360;
    const angleDelta = angularDiffDeg(effectiveFacingDeg, azimuthDeg);

    // Direct beam cosine incidence + small diffuse sky heat
    const beamIncidence =
      elevationDeg > 0 ? Math.max(0, Math.cos((angleDelta * Math.PI) / 180)) : 0;
    const diffuse = elevationDeg > 0 ? 0.14 * directSunPower : 0;
    const intensity = Math.min(1, beamIncidence * verticalFacadeFactor + diffuse);

    // Solar irradiance max ~0.82 kW/m² peak Thailand facade
    const solarGainKw =
      windowAreaSqm * 0.82 * intensity * win.shgcBase * filmFactor * curtainFactor;
    totalKw += solarGainKw;

    return {
      windowId: win.id,
      wall: win.wall,
      effectiveFacingDeg,
      intensity: Math.round(intensity * 100) / 100,
      solarGainKw: Math.round(solarGainKw * 100) / 100,
      isHotNow: intensity >= 0.45,
    };
  });

  return { analyses, totalKw: Math.round(totalKw * 100) / 100 };
}

export function simulateSunTrap(
  preset: FloorPlanPreset,
  compassDeg: number,
  activeHour: number,
  forecast: WeatherForecast,
  mitigations: MitigationState
): SimulationMetrics {
  const { elevationDeg, azimuthDeg } = getThailandSunPosition(activeHour);
  const { baselineWatt, label5Watt, matchedUpgrade } = findEgatAcWatts(preset.acBtu);

  const hourIdx = Math.min(23, Math.max(0, Math.floor(activeHour)));
  const activeAmbientTempC = forecast.hourlyTempC[hourIdx] ?? 35;

  const beforeWin = computeWindowAnalyses(preset, compassDeg, activeHour, mitigations, false);
  const afterWin = computeWindowAnalyses(preset, compassDeg, activeHour, mitigations, true);

  // Indoor operative temperature estimate (solar trap + envelope rise above comfort)
  const roomScale = Math.max(0.7, preset.areaSqm / 30);
  const envelopeHeatBeforeC = (activeAmbientTempC - 26) * 0.28 + (beforeWin.totalKw / roomScale) * 2.1;
  const envelopeHeatAfterC =
    (activeAmbientTempC - 26) * 0.24 +
    (afterWin.totalKw / roomScale) * 2.1 -
    (mitigations.smartPreCooling && activeHour >= 13 && activeHour <= 16 ? 1.4 : 0);

  const indoorTempBeforeC = Math.round(Math.max(24.5, 25.2 + envelopeHeatBeforeC) * 10) / 10;
  const indoorTempAfterC = Math.round(Math.max(23.5, 25.0 + envelopeHeatAfterC) * 10) / 10;

  // Compute 24-hour Before vs After electricity curve (kW)
  const baseAcKwTotal = (baselineWatt * preset.acCount) / 1000;
  const label5AcKwTotal = (label5Watt * preset.acCount) / 1000;
  const fanKwTotal = (EGAT_FAN_WATT * preset.acCount) / 1000;
  const copThermalToElec = 0.34; // Electrical load added per kW of solar heat entering room

  let peakBeforeKw = 0;
  let peakAfterKw = 0;
  let dailyKwhBefore = 0;
  let dailyKwhAfter = 0;

  const hourlyCurve: HourlyDemandPoint[] = Array.from({ length: 24 }, (_, h) => {
    const tempC = forecast.hourlyTempC[h] ?? 30;
    const isPeakZone = h >= 13 && h <= 16;

    // Occupancy/AC usage pattern (daytime heavy + night baseline)
    const occFactor =
      h >= 0 && h < 6 ? 0.52 : h >= 6 && h < 9 ? 0.65 : h >= 9 && h < 13 ? 0.85 : h >= 13 && h <= 16 ? 1.0 : h >= 17 && h <= 21 ? 0.88 : 0.62;
    const tempStress = Math.max(0.7, 1 + (tempC - 29) * 0.055);

    const bSolarKw = computeWindowAnalyses(preset, compassDeg, h, mitigations, false).totalKw;
    const aSolarKw = computeWindowAnalyses(preset, compassDeg, h, mitigations, true).totalKw;

    const beforeKw = Math.max(
      0.18,
      baseAcKwTotal * occFactor * tempStress + bSolarKw * copThermalToElec
    );

    const activeAcKw = mitigations.label5Inverter ? label5AcKwTotal : baseAcKwTotal;
    let scheduleMultiplier = 1.0;
    let extraFanKw = 0;

    if (mitigations.smartPreCooling) {
      if (h >= 11 && h < 13) {
        scheduleMultiplier = 1.12; // Slight intentional pre-cool boost before peak
      } else if (h >= 13 && h <= 16) {
        scheduleMultiplier = 0.68; // Raise setpoint to 26°C + fan during EGAT peak!
        extraFanKw = fanKwTotal;
      } else if (h >= 17 && h <= 18) {
        scheduleMultiplier = 0.94;
      }
    }

    const afterKw = Math.max(
      0.12,
      activeAcKw * occFactor * tempStress * scheduleMultiplier +
        aSolarKw * copThermalToElec +
        extraFanKw
    );

    if (isPeakZone) {
      peakBeforeKw = Math.max(peakBeforeKw, beforeKw);
      peakAfterKw = Math.max(peakAfterKw, afterKw);
    }

    dailyKwhBefore += beforeKw;
    dailyKwhAfter += afterKw;

    return {
      hour: h,
      label: `${String(h).padStart(2, "0")}:00`,
      tempC: Math.round(tempC * 10) / 10,
      beforeKw: Math.round(beforeKw * 100) / 100,
      afterKw: Math.round(afterKw * 100) / 100,
      isPeakZone,
    };
  });

  const kwhSavedPerYear = Math.max(0, Math.round((dailyKwhBefore - dailyKwhAfter) * 330)); // 330 cooling days/yr Thailand
  const thbSavedPerYear = Math.round(kwhSavedPerYear * EGAT_TARIFF_THB_PER_KWH);
  const thbSavedPerMonth = Math.round(thbSavedPerYear / 12);
  const co2KgSavedPerYear = Math.round(kwhSavedPerYear * EGAT_CO2_KG_PER_KWH);
  const treesEquivalent = Math.round(co2KgSavedPerYear / 21); // ~21 kg CO2/tree/year conservative estimate

  const peakDemandShavedKw = Math.max(0, Math.round((peakBeforeKw - peakAfterKw) * 100) / 100);
  const peakReductionPct =
    peakBeforeKw > 0 ? Math.max(0, Math.round((peakDemandShavedKw / peakBeforeKw) * 100)) : 0;

  // Estimate glass area for film/curtain capex
  const totalWindowSqm = preset.windows.reduce((acc, w) => {
    const h = Math.sqrt(preset.areaSqm / preset.roomAspect);
    const width = h * preset.roomAspect;
    const len = w.wall === "N" || w.wall === "S" ? width : h;
    return acc + len * (w.endRatio - w.startRatio) * (preset.ceilingHeightM * 0.72);
  }, 0);

  const upgradeCapexThb =
    (mitigations.uvFilm ? Math.round(totalWindowSqm * EST_FILM_THB_PER_SQM) : 0) +
    (mitigations.blackoutCurtains ? Math.round(totalWindowSqm * EST_CURTAIN_THB_PER_SQM) : 0) +
    (mitigations.label5Inverter ? EST_AC_UPGRADE_CAPEX[preset.acBtu] * preset.acCount : 0);

  const paybackYears =
    upgradeCapexThb === 0
      ? 0
      : thbSavedPerYear > 0
      ? Math.round((upgradeCapexThb / thbSavedPerYear) * 10) / 10
      : null;

  return {
    sunElevationDeg: elevationDeg,
    sunAzimuthDeg: azimuthDeg,
    activeAmbientTempC: Math.round(activeAmbientTempC * 10) / 10,
    indoorTempBeforeC,
    indoorTempAfterC,
    totalSolarGainBeforeKw: beforeWin.totalKw,
    totalSolarGainAfterKw: afterWin.totalKw,
    windowAnalyses: afterWin.analyses.map((a, idx) => ({
      ...a,
      // Keep baseline intensity for directional sun ray visibility while reflecting mitigated heat gain
      intensity: beforeWin.analyses[idx]?.intensity ?? a.intensity,
    })),
    hourlyCurve,
    peakDemandBeforeKw: Math.round(peakBeforeKw * 100) / 100,
    peakDemandAfterKw: Math.round(peakAfterKw * 100) / 100,
    peakDemandShavedKw,
    peakReductionPct,
    kwhSavedPerYear,
    thbSavedPerMonth,
    thbSavedPerYear,
    co2KgSavedPerYear,
    treesEquivalent,
    upgradeCapexThb,
    paybackYears,
    matchedUpgrade,
    baselineAcWatt: baselineWatt,
    label5AcWatt: label5Watt,
  };
}
