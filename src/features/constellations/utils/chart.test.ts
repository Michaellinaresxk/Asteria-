import { describe, expect, it } from 'vitest';

import { getConstellationChart } from './chart';

describe('real constellation charts', () => {
  it('uses catalog stars and their relative brightness for Orion', () => {
    const chart = getConstellationChart('Ori');

    expect(chart).not.toBeNull();
    expect(chart!.lines.length).toBeGreaterThan(0);
    expect(chart!.stars.length).toBeGreaterThan(10);

    const betelgeuse = chart!.stars.find((star) => star.label === 'Betelgeuse');
    const rigel = chart!.stars.find((star) => star.label === 'Rigel');
    expect(betelgeuse).toBeDefined();
    expect(rigel).toBeDefined();
    expect(betelgeuse!.y).toBeLessThan(rigel!.y);
    expect(chart!.stars.every((star) => star.radius >= 0.7 && star.radius <= 3.2)).toBe(true);
  });

  it('returns no chart for an unknown constellation id', () => {
    expect(getConstellationChart('unknown')).toBeNull();
  });
});
