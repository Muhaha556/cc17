import egatRaw from "@/data/egatData.json";
import type {
  CustomBillInput,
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

const EST_FILM_THB_PER_SQM = 950;
const EST_CURTAIN_THB_PER_SQM = 650;
const EST_AC_UPGRADE_CAPEX: Record<FloorPlanPreset["acBtu"], number> = {
  9000: 14500,
  12000: 16900,
  18000: 24500,
  24000: 31900,
};

export function getThailandSunPosition(hour: number): {
  elevationDeg: number;
  azimuthDeg: number;
} {
  const clamped = Math.max(0, Math.min(24, hour));
  if (clamped < 6 || clamped > 18.5) {
    return { elevationDeg: 0, azimuthDeg: clamped < 12 ? 85 : 275 };
  }
  const dayFraction = (clamped - 6) / 12.5;
  const elevationDeg = Math.max(0, Math.sin(dayFraction * Math.PI) * 76);
  const azimuthDeg = 82 + dayFraction * 196;
  return {
    elevationDeg: Math.round(elevationDeg * 10) / 10,
    azimuthDeg: Math.round(azimuthDeg * 10) / 10,
  };
}

function angularDiffDeg(a: number, b: number): number {
  return Math.abs((((a - b) % 360) + 540) % 360 - 180);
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

/**
 * Computes AC placement efficiency score based on distance from the hottest window wall.
 * - Mounted directly next to a hot glass wall (dist < 0.28): penalty (-8% cooling efficiency)
 * - Well-positioned across the room blowing toward heat zone (dist >= 0.6): bonus (+6%)
 * - Middle / neutral: 0%
 */
function evaluateAcPlacement(
  preset: FloorPlanPreset,
  analyses: WindowHeatAnalysis[]
): {
  scorePct: number;
  status: "optimal" | "neutral" | "hot_wall";
  note: string;
} {
  const acItems = preset.furniture.filter((f) => f.kind === "ac");
  if (acItems.length === 0) {
    return {
      scorePct: 0,
      status: "neutral",
      note: "No AC unit placed — add one to test placement",
    };
  }

  // Find hottest window (fallback to primary West window or first window)
  const hottest =
    [...analyses].sort((a, b) => b.solarGainKw - a.solarGainKw)[0] ?? null;
  const hotWin =
    preset.windows.find((w) => w.id === hottest?.windowId) ?? preset.windows[0];
  if (!hotWin) {
    return { scorePct: 0, status: "neutral", note: "Balanced room placement" };
  }

  const winMid = (hotWin.startRatio + hotWin.endRatio) / 2;
  const wx =
    hotWin.wall === "W" ? 0 : hotWin.wall === "E" ? 1 : winMid;
  const wy =
    hotWin.wall === "N" ? 0 : hotWin.wall === "S" ? 1 : winMid;

  let totalScore = 0;
  for (const ac of acItems) {
    const ax = ac.x + ac.w / 2;
    const ay = ac.y + ac.h / 2;
    const dist = Math.hypot(ax - wx, ay - wy);
    if (dist < 0.3) {
      totalScore -= 8;
    } else if (dist > 0.65) {
      totalScore += 6;
    } else if (dist > 0.45) {
      totalScore += 2;
    }
  }
  const avgPct = Math.round(totalScore / acItems.length);

  if (avgPct <= -4) {
    return {
      scorePct: avgPct,
      status: "hot_wall",
      note: `AC near hot ${hotWin.wall}-glass — loses ~${Math.abs(avgPct)}% efficiency`,
    };
  }
  if (avgPct >= 4) {
    return {
      scorePct: avgPct,
      status: "optimal",
      note: `AC opposite ${hotWin.wall}-glass — +${avgPct}% better airflow`,
    };
  }
  return {
    scorePct: avgPct,
    status: "neutral",
    note: "Standard AC placement — drag to optimize!",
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
  const verticalFacadeFactor =
    elevationDeg > 0 ? Math.max(0.28, Math.cos((elevationDeg * Math.PI) / 180) * 1.15) : 0;

  let filmFactor = 1.0;
  let curtainFactor = 1.0;
  if (applyMitigations) {
    if (mitigations.uvFilm) filmFactor = 0.48;
    if (mitigations.blackoutCurtains) curtainFactor = 0.6;
  }

  const roomHeight = Math.sqrt(preset.areaSqm / preset.roomAspect);
  const roomWidth = roomHeight * preset.roomAspect;

  let totalKw = 0;
  const analyses: WindowHeatAnalysis[] = preset.windows.map((win) => {
    const wallLength = win.wall === "N" || win.wall === "S" ? roomWidth : roomHeight;
    const windowAreaSqm =
      wallLength * Math.max(0.15, win.endRatio - win.startRatio) * (preset.ceilingHeightM * 0.72);
    const effectiveFacingDeg = (WALL_BASE_AZIMUTH[win.wall] + compassDeg + 360) % 360;
    const angleDelta = angularDiffDeg(effectiveFacingDeg, azimuthDeg);

    const beamIncidence =
      elevationDeg > 0 ? Math.max(0, Math.cos((angleDelta * Math.PI) / 180)) : 0;
    const diffuse = elevationDeg > 0 ? 0.14 * directSunPower : 0;
    const intensity = Math.min(1, beamIncidence * verticalFacadeFactor + diffuse);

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
  mitigations: MitigationState,
  customBill?: CustomBillInput
): SimulationMetrics {
  const tariff =
    customBill && customBill.tariffThbPerKwh > 0
      ? customBill.tariffThbPerKwh
      : EGAT_TARIFF_THB_PER_KWH;

  const { elevationDeg, azimuthDeg } = getThailandSunPosition(activeHour);
  const { baselineWatt, label5Watt, matchedUpgrade } = findEgatAcWatts(preset.acBtu);

  const hourIdx = Math.min(23, Math.max(0, Math.floor(activeHour)));
  const activeAmbientTempC = forecast.hourlyTempC[hourIdx] ?? 35;

  const beforeWin = computeWindowAnalyses(preset, compassDeg, activeHour, mitigations, false);
  const afterWin = computeWindowAnalyses(preset, compassDeg, activeHour, mitigations, true);

  // AC count scales with user-added AC units on the floor plan if any exist!
  const canvasAcCount = preset.furniture.filter((f) => f.kind === "ac").length;
  const effectiveAcCount = canvasAcCount > 0 ? canvasAcCount : preset.acCount;

  // AC placement efficiency multiplier (drag AC opposite hot glazing to improve!)
  const acPlace = evaluateAcPlacement(preset, beforeWin.analyses);
  const acPlaceMultiplier = Math.max(0.9, Math.min(1.12, 1 - acPlace.scorePct / 100));

  const roomScale = Math.max(0.7, preset.areaSqm / 30);
  const envelopeHeatBeforeC =
    (activeAmbientTempC - 26) * 0.28 + (beforeWin.totalKw / roomScale) * 2.1;
  const envelopeHeatAfterC =
    (activeAmbientTempC - 26) * 0.24 +
    (afterWin.totalKw / roomScale) * 2.1 -
    (mitigations.smartPreCooling && activeHour >= 13 && activeHour <= 16 ? 1.4 : 0) -
    (acPlace.status === "optimal" ? 0.3 : acPlace.status === "hot_wall" ? -0.4 : 0);

  const indoorTempBeforeC = Math.round(Math.max(24.5, 25.2 + envelopeHeatBeforeC) * 10) / 10;
  const indoorTempAfterC = Math.round(Math.max(23.5, 25.0 + envelopeHeatAfterC) * 10) / 10;

  const baseAcKwTotal = (baselineWatt * effectiveAcCount) / 1000;
  const label5AcKwTotal = (label5Watt * effectiveAcCount) / 1000;
  const fanKwTotal = (EGAT_FAN_WATT * effectiveAcCount) / 1000;
  const copThermalToElec = 0.34;

  let rawDailyKwhBefore = 0;
  let rawDailyKwhAfter = 0;
  let rawDailySunWasteKwh = 0;

  const rawPoints = Array.from({ length: 24 }, (_, h) => {
    const tempC = forecast.hourlyTempC[h] ?? 30;
    const isPeakZone = h >= 13 && h <= 16;

    const occFactor =
      h >= 0 && h < 6 ? 0.52 : h >= 6 && h < 9 ? 0.65 : h >= 9 && h < 13 ? 0.85 : h >= 13 && h <= 16 ? 1.0 : h >= 17 && h <= 21 ? 0.88 : 0.62;
    const tempStress = Math.max(0.7, 1 + (tempC - 29) * 0.055);

    const bSolarKw = computeWindowAnalyses(preset, compassDeg, h, mitigations, false).totalKw;
    const aSolarKw = computeWindowAnalyses(preset, compassDeg, h, mitigations, true).totalKw;

    const solarLoadBefore = bSolarKw * copThermalToElec;
    const beforeKw = Math.max(0.18, baseAcKwTotal * occFactor * tempStress + solarLoadBefore);

    const activeAcKw = mitigations.label5Inverter ? label5AcKwTotal : baseAcKwTotal;
    let scheduleMultiplier = 1.0;
    let extraFanKw = 0;

    if (mitigations.smartPreCooling) {
      if (h >= 11 && h < 13) {
        scheduleMultiplier = 1.12;
      } else if (h >= 13 && h <= 16) {
        scheduleMultiplier = 0.68;
        extraFanKw = fanKwTotal;
      } else if (h >= 17 && h <= 18) {
        scheduleMultiplier = 0.94;
      }
    }

    const afterKw = Math.max(
      0.12,
      (activeAcKw * occFactor * tempStress * scheduleMultiplier +
        aSolarKw * copThermalToElec) *
        acPlaceMultiplier +
        extraFanKw
    );

    rawDailyKwhBefore += beforeKw;
    rawDailyKwhAfter += afterKw;
    rawDailySunWasteKwh += solarLoadBefore;

    return { h, tempC, beforeKw, afterKw, isPeakZone };
  });

  // Optional user-entered Monthly Bill (THB) or Monthly kWh calibration!
  let billScaleFactor = 1.0;
  let usedCustomBill = false;
  if (customBill && customBill.value !== null && customBill.value > 0) {
    const targetDailyKwh =
      customBill.mode === "monthly_kwh"
        ? customBill.value / 30
        : customBill.mode === "monthly_thb"
        ? customBill.value / tariff / 30
        : 0;
    if (targetDailyKwh > 0 && rawDailyKwhBefore > 0) {
      billScaleFactor = targetDailyKwh / rawDailyKwhBefore;
      usedCustomBill = true;
    }
  }

  let peakBeforeKw = 0;
  let peakAfterKw = 0;
  const hourlyCurve: HourlyDemandPoint[] = rawPoints.map((pt) => {
    const beforeKw = Math.round(pt.beforeKw * billScaleFactor * 100) / 100;
    const afterKw = Math.round(pt.afterKw * billScaleFactor * 100) / 100;
    if (pt.isPeakZone) {
      peakBeforeKw = Math.max(peakBeforeKw, beforeKw);
      peakAfterKw = Math.max(peakAfterKw, afterKw);
    }
    return {
      hour: pt.h,
      label: `${String(pt.h).padStart(2, "0")}:00`,
      tempC: Math.round(pt.tempC * 10) / 10,
      beforeKw,
      afterKw,
      isPeakZone: pt.isPeakZone,
    };
  });

  const dailyKwhBefore = Math.round(rawDailyKwhBefore * billScaleFactor * 10) / 10;
  const dailyKwhAfter = Math.round(rawDailyKwhAfter * billScaleFactor * 10) / 10;
  const dailyThbBefore = Math.round(dailyKwhBefore * tariff);
  const dailyThbAfter = Math.round(dailyKwhAfter * tariff);

  const monthlyKwhBefore = Math.round(dailyKwhBefore * 30);
  const monthlyKwhAfter = Math.round(dailyKwhAfter * 30);
  const monthlyThbBefore = Math.round(monthlyKwhBefore * tariff);
  const monthlyThbAfter = Math.round(monthlyKwhAfter * tariff);

  const annualKwhBefore = Math.round(dailyKwhBefore * 330);
  const annualKwhAfter = Math.round(dailyKwhAfter * 330);
  const kwhSavedPerYear = Math.max(0, annualKwhBefore - annualKwhAfter);
  const annualThbBefore = Math.round(annualKwhBefore * tariff);
  const annualThbAfter = Math.round(annualKwhAfter * tariff);
  const thbSavedPerYear = Math.max(0, annualThbBefore - annualThbAfter);
  const thbSavedPerMonth = Math.round(thbSavedPerYear / 12);

  const annualCo2BeforeKg = Math.round(annualKwhBefore * EGAT_CO2_KG_PER_KWH);
  const annualCo2AfterKg = Math.round(annualKwhAfter * EGAT_CO2_KG_PER_KWH);
  const co2KgSavedPerYear = Math.max(0, annualCo2BeforeKg - annualCo2AfterKg);
  const treesEquivalent = Math.round(co2KgSavedPerYear / 21);

  const sunHeatWasteThbPerMonth = Math.round(
    rawDailySunWasteKwh * billScaleFactor * 30 * tariff
  );

  const peakDemandShavedKw = Math.max(0, Math.round((peakBeforeKw - peakAfterKw) * 100) / 100);
  const peakReductionPct =
    peakBeforeKw > 0 ? Math.max(0, Math.round((peakDemandShavedKw / peakBeforeKw) * 100)) : 0;

  const totalWindowSqm = preset.windows.reduce((acc, w) => {
    const h = Math.sqrt(preset.areaSqm / preset.roomAspect);
    const width = h * preset.roomAspect;
    const len = w.wall === "N" || w.wall === "S" ? width : h;
    return acc + len * (w.endRatio - w.startRatio) * (preset.ceilingHeightM * 0.72);
  }, 0);

  const upgradeCapexThb =
    (mitigations.uvFilm ? Math.round(totalWindowSqm * EST_FILM_THB_PER_SQM) : 0) +
    (mitigations.blackoutCurtains ? Math.round(totalWindowSqm * EST_CURTAIN_THB_PER_SQM) : 0) +
    (mitigations.label5Inverter ? EST_AC_UPGRADE_CAPEX[preset.acBtu] * effectiveAcCount : 0);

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
      intensity: beforeWin.analyses[idx]?.intensity ?? a.intensity,
    })),
    hourlyCurve,
    peakDemandBeforeKw: Math.round(peakBeforeKw * 100) / 100,
    peakDemandAfterKw: Math.round(peakAfterKw * 100) / 100,
    peakDemandShavedKw,
    peakReductionPct,
    dailyKwhBefore,
    dailyKwhAfter,
    dailyThbBefore,
    dailyThbAfter,
    monthlyKwhBefore,
    monthlyKwhAfter,
    monthlyThbBefore,
    monthlyThbAfter,
    annualThbBefore,
    annualThbAfter,
    annualCo2BeforeKg,
    annualCo2AfterKg,
    sunHeatWasteThbPerMonth,
    usedCustomBill,
    tariffUsedThbPerKwh: tariff,
    acPlacementScorePct: acPlace.scorePct,
    acPlacementStatus: acPlace.status,
    acPlacementNote: acPlace.note,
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
