import constellationLinesJson from '@/assets/catalogs/constellationLines.json';
import type { CatalogConstellationLine } from '@/shared/types/sky';

export interface EquatorialPoint {
  raDegrees: number;
  declination: number;
}

const lineCatalog = constellationLinesJson as CatalogConstellationLine[];
const linesById = new Map<string, number[][][]>();

for (const entry of lineCatalog) {
  linesById.set(entry.id, [...(linesById.get(entry.id) ?? []), ...entry.lines]);
}

export function getConstellationLineSegments(iau: string): EquatorialPoint[][] {
  return (linesById.get(iau) ?? []).flatMap((segment) => {
    const points = segment.flatMap(([raDegrees, declination]) =>
      Number.isFinite(raDegrees) && Number.isFinite(declination)
        ? [{ raDegrees, declination }]
        : [],
    );
    return points.length > 1 ? [points] : [];
  });
}

export function getConstellationCenter(iau: string): EquatorialPoint | null {
  const points = getConstellationLineSegments(iau).flat();
  const uniquePoints = [...new Map(
    points.map((point) => [`${point.raDegrees}:${point.declination}`, point]),
  ).values()];
  if (!uniquePoints.length) return null;

  let x = 0;
  let y = 0;
  let z = 0;
  for (const point of uniquePoints) {
    const ra = (point.raDegrees * Math.PI) / 180;
    const dec = (point.declination * Math.PI) / 180;
    x += Math.cos(dec) * Math.cos(ra);
    y += Math.cos(dec) * Math.sin(ra);
    z += Math.sin(dec);
  }

  const raDegrees = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const declination = (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI;
  return { raDegrees, declination };
}

export function wrapDegrees(angle: number): number {
  return ((angle + 180) % 360 + 360) % 360 - 180;
}
