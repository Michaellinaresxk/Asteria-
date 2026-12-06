import { describe, expect, it } from 'vitest';
import * as Astronomy from 'astronomy-engine';

import {
  createObserver,
  formatDec,
  formatRa,
  getSkyBodies,
  getStarPositions,
  projectHorizontal,
  projectConstellationLines,
} from './coordinates';

const observer = createObserver(40.4, -3.7);
const date = new Date('2026-12-06T22:00:00Z');

describe('sky coordinates', () => {
  it('computes horizontal coordinates and the constellation for a star', () => {
    const [star] = getStarPositions(date, observer, [
      { id: 27989, ra: 88.7925, dec: 7.407, mag: 0.5, label: 'Betelgeuse' },
    ]);

    expect(star).toBeDefined();
    expect(star!.altitude).toBeCloseTo(36.93, 1);
    expect(star!.azimuth).toBeCloseTo(115.31, 1);
  });

  it('computes apparent positions of planets and the current constellation', () => {
    const bodies = getSkyBodies(new Date('2026-12-06T16:34:34Z'), observer);
    const mars = bodies.find((body) => body.id === 'mars');

    expect(mars).toBeDefined();
    expect(mars!.altitude).toBeCloseTo(-34.7, 1);
    expect(mars!.azimuth).toBeCloseTo(340.4, 1);
    expect(mars!.constellation).toBe('Leo');
    expect(mars!.ra).toBeGreaterThan(10);
    expect(mars!.ra).toBeLessThan(11);
    expect(bodies.map((body) => body.id)).toContain('moon');
  });

  it('projects altitude and azimuth into the SVG map', () => {
    expect(projectHorizontal(90, 0, 160, 140)).toEqual({ x: 160, y: 160, visible: true });
    expect(projectHorizontal(0, 0, 160, 140)).toEqual({ x: 160, y: 20, visible: false });
    const east = projectHorizontal(0, 90, 160, 140);
    expect(east.x).toBeCloseTo(300, 5);
    expect(east.y).toBeCloseTo(160, 5);
    expect(east.visible).toBe(false);
  });

  it('interprets constellation catalog right ascension as degrees', () => {
    const projected = projectConstellationLines([
      { id: 'test', lines: [[[90, 0], [91, 1]]] },
    ], date, observer, 160, 140);
    const expectedPosition = Astronomy.Horizon(date, observer, 6, 0, 'normal');

    expect(projected[0]!.segments[0]![0]).toEqual(
      projectHorizontal(expectedPosition.altitude, expectedPosition.azimuth, 160, 140),
    );
  });

  it('formats right ascension and declination', () => {
    expect(formatRa(5.9195)).toBe('5h 55m');
    expect(formatRa(25.5)).toBe('1h 30m');
    expect(formatDec(7.407)).toBe('+7° 24′');
    expect(formatDec(-22.314)).toBe('−22° 19′');
  });
});
