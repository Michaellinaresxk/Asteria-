import axios from 'axios';

import type { Launch, LaunchVideo } from '../types';

const API_URL = 'https://ll.thespacedevs.com/2.2.0/launch/upcoming/';

interface RawVideo {
  url?: string;
  title?: string;
  source?: string;
  feature_image?: string;
}

interface RawLaunch {
  id: string;
  url: string;
  name: string;
  net: string;
  status?: { abbrev?: string; name?: string };
  image?: string | null;
  mission_patches?: Array<{ image_url?: string }>;
  launch_service_provider?: { name?: string; logo_url?: string };
  rocket?: { configuration?: { full_name?: string } };
  mission?: { name?: string; description?: string };
  pad?: { name?: string; location?: { name?: string } };
  vidURLs?: RawVideo[];
  webcast_live?: boolean;
  infoURLs?: Array<{ url?: string }>;
}

interface LaunchResponse {
  results?: RawLaunch[];
}

export function youtubeId(url: string): string {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  return match?.[1] ?? '';
}

export function pickVideo(videos: RawVideo[] = []): LaunchVideo | null {
  const candidates = videos.filter((video) => video.url && youtubeId(video.url));
  const video = candidates.find((item) => item.source?.includes('youtube')) ?? candidates[0];
  if (!video?.url) return null;

  return {
    url: video.url,
    thumbnail: video.feature_image ?? '',
    title: video.title ?? 'Vídeo del lanzamiento',
    source: video.source ?? '',
  };
}

export function normalizeLaunches(launches: RawLaunch[]): Launch[] {
  return launches
    .filter((launch) => launch.id && launch.name)
    .map((launch) => ({
      id: launch.id,
      name: launch.name,
      net: launch.net,
      status: launch.status?.name ?? 'Programado',
      statusAbbrev: launch.status?.abbrev ?? 'TBD',
      imageUrl: launch.image ?? launch.mission_patches?.[0]?.image_url ?? '',
      patchUrl: launch.mission_patches?.[0]?.image_url ?? '',
      agency: launch.launch_service_provider?.name ?? '',
      agencyLogo: launch.launch_service_provider?.logo_url ?? '',
      rocket: launch.rocket?.configuration?.full_name ?? '',
      mission: launch.mission?.name ?? '',
      description: (launch.mission?.description ?? '').replace(/\s+/g, ' ').trim(),
      pad: launch.pad?.name ?? '',
      location: launch.pad?.location?.name ?? '',
      video: pickVideo(launch.vidURLs),
      infoUrl: launch.infoURLs?.[0]?.url ?? launch.url ?? '',
      webcastLive: Boolean(launch.webcast_live),
    }))
    .sort((a, b) => a.net.localeCompare(b.net));
}

/** Upcoming launches with images and YouTube videos, from The Space Devs. */
export async function getUpcomingLaunches(limit = 8): Promise<Launch[]> {
  const { data } = await axios.get<LaunchResponse>(API_URL, {
    params: { limit, mode: 'detailed', hide_recent_previous: true },
    timeout: 15000,
  });

  return normalizeLaunches(data.results ?? []);
}
