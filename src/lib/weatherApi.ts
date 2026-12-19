import { getProvinceById } from "@/data/presets";
import type { WeatherForecast } from "@/lib/types";

/**
 * Fetches today's hourly temperature forecast from the free Open-Meteo API
 * (no API key required). Falls back gracefully to realistic Thai seasonal data
 * so the hackathon demo never breaks offline.
 */
export async function fetchProvinceHeatForecast(
  provinceId: string
): Promise<WeatherForecast> {
  const province = getProvinceById(provinceId);

  const buildFallback = (): WeatherForecast => {
    const temps = province.fallbackHourlyTemp;
    let peakTempC = -99;
    let peakHour = 14;
    temps.forEach((t, h) => {
      if (t > peakTempC) {
        peakTempC = t;
        peakHour = h;
      }
    });
    return {
      provinceId: province.id,
      source: "offline-fallback",
      dateLabel: "Typical Thai Hot-Season Profile",
      hourlyTempC: temps,
      peakTempC,
      peakHour,
    };
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${province.lat}&longitude=${province.lon}&hourly=temperature_2m&timezone=Asia%2FBangkok&forecast_days=1`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) return buildFallback();
    const data = (await res.json()) as {
      hourly?: { temperature_2m?: number[]; time?: string[] };
    };
    const temps = data.hourly?.temperature_2m?.slice(0, 24);
    if (!temps || temps.length < 24) return buildFallback();

    let peakTempC = -99;
    let peakHour = 14;
    temps.forEach((t, h) => {
      if (t > peakTempC) {
        peakTempC = t;
        peakHour = h;
      }
    });

    const dateRaw = data.hourly?.time?.[0]?.slice(0, 10) ?? "Today";
    return {
      provinceId: province.id,
      source: "open-meteo",
      dateLabel: dateRaw,
      hourlyTempC: temps,
      peakTempC: Math.round(peakTempC * 10) / 10,
      peakHour,
    };
  } catch {
    return buildFallback();
  }
}
