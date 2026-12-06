import { describe, expect, it } from 'vitest';

import { getConstellationPosition, getSeason, getVisibleConstellations } from './visibility';

describe('constellation visibility', () => {
  it('returns winter for north in January', () => {
    expect(getSeason(new Date('2026-01-15'), 40)).toBe('winter');
  });

  it('computes visibility from real altitude for the observer', () => {
    const madrid = getVisibleConstellations(new Date('2026-01-15T21:00:00Z'), 40, -3.7);
    expect(madrid.some((c) => c.id === 'orion')).toBe(true);
    expect(madrid.some((c) => c.id === 'crux')).toBe(false);

    const south = getVisibleConstellations(new Date('2026-04-15T21:00:00Z'), -30, -70);
    expect(south.some((c) => c.id === 'crux')).toBe(true);
  });

  it('reports the current compass direction and altitude of a constellation', () => {
    const position = getConstellationPosition('Ori', new Date('2026-01-15T21:00:00Z'), 40, -3.7);

    expect(position).not.toBeNull();
    expect(position!.altitude).toBeGreaterThan(0);
    expect(position!.azimuth).toBeGreaterThanOrEqual(0);
    expect(position!.azimuth).toBeLessThan(360);
    expect(position!.direction).toBeTruthy();
  });
});
