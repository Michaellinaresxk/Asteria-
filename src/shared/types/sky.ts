export interface VisiblePlanet {
  name: string;
  constellation: string;
  altitude: number;
  azimuth: number;
  magnitude: number;
  nakedEyeObject: boolean;
}

export interface VisiblePlanetsResponse {
  data: VisiblePlanet[];
}

/** Right ascension is stored in sidereal hours, declination in degrees. */
export interface SkyCoordinates {
  ra: number;
  dec: number;
  altitude: number;
  azimuth: number;
}

export interface SkyBody extends SkyCoordinates {
  id: string;
  name: string;
  type: 'sun' | 'moon' | 'planet';
  magnitude: number;
  /** IAU three-letter constellation symbol computed for the current date. */
  constellation: string;
  distanceAu: number;
  illumination: number;
}

export interface SkyStar extends SkyCoordinates {
  id: string;
  magnitude: number;
  label: string;
}

export interface SkyPoint {
  x: number;
  y: number;
  visible: boolean;
}

export interface ProjectedConstellation {
  id: string;
  segments: SkyPoint[][];
}

export interface CatalogStar {
  id: number;
  /** J2000 right ascension in degrees. */
  ra: number;
  dec: number;
  mag: number;
  label: string;
}

export interface CatalogConstellationLine {
  id: string;
  /** Connected vertices with J2000 right ascension and declination in degrees. */
  lines: number[][][];
}

export interface CatalogConstellationInfo {
  id: string;
  name: string;
  latin: string;
  ra: number;
  dec: number;
}
