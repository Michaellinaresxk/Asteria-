import { describe, expect, it } from 'vitest';

import { formatCountdown, formatLaunchDate } from './countdown';

const now = new Date('2026-12-06T12:00:00Z');

describe('launch countdown', () => {
  it('splits a future date into days, hours, minutes and seconds', () => {
    const result = formatCountdown('2026-12-08T14:30:00Z', now);
    expect(result).toMatchObject({ days: 2, hours: 2, minutes: 30, isPast: false });
    expect(result.label).toBe('2d 02h 30m');
  });

  it('uses hours, minutes and seconds for same-day launches', () => {
    const result = formatCountdown('2026-12-06T13:05:09Z', now);
    expect(result.label).toBe('01h 05m 09s');
  });

  it('marks past and invalid dates as launched', () => {
    expect(formatCountdown('2026-12-05T12:00:00Z', now).isPast).toBe(true);
    expect(formatCountdown('not-a-date', now).label).toBe('Lanzado');
  });

  it('formats the launch date in Spanish', () => {
    const text = formatLaunchDate('2026-12-10T21:00:00Z');
    expect(text).toMatch(/dic/);
    expect(text).toMatch(/\d{2}:\d{2}/);
  });
});
