import { computed, onMounted, onUnmounted, ref, type Ref } from 'vue';

import brightStarsJson from '@/assets/catalogs/brightStars.json';
import constellationLinesJson from '@/assets/catalogs/constellationLines.json';
import type { UserLocation } from '@/shared/types/location';
import type { CatalogConstellationLine, CatalogStar } from '@/shared/types/sky';

import {
  createObserver,
  getSkyBodies,
  getStarPositions,
  projectConstellationLines,
} from '../utils/coordinates';

const CENTER = 160;
const RADIUS = 140;
const brightStars = brightStarsJson as CatalogStar[];
const constellationLines = constellationLinesJson as CatalogConstellationLine[];

/** Live sky data computed locally from the observer's location and time. */
export function useSkyCoordinates(location: Ref<UserLocation>) {
  const now = ref(new Date());
  const offsetMinutes = ref(0);
  let timer: number | undefined;

  const effectiveDate = computed(
    () => new Date(now.value.getTime() + offsetMinutes.value * 60_000),
  );
  const observer = computed(() => createObserver(location.value.latitude, location.value.longitude));
  const bodies = computed(() => getSkyBodies(effectiveDate.value, observer.value));
  const stars = computed(() => getStarPositions(effectiveDate.value, observer.value, brightStars));
  const constellations = computed(() =>
    projectConstellationLines(constellationLines, effectiveDate.value, observer.value, CENTER, RADIUS),
  );
  const timeLabel = computed(() =>
    new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' }).format(effectiveDate.value),
  );

  onMounted(() => {
    timer = window.setInterval(() => { now.value = new Date(); }, 30_000);
  });
  onUnmounted(() => {
    if (timer !== undefined) window.clearInterval(timer);
  });

  return { now, offsetMinutes, effectiveDate, observer, bodies, stars, constellations, timeLabel };
}
