import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getUpcomingLaunches } from '../services/launchLibrary';
import { resetUpcomingLaunchesCache } from '../composables/useUpcomingLaunches';
import UpcomingLaunchesView from './UpcomingLaunchesView.vue';

vi.mock('../services/launchLibrary', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/launchLibrary')>();
  return { ...actual, getUpcomingLaunches: vi.fn() };
});

const launch = {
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
  description: 'Misión de prueba',
  pad: 'SLC-40',
  location: 'Cape Canaveral',
  video: {
    url: 'https://www.youtube.com/watch?v=abc123XYZ12',
    thumbnail: 'https://i.ytimg.com/vi/abc123XYZ12/maxresdefault.jpg',
    title: 'Webcast',
    source: 'youtube.com',
  },
  infoUrl: 'https://example.com',
  webcastLive: false,
};

describe('UpcomingLaunchesView', () => {
  beforeEach(() => {
    resetUpcomingLaunchesCache();
    vi.mocked(getUpcomingLaunches).mockReset().mockResolvedValue([launch]);
  });

  it('renders the next launch and opens the video modal', async () => {
    const wrapper = mount(UpcomingLaunchesView);
    await flushPromises();

    expect(wrapper.text()).toContain('Próximos lanzamientos');
    expect(wrapper.text()).toContain('Falcon 9 | Starlink');
    expect(wrapper.text()).toContain('SpaceX');

    const videoButton = wrapper.findAll('button').find((button) => button.text().includes('Ver vídeo'));
    expect(videoButton).toBeDefined();
    await videoButton!.trigger('click');

    expect(wrapper.find('iframe').exists()).toBe(true);
  });
});
