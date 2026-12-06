<script setup lang="ts">
import { computed } from 'vue';

import type { Constellation } from '../data/constellations';
import { getConstellationChart } from '../utils/chart';

const props = defineProps<{
  constellation: Constellation;
  active?: boolean;
}>();
const chart = computed(() => getConstellationChart(props.constellation.iau));
</script>

<template>
  <div class="constellation-map" :class="{ active }">
    <svg
      v-if="chart"
      viewBox="0 0 100 100"
      role="img"
      :aria-label="`Mapa estelar real de ${constellation.name}, con las estrellas y líneas de referencia`"
    >
      <text class="compass north" x="50" y="6" text-anchor="middle">N</text>
      <text class="compass east" x="6" y="51" text-anchor="middle">E</text>

      <g class="lines">
        <line
          v-for="line in chart.lines"
          :key="line.id"
          :x1="line.x1"
          :y1="line.y1"
          :x2="line.x2"
          :y2="line.y2"
        />
      </g>

      <g v-for="star in chart.stars" :key="star.id" class="star-group">
        <title>{{ star.label || `Estrella, magnitud ${star.magnitude.toFixed(1)}` }}</title>
        <circle class="star-glow" :cx="star.x" :cy="star.y" :r="star.radius * 2.3" />
        <circle class="star" :cx="star.x" :cy="star.y" :r="star.radius" />
        <text v-if="star.label" :x="star.x + star.radius + 1" :y="star.y + 1" class="star-label">
          {{ star.label }}
        </text>
      </g>
    </svg>
    <p v-else class="chart-unavailable">No hay datos estelares para mostrar esta constelación.</p>
    <p class="map-caption">Estrellas reales · tamaño según brillo · norte arriba · este a la izquierda</p>
  </div>
</template>

<style scoped lang="scss">
.constellation-map {
  width: 100%;
  border-radius: 16px;
  background: radial-gradient(circle at 30% 20%, rgba(125,211,252,0.12), rgba(5,10,25,0.2) 60%);
  border: 1px solid rgba(255,255,255,0.06);
  overflow: hidden;
  padding: 8px;
}
svg { width: 100%; aspect-ratio: 1; display: block; }
.lines line {
  stroke: rgba(125, 211, 252, 0.45);
  stroke-width: 0.6;
  stroke-linecap: round;
}
.star-glow {
  fill: rgba(125, 211, 252, 0.18);
}
.star {
  fill: #f8fafc;
}
.star-label {
  fill: #e0f2fe;
  font-size: 2.8px;
  text-anchor: start;
  font-family: inherit;
  pointer-events: none;
}
.active .lines line { stroke: rgba(125, 211, 252, 0.8); stroke-width: 0.9; }
.compass { fill: rgba(245,247,255,0.68); font-size: 4px; font-weight: 700; }
.map-caption { margin: 3px 0 0; color: rgba(245,247,255,0.62); text-align: center; font-size: 0.68rem; }
.chart-unavailable { min-height: 120px; display: grid; place-items: center; margin: 0; color: rgba(245,247,255,0.7); font-size: 0.84rem; text-align: center; }
</style>
