import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getUpcomingLaunches, normalizeLaunches, pickVideo, youtubeId } from './launchLibrary';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

const rawLaunch = {
  id: 'launch-1',
  url: 'https://ll.thespacedevs.com/2.2.0/launch/launch-1/',
  name: 'Falcon 9 | Starlink',
  net: '2026-12-10T21:00:00Z',
  status: { abbrev: 'Go', name: 'Go for Launch' },
  image: 'https://example.com/rocket.jpg',
  mission_patches: [{ image_url: 'https://example.com/patch.png' }],
  launch_service_provider: { name: 'SpaceX', logo_url: 'https://example.com/logo.png' },
  rocket: { configuration: { full_name: 'Falcon 9 Block 5' } },
  mission: { name: 'Starlink Group 15-25', description: '  Una\nmisión  ' },
  pad: { name: 'SLC-40', location: { name: 'Cape Canaveral SFS, FL, USA' } },
  vidURLs: [{
    url: 'https://www.youtube.com/watch?v=abc123XYZ12',
    title: 'Launch webcast',
    source: 'youtube.com',
    feature_image: 'https://i.ytimg.com/vi/abc123XYZ12/maxresdefault.jpg',
  }],
  webcast_live: false,
};

describe('Launch Library service', () => {
  beforeEach(() => vi.mocked(axios.get).mockReset());

  it('extracts a YouTube id from watch, short and embed URLs', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=abc123XYZ12')).toBe('abc123XYZ12');
    expect(youtubeId('https://youtu.be/abc123XYZ12')).toBe('abc123XYZ12');
    expect(youtubeId('https://www.youtube.com/embed/abc123XYZ12')).toBe('abc123XYZ12');
    expect(youtubeId('https://example.com/live')).toBe('');
  });

  it('normalizes launches and picks a streamable YouTube video', () => {
    const [launch] = normalizeLaunches([rawLaunch]);

    expect(launch).toMatchObject({
      id: 'launch-1',
      name: 'Falcon 9 | Starlink',
      agency: 'SpaceX',
      rocket: 'Falcon 9 Block 5',
      mission: 'Starlink Group 15-25',
      description: 'Una misión',
      pad: 'SLC-40',
      statusAbbrev: 'Go',
    });
    expect(launch?.video?.thumbnail).toContain('ytimg.com');
    expect(launch?.imageUrl).toBe('https://example.com/rocket.jpg');
  });

  it('handles launches without video or image and sorts by date', () => {
    const withoutVideo = normalizeLaunches([
      {
        ...rawLaunch,
        id: 'later',
        net: '2026-12-12T21:00:00Z',
        vidURLs: undefined,
        image: null,
        mission_patches: undefined,
      },
      { ...rawLaunch, id: 'sooner', net: '2026-12-09T21:00:00Z', mission_patches: undefined },
    ]);

    expect(withoutVideo.map((launch) => launch.id)).toEqual(['sooner', 'later']);
    expect(withoutVideo[1]?.video).toBeNull();
    expect(withoutVideo[1]?.imageUrl).toBe('');
    expect(pickVideo([])).toBeNull();
  });

  it('requests detailed upcoming launches', async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: { results: [rawLaunch] } } as never);

    const launches = await getUpcomingLaunches(5);

    expect(launches).toHaveLength(1);
    expect(vi.mocked(axios.get).mock.calls[0]?.[0]).toBe(
      'https://ll.thespacedevs.com/2.2.0/launch/upcoming/',
    );
    expect(vi.mocked(axios.get).mock.calls[0]?.[1]).toMatchObject({
      params: { limit: 5, mode: 'detailed', hide_recent_previous: true },
    });
  });
});
