import * as Astronomy from 'astronomy-engine';

import { rightAscensionDegreesToHours } from '@/shared/utils/astronomyCoordinates';

import type {
  CatalogConstellationLine,
  CatalogStar,
  ProjectedConstellation,
  SkyBody,
  SkyPoint,
  SkyStar,
} from '@/shared/types/sky';

const SKY_BODIES: Array<{ id: string; name: string; body: Astronomy.Body; type: SkyBody['type'] }> = [
  { id: 'sun', name: 'Sol', body: Astronomy.Body.Sun, type: 'sun' },
  { id: 'moon', name: 'Luna', body: Astronomy.Body.Moon, type: 'moon' },
  { id: 'mercury', name: 'Mercurio', body: Astronomy.Body.Mercury, type: 'planet' },
  { id: 'venus', name: 'Venus', body: Astronomy.Body.Venus, type: 'planet' },
  { id: 'mars', name: 'Marte', body: Astronomy.Body.Mars, type: 'planet' },
  { id: 'jupiter', name: 'Júpiter', body: Astronomy.Body.Jupiter, type: 'planet' },
  { id: 'saturn', name: 'Saturno', body: Astronomy.Body.Saturn, type: 'planet' },
  { id: 'uranus', name: 'Urano', body: Astronomy.Body.Uranus, type: 'planet' },
  { id: 'neptune', name: 'Neptuno', body: Astronomy.Body.Neptune, type: 'planet' },
];

const BODY_BY_ID = new Map(SKY_BODIES.map((entry) => [entry.id, entry.body]));

/** Astronomical azimuth uses north=0 and east=90, matching the SVG map. */
export function createObserver(latitude: number, longitude: number, elevation = 0): Astronomy.Observer {
  return new Astronomy.Observer(latitude, longitude, elevation);
}

/** Apparent position of the Sun, Moon and planets for a date and observer. */
export function getSkyBodies(date: Date, observer: Astronomy.Observer): SkyBody[] {
  return SKY_BODIES.map(({ id, name, body, type }) => {
    const equatorial = Astronomy.Equator(body, date, observer, true, true);
    const horizontal = Astronomy.Horizon(date, observer, equatorial.ra, equatorial.dec, 'normal');
    const illumination = Astronomy.Illumination(body, date);

    return {
      id,
      name,
      type,
      ra: equatorial.ra,
      dec: equatorial.dec,
      altitude: horizontal.altitude,
      azimuth: horizontal.azimuth,
      magnitude: illumination.mag,
      constellation: Astronomy.Constellation(equatorial.ra, equatorial.dec).symbol,
      distanceAu: illumination.geo_dist,
      illumination: illumination.phase_fraction,
    };
  });
}

/** Horizontal position of catalog stars (J2000 RA in degrees) for a date and observer. */
export function getStarPositions(date: Date, observer: Astronomy.Observer, catalog: CatalogStar[]): SkyStar[] {
  return catalog.map((star) => {
    const horizontal = Astronomy.Horizon(
      date,
      observer,
      rightAscensionDegreesToHours(star.ra),
      star.dec,
      'normal',
    );
    return {
      id: String(star.id),
      magnitude: star.mag,
      label: star.label,
      ra: star.ra,
      dec: star.dec,
      altitude: horizontal.altitude,
      azimuth: horizontal.azimuth,
    };
  });
}

export function formatRa(raHours: number): string {
  const hours = ((raHours % 24) + 24) % 24;
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  return `${whole}h ${String(minutes % 60).padStart(2, '0')}m`;
}

export function formatDec(decDegrees: number): string {
  const sign = decDegrees < 0 ? '−' : '+';
  const absolute = Math.abs(decDegrees);
  const whole = Math.floor(absolute);
  const minutes = Math.round((absolute - whole) * 60);
  return `${sign}${whole}° ${String(minutes % 60).padStart(2, '0')}′`;
}

/** Projects horizontal coordinates into the top-down horizon map used by SkyMap. */
export function projectHorizontal(
  altitude: number,
  azimuth: number,
  center: number,
  radius: number,
): SkyPoint {
  const distance = ((90 - Math.min(altitude, 90)) / 90) * radius;
  const angle = (azimuth * Math.PI) / 180;
  return {
    x: center + distance * Math.sin(angle),
    y: center - distance * Math.cos(angle),
    visible: altitude > 0,
  };
}

/** Projects catalog line vertices (RA/Dec in degrees), breaking segments below the horizon. */
export function projectConstellationLines(
  catalog: CatalogConstellationLine[],
  date: Date,
  observer: Astronomy.Observer,
  center: number,
  radius: number,
): ProjectedConstellation[] {
  return catalog.map((constellation) => ({
    id: constellation.id,
    segments: constellation.lines.map((line) =>
      line.map(([ra, dec]) => {
        const horizontal = Astronomy.Horizon(date, observer, rightAscensionDegreesToHours(ra), dec, 'normal');
        return projectHorizontal(horizontal.altitude, horizontal.azimuth, center, radius);
      }),
    ),
  }));
}

/** Next rise (1) or set (-1) of a body after the given date. */
export function getRiseSet(
  bodyId: string,
  date: Date,
  observer: Astronomy.Observer,
  direction: 1 | -1,
): Date | null {
  const body = BODY_BY_ID.get(bodyId);
  if (!body) return null;
  return Astronomy.SearchRiseSet(body, observer, direction, date, 2)?.date ?? null;
}
