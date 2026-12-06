import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getPlanetaryKIndex, nearestAuroraProbability, normalizeKIndex } from './noaaSwpc';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

const rawKp = [
  { time_tag: '2026-12-06T16:00:00', kp_index: 2, estimated_kp: 1.67, kp: '2M' },
  { time_tag: '2026-12-06T16:01:00', kp_index: 3, estimated_kp: 2.33, kp: '3P' },
];

function auroraGrid(value: number) {
  const coordinates: number[][] = [];
  for (let lon = 0; lon < 360; lon += 1) {
    for (let lat = -90; lat <= 90; lat += 1) coordinates.push([lon, lat, 0]);
  }
  coordinates[356 * 181 + (40 + 90)] = [356, 40, value];
  return {
    'Observation Time': '2026-12-06T16:48:00Z',
    'Forecast Time': '2026-12-06T17:57:00Z',
    coordinates,
  };
}

describe('NOAA SWPC service', () => {
  beforeEach(() => vi.mocked(axios.get).mockReset());

  it('normalizes estimated Kp readings', () => {
    expect(normalizeKIndex(rawKp)).toEqual([
      { time: '2026-12-06T16:00:00', kp: 1.67 },
      { time: '2026-12-06T16:01:00', kp: 2.33 },
    ]);
  });

  it('finds the aurora probability at the nearest grid point', () => {
    const forecast = nearestAuroraProbability(auroraGrid(42), 40.4, -3.7);
    expect(forecast.probability).toBe(42);
    expect(forecast.latitude).toBe(40);
    expect(forecast.longitude).toBe(356);
    expect(forecast.observationTime).toBe('2026-12-06T16:48:00Z');
  });

  it('requests the planetary K index', async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: rawKp } as never);

    const readings = await getPlanetaryKIndex(1);

    expect(readings).toEqual([{ time: '2026-12-06T16:01:00', kp: 2.33 }]);
    expect(vi.mocked(axios.get).mock.calls[0]?.[0]).toBe(
      'https://services.swpc.noaa.gov/json/planetary_k_index_1m.json',
    );
  });
});
