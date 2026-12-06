import { computed, onMounted, onUnmounted, ref } from 'vue';

import { getUpcomingLaunches } from '../services/launchLibrary';
import type { Launch } from '../types';

const TTL = 5 * 60_000;

let cache: { launches: Launch[]; at: number } | null = null;
let inflight: Promise<Launch[]> | null = null;

export function resetUpcomingLaunchesCache(): void {
  cache = null;
  inflight = null;
}

async function fetchLaunches(): Promise<Launch[]> {
  if (inflight) return inflight;

  inflight = getUpcomingLaunches(8).then((launches) => {
    cache = { launches, at: Date.now() };
    return launches;
  }).finally(() => { inflight = null; });

  return inflight;
}

export function useUpcomingLaunches() {
  const launches = ref<Launch[]>([]);
  const loading = ref(false);
  const error = ref('');
  const now = ref(new Date());
  let timer: number | undefined;

  const next = computed(() => launches.value[0] ?? null);

  async function load(force = false): Promise<void> {
    if (!force && cache && Date.now() - cache.at < TTL) {
      launches.value = cache.launches;
      error.value = '';
      return;
    }

    loading.value = true;
    error.value = '';

    try {
      launches.value = await fetchLaunches();
    } catch {
      error.value = 'No se pudieron cargar los próximos lanzamientos.';
      if (force) launches.value = [];
    } finally {
      loading.value = false;
    }
  }

  onMounted(() => {
    timer = window.setInterval(() => { now.value = new Date(); }, 1000);
    void load();
  });
  onUnmounted(() => {
    if (timer !== undefined) window.clearInterval(timer);
  });

  return { launches, next, loading, error, now, load };
}
