<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useLocation } from '@/features/astronomy/composables/useLocation';
import ConstellationMap from '../components/ConstellationMap.vue';
import ConstellationPhoto from '../components/ConstellationPhoto.vue';
import { CONSTELLATIONS, type Constellation } from '../data/constellations';
import { getConstellationPosition, getSeason, getVisibleConstellations, type Season } from '../utils/visibility';

const router = useRouter();
const { location } = useLocation();
const showOnlyVisible = ref(true);
const now = ref(new Date());
let clockTimer: number | undefined;

const seasonLabels: Record<Season, string> = {
  spring: 'Primavera',
  summer: 'Verano',
  autumn: 'Otoño',
  winter: 'Invierno',
};

const currentSeason = computed(() => getSeason(now.value, location.value.latitude));
const visible = computed(() =>
  getVisibleConstellations(now.value, location.value.latitude, location.value.longitude),
);
const visibleIds = computed(() => new Set(visible.value.map((c) => c.id)));
const displayed = computed(() => showOnlyVisible.value ? visible.value : CONSTELLATIONS);
const positions = computed(() => new Map(
  CONSTELLATIONS.map((constellation) => [
    constellation.id,
    getConstellationPosition(
      constellation.iau,
      now.value,
      location.value.latitude,
      location.value.longitude,
    ),
  ]),
));

onMounted(() => {
  clockTimer = window.setInterval(() => { now.value = new Date(); }, 60_000);
});

onUnmounted(() => {
  if (clockTimer !== undefined) window.clearInterval(clockTimer);
});

function showInSky(constellation: Constellation) {
  void router.push({ path: '/cielo', query: { constel: constellation.iau } });
}
</script>

<template>
  <div class="constellations">
    <header class="hero">
      <p class="eyebrow">Guía del cielo</p>
      <h1>Constelaciones</h1>
      <p class="subtitle">
        Mapas basados en estrellas reales y orientación calculada para {{ location.label }} · {{ seasonLabels[currentSeason] }}.
        Las líneas son una guía: no aparecen dibujadas en el cielo.
      </p>
    </header>

    <div class="controls card">
      <div>
        <p class="eyebrow">Filtro</p>
        <h2>{{ showOnlyVisible ? 'Sobre el horizonte ahora' : 'Todas las constelaciones' }}</h2>
        <p class="orientation-hint">0° es el horizonte y 90° queda sobre tu cabeza. Las estrellas solo se distinguen bien con cielo oscuro.</p>
      </div>
      <button class="toggle-btn" type="button" @click="showOnlyVisible = !showOnlyVisible">
        {{ showOnlyVisible ? 'Ver todas' : 'Solo sobre el horizonte' }}
      </button>
    </div>

    <div class="grid">
      <article v-for="c in displayed" :key="c.id" v-reveal class="card constellation-card">
        <ConstellationPhoto :constellation="c" />
        <ConstellationMap :constellation="c" :active="visibleIds.has(c.id)" class="map" />
        <div class="card-top">
          <span class="latin">{{ c.latin }}</span>
          <span v-if="visibleIds.has(c.id)" class="badge">Sobre el horizonte</span>
        </div>
        <h2>{{ c.name }}</h2>
        <p class="description">{{ c.description }}</p>
        <dl class="details">
          <div><dt>Destacado</dt><dd>{{ c.highlight }}</dd></div>
          <div><dt>Temporada</dt><dd>{{ c.seasons.map((s) => seasonLabels[s]).join(', ') }}</dd></div>
        </dl>
        <p class="tip"><strong>Tip:</strong> {{ c.tip }}</p>
        <p v-if="positions.get(c.id)" class="position-tip">
          <strong>Para ubicarla ahora:</strong>
          <template v-if="positions.get(c.id)!.altitude >= 0">
            mira hacia {{ positions.get(c.id)!.direction }}, aproximadamente
            {{ Math.round(positions.get(c.id)!.altitude) }}° sobre el horizonte.
          </template>
          <template v-else>
            su centro está hacia {{ positions.get(c.id)!.direction }}, unos
            {{ Math.round(Math.abs(positions.get(c.id)!.altitude)) }}° bajo el horizonte.
          </template>
        </p>
        <button class="sky-btn" type="button" @click="showInSky(c)">Ver en el cielo →</button>
      </article>
    </div>
  </div>
</template>

<style scoped lang="scss">
.constellations { max-width: 1100px; margin: 0 auto; color: #f5f7ff; }
.hero { margin-bottom: 24px; animation: fade-up 0.4s ease both; }
.eyebrow { margin: 0; color: #7dd3fc; font-size: 0.8rem; letter-spacing: 0.1em; text-transform: uppercase; }
h1 { margin: 4px 0; font-size: clamp(2rem, 8vw, 3rem); }
.subtitle { margin: 0; color: rgba(245,247,255,0.78); }
.card { background: rgba(10,18,40,0.72); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 20px; backdrop-filter: blur(10px); animation: fade-up 0.5s ease both; }
.controls { display: flex; justify-content: space-between; gap: 16px; align-items: center; margin-bottom: 16px; }
.controls h2 { margin: 6px 0 0; font-size: 1.2rem; }
.orientation-hint { max-width: 620px; margin: 6px 0 0; color: rgba(245,247,255,0.65); font-size: 0.8rem; line-height: 1.4; }
.toggle-btn { min-height: 44px; padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(125,211,252,0.3); background: rgba(125,211,252,0.12); color: #7dd3fc; font-weight: 600; cursor: pointer; white-space: nowrap; }
.grid { display: grid; gap: 16px; grid-template-columns: 1fr; }
.map { margin-bottom: 14px; }
@media (min-width: 700px) { .grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .grid { grid-template-columns: repeat(3, 1fr); } }
.card-top { display: flex; justify-content: space-between; gap: 8px; align-items: center; margin-bottom: 8px; }
.latin { color: rgba(245,247,255,0.62); font-size: 0.85rem; font-style: italic; }
.badge { font-size: 0.72rem; padding: 2px 8px; border-radius: 999px; background: rgba(52,211,153,0.16); color: #86efac; }
.constellation-card h2 { margin: 0 0 8px; font-size: 1.35rem; }
.description { margin: 0 0 14px; color: rgba(245,247,255,0.84); line-height: 1.5; }
.details { margin: 0; display: grid; gap: 8px; }
.details div { display: flex; justify-content: space-between; gap: 12px; padding-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.08); }
dt { color: rgba(245,247,255,0.68); font-size: 0.88rem; }
dd { margin: 0; text-align: right; font-size: 0.88rem; }
.tip { margin: 14px 0 0; color: rgba(245,247,255,0.88); line-height: 1.5; font-size: 0.92rem; }
.position-tip { margin: 12px 0 0; color: #bae6fd; font-size: 0.88rem; line-height: 1.5; }
.sky-btn { margin-top: 14px; min-height: 44px; width: 100%; border-radius: 12px; border: 1px solid rgba(125,211,252,0.3); background: rgba(125,211,252,0.12); color: #7dd3fc; font-weight: 600; cursor: pointer; }
.sky-btn:hover { background: rgba(125,211,252,0.2); }
@keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { .hero, .card { animation: none; } }
@media (max-width: 560px) { .controls { flex-direction: column; align-items: stretch; } .toggle-btn { width: 100%; } }
</style>
