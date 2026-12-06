<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue';

import ApodCard from '../components/ApodCard.vue';
import DailyEventsCard from '../components/DailyEventsCard.vue';
import EarthTodayCard from '../components/EarthTodayCard.vue';
import LocationCard from '../components/LocationCard.vue';
import MoonPhaseCard from '../components/MoonPhaseCard.vue';
import ObservationGuideCard from '../components/ObservationGuideCard.vue';
import ShareCard from '../components/ShareCard.vue';
import SkyConditionsCard from '../components/SkyConditionsCard.vue';
import SpaceWeatherCard from '../components/SpaceWeatherCard.vue';
import SunTimesCard from '../components/SunTimesCard.vue';
import NextLaunchCard from '@/features/launches/components/NextLaunchCard.vue';
import { useLocation } from '../composables/useLocation';
import { useSkyConditions } from '../composables/useSkyConditions';
import { useSkyCoordinates } from '@/features/sky/composables/useSkyCoordinates';
import { getVisibleObservationTargets } from '../utils/observationTargets';

// TresJS is heavy: load the 3D hero only when the dashboard is shown.
const SpaceJourneyHero = defineAsyncComponent(() => import('../components/SpaceJourneyHero.vue'));

const { location, locating, locationError, saveLocation, requestGeolocation } = useLocation();
const { bodies } = useSkyCoordinates(location);
const observationTargets = computed(() => getVisibleObservationTargets(bodies.value));
const darkSky = computed(() => (bodies.value.find((body) => body.type === 'sun')?.altitude ?? 90) <= -6);
const {
  currentKp,
  maxKp,
  kpLevel,
  kpLabel,
  aurora,
  cloudPercent,
  cloudLabel,
  observingScore,
  observationTip,
  loading: conditionsLoading,
  errors: conditionErrors,
} = useSkyConditions();

const now = ref(new Date());
let timer: number | undefined;
onMounted(() => { timer = window.setInterval(() => { now.value = new Date(); }, 1000); });
onUnmounted(() => { if (timer !== undefined) window.clearInterval(timer); });

const today = computed(() => now.value.toLocaleDateString('es-ES', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
}));

const localTime = computed(() => now.value.toLocaleTimeString('es-ES', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
}));

const utcTime = computed(() => now.value.toLocaleTimeString('es-ES', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
}));
</script>

<template>
  <div class="dashboard">
    <SpaceJourneyHero />

    <header class="dashboard-hero">
      <div class="hero-copy">
        <p class="eyebrow">Centro de observación</p>
        <h2>Hoy en el cielo</h2>
        <p class="date">{{ today }}</p>
      </div>
      <div class="status-strip" aria-label="Estado en vivo">
        <div class="status-item">
          <span class="status-label">Hora local</span>
          <strong class="status-value tabular">{{ localTime }}</strong>
        </div>
        <div class="status-item">
          <span class="status-label">UTC</span>
          <strong class="status-value tabular">{{ utcTime }}</strong>
        </div>
        <div class="status-item">
          <span class="status-label">Ubicación</span>
          <strong class="status-value">{{ location.label }}</strong>
        </div>
        <div class="status-item live">
          <span class="status-label"><span class="pulse" aria-hidden="true"></span>Datos</span>
          <strong class="status-value">{{ conditionsLoading ? 'Sincronizando' : 'En vivo' }}</strong>
        </div>
      </div>
    </header>

    <div class="dashboard-grid">
      <ObservationGuideCard
        v-reveal
        :targets="observationTargets"
        :cloud-percent="cloudPercent"
        :dark-sky="darkSky"
      />
      <NextLaunchCard v-reveal class="grid-feature" />
      <SkyConditionsCard
        v-reveal
        :current-kp="currentKp"
        :max-kp="maxKp"
        :kp-level="kpLevel"
        :kp-label="kpLabel"
        :aurora="aurora"
        :cloud-percent="cloudPercent"
        :cloud-label="cloudLabel"
        :observing-score="observingScore"
        :observation-tip="observationTip"
        :loading="conditionsLoading"
        :errors="conditionErrors"
      />
      <MoonPhaseCard v-reveal />
      <LocationCard
        v-reveal
        :location="location"
        :locating="locating"
        :error="locationError"
        @update:location="saveLocation"
        @request-geolocation="requestGeolocation"
      />
      <SunTimesCard v-reveal :location="location" />
      <ApodCard v-reveal class="grid-apod" />
      <EarthTodayCard v-reveal />
      <SpaceWeatherCard v-reveal />
      <DailyEventsCard v-reveal />
      <ShareCard v-reveal />
    </div>
  </div>
</template>

<style scoped lang="scss">
.dashboard {
  max-width: 1100px;
  margin: 0 auto;
}

.dashboard-hero {
  position: relative;
  z-index: 2;
  color: #f5f7ff;
  margin-bottom: 24px;
  padding-top: 16px;
  animation: fade-up 0.4s ease both;
  display: grid;
  gap: 18px;
}
.hero-copy { min-width: 0; }

.eyebrow {
  margin: 0;
  color: #7dd3fc;
  font-size: 0.8rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

h2 {
  margin: 4px 0;
  font-size: clamp(2rem, 6vw, 3rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
  font-weight: 700;
}

.date {
  margin: 0;
  color: rgba(245, 247, 255, 0.78);
  text-transform: capitalize;
}

.status-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.status-item {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 14px;
  padding: 12px 14px;
  min-width: 0;
}
.status-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.72rem;
  color: rgba(245,247,255,0.62);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.status-value { display: block; margin-top: 4px; font-size: 0.95rem; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tabular { font-variant-numeric: tabular-nums; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.pulse { width: 7px; height: 7px; border-radius: 50%; background: #34d399; box-shadow: 0 0 0 5px rgba(52,211,153,0.14); }

.dashboard-grid {
  position: relative;
  z-index: 2;
  display: grid;
  gap: 20px;
  grid-template-columns: 1fr;
}

@media (min-width: 900px) {
  .dashboard-hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
    align-items: end;
  }
  .status-strip { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .dashboard-grid {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }

  .grid-apod {
    grid-row: span 2;
  }
  .grid-feature {
    grid-column: span 2;
  }
}

@keyframes fade-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .dashboard-hero,
  :deep(.card) {
    animation: none;
    transition: none;
  }
  .pulse { box-shadow: none; }
}
</style>
