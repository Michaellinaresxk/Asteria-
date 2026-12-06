import { computed, onMounted, ref, watch } from 'vue';

import { useLocation } from './useLocation';
import { getAuroraForecast, getPlanetaryKIndex } from '@/shared/services/noaaSwpc';
import { getCloudCover } from '@/shared/services/openMeteo';
import type { AuroraForecast, CloudCover, KIndexReading } from '@/shared/types/spaceWeather';

const TTL = 10 * 60_000;

interface ConditionsCache {
  key: string;
  at: number;
  kp: KIndexReading[];
  aurora: AuroraForecast | null;
  clouds: CloudCover | null;
}

let cache: ConditionsCache | null = null;

export type KpLevel = 'quiet' | 'unsettled' | 'active' | 'storm';

export function useSkyConditions() {
  const { location } = useLocation();
  const kpReadings = ref<KIndexReading[]>([]);
  const aurora = ref<AuroraForecast | null>(null);
  const clouds = ref<CloudCover | null>(null);
  const loading = ref(true);
  const errors = ref<string[]>([]);

  async function load(force = false): Promise<void> {
    const key = `${location.value.latitude.toFixed(1)}:${location.value.longitude.toFixed(1)}`;

    if (!force && cache && cache.key === key && Date.now() - cache.at < TTL) {
      kpReadings.value = cache.kp;
      aurora.value = cache.aurora;
      clouds.value = cache.clouds;
      loading.value = false;
      return;
    }

    loading.value = true;
    errors.value = [];

    const [kpResult, auroraResult, cloudResult] = await Promise.allSettled([
      getPlanetaryKIndex(),
      getAuroraForecast(location.value.latitude, location.value.longitude),
      getCloudCover(location.value.latitude, location.value.longitude),
    ]);

    const next: ConditionsCache = { key, at: Date.now(), kp: [], aurora: null, clouds: null };

    if (kpResult.status === 'fulfilled') next.kp = kpResult.value;
    else errors.value.push('índice Kp');

    if (auroraResult.status === 'fulfilled') next.aurora = auroraResult.value;
    else errors.value.push('aurora');

    if (cloudResult.status === 'fulfilled') next.clouds = cloudResult.value;
    else errors.value.push('nubosidad');

    if (next.kp.length || next.aurora || next.clouds) cache = next;

    kpReadings.value = next.kp;
    aurora.value = next.aurora;
    clouds.value = next.clouds;
    loading.value = false;
  }

  onMounted(() => { void load(); });
  watch(() => [location.value.latitude, location.value.longitude], () => { void load(true); });

  const currentKp = computed(() => kpReadings.value.at(-1)?.kp ?? null);
  const maxKp = computed(() => kpReadings.value.reduce((max, reading) => Math.max(max, reading.kp), 0));

  const kpLevel = computed<KpLevel>(() => {
    const kp = currentKp.value;
    if (kp === null) return 'quiet';
    if (kp >= 5) return 'storm';
    if (kp >= 4) return 'active';
    if (kp >= 3) return 'unsettled';
    return 'quiet';
  });

  const kpLabel = computed(() => ({
    quiet: 'Tranquilo',
    unsettled: 'Actividad moderada',
    active: 'Activo',
    storm: 'Tormenta geomagnética',
  })[kpLevel.value]);

  const cloudPercent = computed(() => clouds.value?.cloudCover ?? null);
  const cloudLabel = computed(() => {
    const cover = cloudPercent.value;
    if (cover === null) return 'Sin datos';
    if (cover < 25) return 'Cielo despejado';
    if (cover < 65) return 'Parcialmente nublado';
    return 'Muy nublado';
  });

  const observingScore = computed(() =>
    cloudPercent.value === null ? null : Math.max(0, Math.round(100 - cloudPercent.value)),
  );

  const observationTip = computed(() => {
    const score = observingScore.value;
    if (score === null) return 'Sin datos de nubosidad.';
    if (score >= 75) return 'Buena noche para observar.';
    if (score >= 40) return 'Visibilidad parcial; busca claros.';
    return 'Las nubes dificultan la observación.';
  });

  return {
    currentKp,
    maxKp,
    kpLevel,
    kpLabel,
    aurora,
    cloudPercent,
    cloudLabel,
    observingScore,
    observationTip,
    loading,
    errors,
    load,
  };
}
