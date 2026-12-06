import type { SkyBody } from '@/shared/types/sky';

const COMPASS_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];

export function getVisibleObservationTargets(bodies: SkyBody[], limit = 3): SkyBody[] {
  const sun = bodies.find((body) => body.type === 'sun');
  if (!sun || sun.altitude > -6) return [];

  return bodies
    .filter((body) => body.type !== 'sun' && body.altitude > 10)
    .sort((a, b) => b.altitude - a.altitude)
    .slice(0, limit);
}

export function getCompassDirection(azimuth: number): string {
  return COMPASS_DIRECTIONS[Math.round(azimuth / 45) % COMPASS_DIRECTIONS.length] ?? 'N';
}
