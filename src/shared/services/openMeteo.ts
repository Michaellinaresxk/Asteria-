import axios from 'axios';

import type { CloudCover } from '@/shared/types/spaceWeather';

interface RawCurrentWeather {
  current?: { time: string; cloud_cover: number };
}

export function normalizeCloudCover(data: RawCurrentWeather): CloudCover {
  return {
    time: data.current?.time ?? '',
    cloudCover: data.current?.cloud_cover ?? 0,
  };
}

/** Current cloud cover at the observer's location. No API key required. */
export async function getCloudCover(latitude: number, longitude: number): Promise<CloudCover> {
  const { data } = await axios.get<RawCurrentWeather>('https://api.open-meteo.com/v1/forecast', {
    params: {
      latitude,
      longitude,
      current: 'cloud_cover',
      timezone: 'auto',
      forecast_days: 1,
    },
    timeout: 10000,
  });

  return normalizeCloudCover(data);
}
