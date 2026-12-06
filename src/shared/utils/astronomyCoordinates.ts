/** Convert signed or unsigned right ascension degrees to Astronomy Engine's 0-24 hour scale. */
export function rightAscensionDegreesToHours(raDegrees: number): number {
  return ((raDegrees % 360 + 360) % 360) / 15;
}
