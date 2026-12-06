import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getCloudCover, normalizeCloudCover } from './openMeteo';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

describe('Open-Meteo service', () => {
  beforeEach(() => vi.mocked(axios.get).mockReset());

  it('normalizes the current cloud cover', () => {
    expect(normalizeCloudCover({ current: { time: '2026-12-06T17:45', cloud_cover: 66 } })).toEqual({
      time: '2026-12-06T17:45',
      cloudCover: 66,
    });
  });

  it('requests cloud cover for the observer coordinates', async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: { current: { time: '2026-12-06T17:45', cloud_cover: 12 } },
    } as never);

    const weather = await getCloudCover(40.4, -3.7);

    expect(weather.cloudCover).toBe(12);
    expect(vi.mocked(axios.get).mock.calls[0]?.[0]).toBe('https://api.open-meteo.com/v1/forecast');
    expect(vi.mocked(axios.get).mock.calls[0]?.[1]).toMatchObject({
      params: { latitude: 40.4, longitude: -3.7, current: 'cloud_cover' },
    });
  });
});
