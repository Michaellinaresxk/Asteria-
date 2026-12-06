import { describe, expect, it } from 'vitest';

import type { SkyBody } from '@/shared/types/sky';

import { getCompassDirection, getVisibleObservationTargets } from './observationTargets';

const body = (id: string, type: SkyBody['type'], altitude: number): SkyBody => ({
  id,
  name: id,
  type,
  altitude,
  azimuth: 0,
  ra: 0,
  dec: 0,
  magnitude: 0,
  constellation: 'Ori',
  distanceAu: 1,
  illumination: 1,
});

describe('observation targets', () => {
  it('excludes the Sun and objects near the horizon, then sorts by altitude', () => {
    expect(getVisibleObservationTargets([
      body('sun', 'sun', 70),
      body('moon', 'moon', 24),
      body('mars', 'planet', 8),
      body('jupiter', 'planet', 46),
    ]).map(({ id }) => id)).toEqual([]);
    expect(getVisibleObservationTargets([
      body('sun', 'sun', -10),
      body('moon', 'moon', 24),
      body('mars', 'planet', 8),
      body('jupiter', 'planet', 46),
    ]).map(({ id }) => id)).toEqual(['jupiter', 'moon']);
  });

  it('converts azimuth into a compass direction', () => {
    expect(getCompassDirection(0)).toBe('N');
    expect(getCompassDirection(90)).toBe('E');
    expect(getCompassDirection(270)).toBe('O');
  });
});
