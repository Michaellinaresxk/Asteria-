import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getUpcomingLaunches } from '../services/launchLibrary';
import type { Launch } from '../types';
import { resetUpcomingLaunchesCache, useUpcomingLaunches } from './useUpcomingLaunches';

vi.mock('../services/launchLibrary', () => ({ getUpcomingLaunches: vi.fn() }));

const launch: Launch = {
  id: 'l1',
  name: 'Falcon 9 | Starlink',
  net: '2026-12-10T21:00:00Z',
  status: 'Go for Launch',
  statusAbbrev: 'Go',
  imageUrl: 'https://example.com/rocket.jpg',
  patchUrl: '',
  agency: 'SpaceX',
  agencyLogo: '',
  rocket: 'Falcon 9 Block 5',
  mission: 'Starlink',
  description: '',
  pad: 'SLC-40',
  location: 'Cape Canaveral',
  video: null,
  infoUrl: 'https://example.com',
  webcastLive: false,
};

describe('useUpcomingLaunches', () => {
  beforeEach(() => {
    resetUpcomingLaunchesCache();
    vi.mocked(getUpcomingLaunches).mockReset().mockResolvedValue([launch]);
  });

  function mountComposable() {
    let sky!: ReturnType<typeof useUpcomingLaunches>;
    const Host = defineComponent({
      setup() {
        sky = useUpcomingLaunches();
        return () => h('div');
      },
    });
    mount(Host);
    return () => sky;
  }

  it('loads launches and exposes the next one', async () => {
    const getSky = mountComposable();
    await flushPromises();
    const sky = getSky();

    expect(sky.launches.value).toEqual([launch]);
    expect(sky.next.value).toEqual(launch);
    expect(sky.error.value).toBe('');
  });

  it('shows an error when the service fails', async () => {
    vi.mocked(getUpcomingLaunches).mockRejectedValue(new Error('offline'));
    const getSky = mountComposable();
    await flushPromises();
    const sky = getSky();
    await sky.load(true);

    expect(sky.error.value).toContain('No se pudieron cargar');
    expect(sky.launches.value).toEqual([]);
  });
});
