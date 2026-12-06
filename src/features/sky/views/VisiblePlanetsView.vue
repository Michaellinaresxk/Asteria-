<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import constellationInfoJson from '@/assets/catalogs/constellationInfo.json';
import { useLocation } from '@/features/astronomy/composables/useLocation';
import { PLANET_VISUALS } from '@/features/planets/data/planetVisuals';
import type { CatalogConstellationInfo } from '@/shared/types/sky';

import SkyMap from '../components/SkyMap.vue';
import { useSkyCoordinates } from '../composables/useSkyCoordinates';
import { formatDec, formatRa, getRiseSet } from '../utils/coordinates';

const constellationNames = new Map(
  (constellationInfoJson as CatalogConstellationInfo[]).map((entry) => [entry.id, entry.name]),
);

const route = useRoute();
const { location, locating, locationError, requestGeolocation } = useLocation();
const { bodies, stars, constellations, observer, effectiveDate, offsetMinutes, timeLabel } =
  useSkyCoordinates(location);

const aboveHorizonOnly = ref(true);
const selectedId = ref('');
const showLines = ref(true);
const showLabels = ref(true);

const highlight = computed(() => {
  const query = route.query.constel;
  return typeof query === 'string' ? query : '';
});

const highlightName = computed(() => constellationNames.get(highlight.value) ?? highlight.value);

const filtered = computed(() =>
  bodies.value
    .filter((body) => !aboveHorizonOnly.value || body.altitude > 0)
    .sort((a, b) => b.altitude - a.altitude),
);

const selected = computed(() => bodies.value.find((body) => body.id === selectedId.value) ?? null);

const nextRise = computed(() =>
  selected.value ? getRiseSet(selected.value.id, effectiveDate.value, observer.value, 1) : null,
);

function formatTime(date: Date | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' }).format(date);
}

function formatDirection(azimuth: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return dirs[Math.round(azimuth / 45) % 8];
}

function planetTexture(id: string): string | undefined {
  return PLANET_VISUALS[id]?.texture;
}

onMounted(() => {
  const first = filtered.value[0];
  if (first) selectedId.value = first.id;
});
</script>

<template>
  <div class="sky-view">
    <header class="hero">
      <p class="eyebrow">Cielo esta noche</p>
      <h1>Mapa del cielo</h1>
      <p class="subtitle">Estrellas, constelaciones y planetas calculados para {{ location.label }}.</p>
    </header>

    <section class="card controls">
      <div class="controls-row">
        <button class="action-btn" type="button" :disabled="locating" @click="requestGeolocation">
          {{ locating ? 'Obteniendo...' : 'Usar mi ubicación' }}
        </button>
        <button class="action-btn secondary" type="button" @click="offsetMinutes = 0">Volver a ahora</button>
      </div>
      <label class="slider-label" for="time-slider">
        Hora simulada: <strong>{{ timeLabel }}</strong>
        <span v-if="offsetMinutes !== 0" class="offset">{{ offsetMinutes > 0 ? '+' : '' }}{{ offsetMinutes }} min</span>
      </label>
      <input
        id="time-slider"
        v-model.number="offsetMinutes"
        class="time-slider"
        type="range"
        min="-180"
        max="360"
        step="30"
      >
      <div class="toggles">
        <label class="toggle">
          <input v-model="aboveHorizonOnly" type="checkbox">
          <span>Solo sobre el horizonte</span>
        </label>
        <label class="toggle">
          <input v-model="showLines" type="checkbox">
          <span>Líneas</span>
        </label>
        <label class="toggle">
          <input v-model="showLabels" type="checkbox">
          <span>Nombres</span>
        </label>
      </div>
      <p v-if="locationError" class="status error">{{ locationError }}</p>
      <p v-if="highlight" class="status highlight-status">
        Constelación resaltada: <strong>{{ highlightName }}</strong>
      </p>
    </section>

    <section class="card map-card">
      <div class="map-head">
        <div>
          <p class="eyebrow">Mapa del cielo</p>
          <h2>Tu cielo en tiempo real</h2>
        </div>
        <span class="map-count">{{ bodies.filter((body) => body.altitude > 0).length }} astros sobre el horizonte</span>
      </div>
      <SkyMap
        :bodies="bodies"
        :stars="stars"
        :constellations="constellations"
        :selected="selectedId"
        :highlight="highlight"
        :show-lines="showLines"
        :show-labels="showLabels"
        @select="selectedId = $event"
      />
    </section>

    <div class="planet-grid">
      <article
        v-for="body in filtered"
        :key="body.id"
        class="card planet-card"
        :class="{ selected: selectedId === body.id }"
        @click="selectedId = body.id"
      >
        <div class="top">
          <div class="planet-title">
            <img v-if="planetTexture(body.id)" class="planet-avatar" :src="planetTexture(body.id)" :alt="body.name">
            <span v-else class="planet-avatar sun-avatar" aria-hidden="true">✦</span>
            <h2>{{ body.name }}</h2>
          </div>
          <span class="badge" :class="{ visible: body.altitude > 0 }">
            {{ body.altitude > 0 ? 'Sobre horizonte' : 'Bajo horizonte' }}
          </span>
        </div>
        <p class="constellation">Constelación: {{ constellationNames.get(body.constellation) ?? body.constellation }}</p>
        <dl class="stats">
          <div><dt>Altura sobre el horizonte</dt><dd>{{ body.altitude.toFixed(1) }}°</dd></div>
          <div><dt>Dirección</dt><dd>{{ formatDirection(body.azimuth) }} ({{ body.azimuth.toFixed(0) }}°)</dd></div>
        </dl>
        <details class="technical-details">
          <summary>Datos técnicos</summary>
          <p>Para quienes quieren conocer las coordenadas y medidas astronómicas.</p>
          <dl class="stats">
            <div><dt>Constelación</dt><dd>{{ constellationNames.get(body.constellation) ?? body.constellation }}</dd></div>
            <div><dt>Ascensión recta</dt><dd>{{ formatRa(body.ra) }}</dd></div>
            <div><dt>Declinación</dt><dd>{{ formatDec(body.dec) }}</dd></div>
            <div><dt>Magnitud</dt><dd>{{ body.magnitude.toFixed(2) }}</dd></div>
            <div><dt>Iluminación</dt><dd>{{ Math.round(body.illumination * 100) }}%</dd></div>
          </dl>
        </details>
        <p v-if="selectedId === body.id && nextRise" class="rise">Próxima salida: {{ formatTime(nextRise) }}</p>
      </article>
      <p v-if="!filtered.length" class="status">No hay astros para mostrar con este filtro.</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.sky-view { max-width: 1100px; margin: 0 auto; color: #f5f7ff; }
.hero { margin-bottom: 24px; animation: fade-up 0.4s ease both; }
.eyebrow { margin: 0; color: #7dd3fc; font-size: 0.8rem; letter-spacing: 0.1em; text-transform: uppercase; }
h1 { margin: 4px 0; font-size: clamp(2rem, 8vw, 3rem); }
.subtitle, .status { margin: 0; color: rgba(245,247,255,0.78); }
.error { color: #fca5a5; margin-top: 8px; }
.highlight-status { margin-top: 8px; color: #86efac; }
.card { background: rgba(10,18,40,0.72); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 20px; backdrop-filter: blur(10px); animation: fade-up 0.5s ease both; }
.controls { margin-bottom: 16px; }
.map-card { margin-bottom: 16px; }
.map-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 8px; }
.map-head h2 { margin: 4px 0 0; font-size: 1.2rem; }
.map-count { font-size: 0.78rem; color: #86efac; background: rgba(134,239,172,0.12); padding: 6px 10px; border-radius: 999px; white-space: nowrap; }
.controls-row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
.action-btn { min-height: 44px; padding: 10px 14px; border-radius: 12px; border: 0; background: #7dd3fc; color: #082f49; font-weight: 600; cursor: pointer; }
.action-btn.secondary { background: rgba(255,255,255,0.08); color: #fff; border: 1px solid rgba(255,255,255,0.12); }
.action-btn:disabled { opacity: 0.6; }
.slider-label { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; min-height: 36px; font-size: 0.9rem; }
.offset { color: #7dd3fc; font-size: 0.82rem; }
.time-slider { width: 100%; min-height: 44px; accent-color: #7dd3fc; }
.toggles { display: flex; gap: 16px; flex-wrap: wrap; }
.toggle { display: inline-flex; gap: 8px; align-items: center; min-height: 44px; color: rgba(245,247,255,0.9); }
.toggle input { width: 20px; height: 20px; }
.planet-title { display: flex; align-items: center; gap: 10px; }
.planet-avatar { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 14px rgba(125,211,252,0.35); flex: 0 0 auto; }
.sun-avatar { display: grid; place-items: center; font-size: 1.4rem; background: radial-gradient(circle at 35% 35%, #ffe8a3, #f59e0b); color: #7c2d12; box-shadow: 0 0 18px rgba(251,191,36,0.55); }
.planet-grid { display: grid; gap: 16px; grid-template-columns: 1fr; }
@media (min-width: 700px) { .planet-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .planet-grid { grid-template-columns: repeat(3, 1fr); } }
.top { display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; }
.planet-card { cursor: pointer; transition: border-color 0.2s ease, transform 0.2s ease; }
.planet-card.selected { border-color: rgba(125,211,252,0.6); transform: translateY(-2px); }
.planet-card h2 { margin: 0; font-size: 1.25rem; }
.badge { font-size: 0.72rem; padding: 3px 8px; border-radius: 999px; background: rgba(255,255,255,0.08); color: rgba(245,247,255,0.8); white-space: nowrap; }
.badge.visible { background: rgba(52,211,153,0.16); color: #86efac; }
.constellation { margin: 8px 0 14px; color: rgba(245,247,255,0.76); }
.stats { margin: 0; display: grid; gap: 8px; }
.stats div { display: flex; justify-content: space-between; gap: 12px; padding-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.08); }
.technical-details { margin-top: 12px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 10px; }
.technical-details summary { min-height: 44px; display: flex; align-items: center; color: #7dd3fc; font-size: 0.88rem; font-weight: 600; cursor: pointer; }
.technical-details > p { margin: 0 0 10px; color: rgba(245,247,255,0.62); font-size: 0.78rem; }
dt { color: rgba(245,247,255,0.68); font-size: 0.88rem; }
dd { margin: 0; font-weight: 600; font-size: 0.88rem; }
.rise { margin: 12px 0 0; font-size: 0.84rem; color: #7dd3fc; }
@keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { .hero, .card { animation: none; } .planet-card { transition: none; } }
</style>
