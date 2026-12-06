import { describe, expect, it } from 'vitest';

import { rightAscensionDegreesToHours } from './astronomyCoordinates';

describe('right ascension conversion', () => {
  it('converts signed degrees to normalized hours', () => {
    expect(rightAscensionDegreesToHours(90)).toBe(6);
    expect(rightAscensionDegreesToHours(-90)).toBe(18);
    expect(rightAscensionDegreesToHours(360)).toBe(0);
  });
});
