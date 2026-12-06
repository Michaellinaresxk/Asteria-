import axios from 'axios';

import type { UserLocation } from '@/shared/types/location';

interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

export function normalizeLocations(data: GeocodingResponse): UserLocation[] {
  return (data.results ?? []).map((place) => ({
    latitude: place.latitude,
    longitude: place.longitude,
    label: [...new Set([place.name, place.admin1, place.country].filter(Boolean))].join(', '),
  }));
}

/** Search for city coordinates with Open-Meteo's keyless geocoding API. */
export async function searchLocations(query: string): Promise<UserLocation[]> {
  const name = query.trim();
  if (!name) return [];

  const { data } = await axios.get<GeocodingResponse>('https://geocoding-api.open-meteo.com/v1/search', {
    params: { name, count: 5, language: 'es', format: 'json' },
    timeout: 10000,
  });

  return normalizeLocations(data);
}
