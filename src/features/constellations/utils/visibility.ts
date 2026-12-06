import * as Astronomy from 'astronomy-engine';

import constellationLinesJson from '@/assets/catalogs/constellationLines.json';
import type { CatalogConstellationLine } from '@/shared/types/sky';

import type { Constellation } from '../data/constellations';
import { CONSTELLATIONS } from '../data/constellations';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

const lines = new Map(
  (constellationLinesJson as CatalogConstellationLine[]).map((entry) => [entry.id, entry.lines]),
);

export function getSeason(date: Date, latitude: number): Season {
  const month = date.getMonth(); // 0-11
  const north = latitude >= 0;
  if (month === 11 || month === 0 || month === 1) return north ? 'winter' : 'summer';
  if (month >= 2 && month <= 4) return north ? 'spring' : 'autumn';
  if (month >= 5 && month <= 7) return north ? 'summer' : 'winter';
  return north ? 'autumn' : 'spring';
}

/** Whether any of the constellation's stars is above the horizon at the given time. */
function isAboveHorizon(constellation: Constellation, date: Date, observer: Astronomy.Observer): boolean {
  const segments = lines.get(constellation.iau);
  if (!segments) return false;

  return segments.some((segment) =>
    segment.some(([ra, dec]) => Astronomy.Horizon(date, observer, ra, dec, 'normal').altitude > 0),
  );
}

export function getVisibleConstellations(date: Date, latitude: number, longitude: number): Constellation[] {
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  return CONSTELLATIONS.filter((constellation) => isAboveHorizon(constellation, date, observer));
}
