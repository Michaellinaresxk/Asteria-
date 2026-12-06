export interface KIndexReading {
  time: string;
  kp: number;
}

export interface AuroraForecast {
  observationTime: string;
  forecastTime: string;
  latitude: number;
  longitude: number;
  /** Probability of visible aurora at the observer's grid point (0-100). */
  probability: number;
}

export interface CloudCover {
  time: string;
  /** Percentage of sky covered by clouds (0-100). */
  cloudCover: number;
}
