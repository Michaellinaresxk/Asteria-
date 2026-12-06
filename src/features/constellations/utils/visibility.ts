import * as Astronomy from 'astronomy-engine';

import { rightAscensionDegreesToHours } from '@/shared/utils/astronomyCoordinates';

import type { Constellation } from '../data/constellations';
import { CONSTELLATIONS } from '../data/constellations';
import { getConstellationCenter, getConstellationLineSegments } from './catalog';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

const COMPASS_DIRECTIONS = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];

export interface ConstellationPosition {
  altitude: number;
  azimuth: number;
  direction: string;
}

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
  const segments = getConstellationLineSegments(constellation.iau);
  if (!segments.length) return false;

  return segments.some((segment) =>
    segment.some((point) =>
      Astronomy.Horizon(
        date,
        observer,
        rightAscensionDegreesToHours(point.raDegrees),
        point.declination,
        'normal',
      ).altitude > 0,
    ),
  );
}

export function getVisibleConstellations(date: Date, latitude: number, longitude: number): Constellation[] {
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  return CONSTELLATIONS.filter((constellation) => isAboveHorizon(constellation, date, observer));
}

export function getConstellationPosition(
  iau: string,
  date: Date,
  latitude: number,
  longitude: number,
): ConstellationPosition | null {
  const center = getConstellationCenter(iau);
  if (!center) return null;

  const observer = new Astronomy.Observer(latitude, longitude, 0);
  const horizontal = Astronomy.Horizon(
    date,
    observer,
    rightAscensionDegreesToHours(center.raDegrees),
    center.declination,
    'normal',
  );
  const direction = COMPASS_DIRECTIONS[Math.round(horizontal.azimuth / 45) % COMPASS_DIRECTIONS.length] ?? 'norte';

  return { altitude: horizontal.altitude, azimuth: horizontal.azimuth, direction };
}
