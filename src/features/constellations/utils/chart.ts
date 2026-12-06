import brightStarsJson from '@/assets/catalogs/brightStars.json';
import type { CatalogStar } from '@/shared/types/sky';

import { getConstellationCenter, getConstellationLineSegments, wrapDegrees } from './catalog';

const brightStars = brightStarsJson as CatalogStar[];

export interface ChartStar {
  id: string;
  label: string;
  magnitude: number;
  x: number;
  y: number;
  radius: number;
}

export interface ChartLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ConstellationChart {
  stars: ChartStar[];
  lines: ChartLine[];
}

interface ChartPoint {
  x: number;
  y: number;
}

export function getConstellationChart(iau: string): ConstellationChart | null {
  const center = getConstellationCenter(iau);
  const segments = getConstellationLineSegments(iau);
  if (!center || !segments.length) return null;

  const projectRaw = (raDegrees: number, declination: number): ChartPoint => ({
    x: -wrapDegrees(raDegrees - center.raDegrees) * Math.cos((center.declination * Math.PI) / 180),
    y: declination - center.declination,
  });

  const rawSegments = segments.map((segment) =>
    segment.map((point) => projectRaw(point.raDegrees, point.declination)),
  );
  const constellationPoints = rawSegments.flat();
  const minX = Math.min(...constellationPoints.map((point) => point.x));
  const maxX = Math.max(...constellationPoints.map((point) => point.x));
  const minY = Math.min(...constellationPoints.map((point) => point.y));
  const maxY = Math.max(...constellationPoints.map((point) => point.y));
  const padding = 6;

  const rawStars = brightStars
    .map((star) => ({
      id: String(star.id),
      label: star.label,
      magnitude: star.mag,
      ...projectRaw(star.ra, star.dec),
    }))
    .filter((star) =>
      star.x >= minX - padding && star.x <= maxX + padding
      && star.y >= minY - padding && star.y <= maxY + padding,
    );

  const bounds = [
    ...constellationPoints,
    ...rawStars.map(({ x, y }) => ({ x, y })),
  ];
  const chartMinX = Math.min(...bounds.map((point) => point.x));
  const chartMaxX = Math.max(...bounds.map((point) => point.x));
  const chartMinY = Math.min(...bounds.map((point) => point.y));
  const chartMaxY = Math.max(...bounds.map((point) => point.y));
  const scale = 82 / Math.max(chartMaxX - chartMinX, chartMaxY - chartMinY, 1);
  const chartCenterX = (chartMinX + chartMaxX) / 2;
  const chartCenterY = (chartMinY + chartMaxY) / 2;

  const toChartPoint = (point: ChartPoint): ChartPoint => ({
    x: 50 + (point.x - chartCenterX) * scale,
    y: 50 - (point.y - chartCenterY) * scale,
  });

  const lines = rawSegments.flatMap((segment, segmentIndex) =>
    segment.slice(1).map((point, index) => {
      const start = toChartPoint(segment[index]!);
      const end = toChartPoint(point);
      return {
        id: `${iau}-${segmentIndex}-${index}`,
        x1: start.x,
        y1: start.y,
        x2: end.x,
        y2: end.y,
      };
    }),
  );

  const stars = rawStars.map((star) => {
    const point = toChartPoint(star);
    return {
      ...star,
      ...point,
      radius: Math.max(0.7, Math.min(3.2, 0.7 + (4.5 - star.magnitude) * 0.45)),
    };
  });

  return { stars, lines };
}
