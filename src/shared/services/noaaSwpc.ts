import axios from 'axios';

import type { AuroraForecast, KIndexReading } from '@/shared/types/spaceWeather';

const K_INDEX_URL = 'https://services.swpc.noaa.gov/json/planetary_k_index_1m.json';
const AURORA_URL = 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json';

interface RawKpReading {
  time_tag: string;
  kp_index: number;
  estimated_kp: number;
  kp: string;
}

interface RawAuroraForecast {
  'Observation Time': string;
  'Forecast Time': string;
  coordinates: number[][];
}

export function normalizeKIndex(readings: RawKpReading[]): KIndexReading[] {
  return readings.map((reading) => ({
    time: reading.time_tag,
    kp: Number.isFinite(reading.estimated_kp) ? reading.estimated_kp : reading.kp_index,
  }));
}

/**
 * OVATION is a 1-degree grid ordered by longitude (0-359), then latitude (-90..90).
 * The observer is snapped to the nearest cell.
 */
export function nearestAuroraProbability(
  forecast: RawAuroraForecast,
  latitude: number,
  longitude: number,
): AuroraForecast {
  const lon = ((Math.round(longitude) % 360) + 360) % 360;
  const lat = Math.max(-90, Math.min(90, Math.round(latitude)));
  const point = forecast.coordinates[lon * 181 + (lat + 90)];

  return {
    observationTime: forecast['Observation Time'],
    forecastTime: forecast['Forecast Time'],
    latitude: lat,
    longitude: lon,
    probability: point?.[2] ?? 0,
  };
}

let cachedRaw: { data: RawAuroraForecast; at: number } | null = null;

export async function getPlanetaryKIndex(limit = 180): Promise<KIndexReading[]> {
  const { data } = await axios.get<RawKpReading[]>(K_INDEX_URL, { timeout: 10000 });
  return normalizeKIndex(Array.isArray(data) ? data : []).slice(-limit);
}

/** Aurora probability for the observer's location; the raw grid is cached for 15 minutes. */
export async function getAuroraForecast(latitude: number, longitude: number): Promise<AuroraForecast> {
  if (!cachedRaw || Date.now() - cachedRaw.at >= 15 * 60_000) {
    const { data } = await axios.get<RawAuroraForecast>(AURORA_URL, { timeout: 15000 });
    cachedRaw = { data, at: Date.now() };
  }

  return nearestAuroraProbability(cachedRaw.data, latitude, longitude);
}
