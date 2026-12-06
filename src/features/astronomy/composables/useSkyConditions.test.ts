import { mount, flushPromises } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuroraForecast, getPlanetaryKIndex } from '@/shared/services/noaaSwpc';
import { getCloudCover } from '@/shared/services/openMeteo';

import { useSkyConditions } from './useSkyConditions';

vi.mock('./useLocation', async () => {
  const { ref } = await import('vue');
  return {
    useLocation: () => ({
      location: ref({ latitude: 40.4, longitude: -3.7, label: 'Madrid' }),
    }),
  };
});
vi.mock('@/shared/services/noaaSwpc', () => ({
  getPlanetaryKIndex: vi.fn(),
  getAuroraForecast: vi.fn(),
}));
vi.mock('@/shared/services/openMeteo', () => ({ getCloudCover: vi.fn() }));

const aurora = {
  observationTime: '2026-12-06T16:48:00Z',
  forecastTime: '2026-12-06T17:57:00Z',
  latitude: 40,
  longitude: 356,
  probability: 25,
};

describe('useSkyConditions', () => {
  beforeEach(() => {
    vi.mocked(getPlanetaryKIndex).mockReset().mockResolvedValue([
      { time: '2026-12-06T16:00:00', kp: 2 },
      { time: '2026-12-06T16:01:00', kp: 5.3 },
    ]);
    vi.mocked(getAuroraForecast).mockReset().mockResolvedValue(aurora);
    vi.mocked(getCloudCover).mockReset().mockResolvedValue({ time: '2026-12-06T17:45', cloudCover: 20 });
  });

  function mountComposable() {
    let sky!: ReturnType<typeof useSkyConditions>;
    const Host = defineComponent({
      setup() {
        sky = useSkyConditions();
        return () => h('div');
      },
    });
    mount(Host);
    return () => sky;
  }

  it('aggregates all three sources and derives the observing score', async () => {
    const getSky = mountComposable();
    await flushPromises();
    const sky = getSky();

    expect(sky.currentKp.value).toBe(5.3);
    expect(sky.maxKp.value).toBe(5.3);
    expect(sky.kpLevel.value).toBe('storm');
    expect(sky.aurora.value).toEqual(aurora);
    expect(sky.errors.value).toEqual([]);
    expect(sky.observingScore.value).toBe(80);
    expect(sky.observationTip.value).toContain('Buena noche');
  });

  it('isolates failures so the other metrics still render', async () => {
    vi.mocked(getCloudCover).mockRejectedValue(new Error('offline'));
    const getSky = mountComposable();
    await flushPromises();
    const sky = getSky();
    await sky.load(true);

    expect(sky.errors.value).toEqual(['nubosidad']);
    expect(sky.currentKp.value).toBe(5.3);
    expect(sky.cloudPercent.value).toBeNull();
  });
});
