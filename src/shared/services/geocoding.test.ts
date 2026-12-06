import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { normalizeLocations, searchLocations } from './geocoding';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

describe('Open-Meteo geocoding service', () => {
  beforeEach(() => vi.mocked(axios.get).mockReset());

  it('normalizes city results into locations', () => {
    expect(normalizeLocations({
      results: [{
        name: 'Madrid',
        admin1: 'Madrid',
        country: 'España',
        latitude: 40.4,
        longitude: -3.7,
      }],
    })).toEqual([{
      label: 'Madrid, España',
      latitude: 40.4,
      longitude: -3.7,
    }]);
  });

  it('searches by a trimmed city name and requests Spanish results', async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: { results: [{ name: 'Madrid', latitude: 40.4, longitude: -3.7 }] },
    } as never);

    await searchLocations(' Madrid ');

    expect(vi.mocked(axios.get).mock.calls[0]?.[0]).toBe('https://geocoding-api.open-meteo.com/v1/search');
    expect(vi.mocked(axios.get).mock.calls[0]?.[1]).toMatchObject({
      params: { name: 'Madrid', count: 5, language: 'es', format: 'json' },
    });
  });

  it('does not make a request for a blank query', async () => {
    await expect(searchLocations('  ')).resolves.toEqual([]);
    expect(axios.get).not.toHaveBeenCalled();
  });
});
