<script setup lang="ts">
import { computed } from 'vue';

import { PLANET_VISUALS } from '@/features/planets/data/planetVisuals';
import type { ProjectedConstellation, SkyBody, SkyPoint, SkyStar } from '@/shared/types/sky';

import { projectHorizontal } from '../utils/coordinates';

const props = withDefaults(defineProps<{
  bodies: SkyBody[];
  stars?: SkyStar[];
  constellations?: ProjectedConstellation[];
  selected?: string;
  highlight?: string;
  showLines?: boolean;
  showLabels?: boolean;
}>(), {
  stars: () => [],
  constellations: () => [],
  selected: '',
  highlight: '',
  showLines: true,
  showLabels: true,
});

const emit = defineEmits<{ select: [id: string] }>();

const CENTER = 160;
const RADIUS = 140;

interface PlottedBody {
  id: string;
  label: string;
  x: number;
  y: number;
  size: number;
  color: string;
  texture?: string;
}

const plottedBodies = computed<PlottedBody[]>(() =>
  props.bodies
    .filter((body) => body.altitude > 0)
    .map((body) => {
      const point = projectHorizontal(body.altitude, body.azimuth, CENTER, RADIUS);
      const visual = PLANET_VISUALS[body.id];
      return {
        id: body.id,
        label: body.name,
        x: point.x,
        y: point.y,
        size: Math.max(5, Math.min(13, 8 - body.magnitude * 1.2)),
        color: visual?.color ?? '#e2e8f0',
        texture: visual?.texture,
      };
    })
    .sort((a, b) => b.size - a.size),
);

const plottedStars = computed(() =>
  props.stars
    .filter((star) => star.altitude > -2)
    .map((star) => {
      const point = projectHorizontal(star.altitude, star.azimuth, CENTER, RADIUS);
      return {
        id: star.id,
        label: star.label,
        magnitude: star.magnitude,
        x: point.x,
        y: point.y,
        radius: Math.max(0.55, Math.min(2.6, 2.4 - star.magnitude * 0.3)),
      };
    }),
);

function toSegment(a: SkyPoint, b: SkyPoint) {
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}

const plottedLines = computed(() => {
  const segments: Array<{ id: string; key: string; x1: number; y1: number; x2: number; y2: number }> = [];
  for (const constellation of props.constellations) {
    constellation.segments.forEach((segment, segmentIndex) => {
      for (let i = 1; i < segment.length; i += 1) {
        const previous = segment[i - 1]!;
        const current = segment[i]!;
        if (!previous.visible || !current.visible) continue;
        segments.push({
          id: constellation.id,
          key: `${constellation.id}-${segmentIndex}-${i}`,
          ...toSegment(previous, current),
        });
      }
    });
  }
  return segments;
});

const isEmpty = computed(() => !plottedBodies.value.length && !plottedStars.value.length);
</script>

<template>
  <div class="sky-map">
    <svg viewBox="0 0 320 320" role="img" aria-label="Mapa del cielo con estrellas, constelaciones y planetas">
      <defs>
        <radialGradient id="sky-gradient" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stop-color="#152554" />
          <stop offset="65%" stop-color="#0a1330" />
          <stop offset="100%" stop-color="#050b1c" />
        </radialGradient>
        <filter id="planet-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath v-for="(body, index) in plottedBodies" :id="`planet-clip-${index}`" :key="body.id">
          <circle :cx="body.x" :cy="body.y" :r="body.size" />
        </clipPath>
      </defs>

      <circle :cx="CENTER" :cy="CENTER" r="150" fill="url(#sky-gradient)" />

      <g v-if="showLines" class="constellation-lines">
        <line
          v-for="segment in plottedLines"
          :key="segment.key"
          class="constellation-line"
          :class="{ highlighted: segment.id === highlight }"
          :x1="segment.x1"
          :y1="segment.y1"
          :x2="segment.x2"
          :y2="segment.y2"
        />
      </g>

      <circle
        v-for="star in plottedStars"
        :key="star.id"
        class="star"
        :cx="star.x"
        :cy="star.y"
        :r="star.radius"
      />
      <text
        v-for="star in plottedStars"
        v-show="showLabels && star.magnitude < 1.8 && star.label"
        :key="`label-${star.id}`"
        class="star-label"
        :x="star.x + 3"
        :y="star.y - 2"
      >{{ star.label }}</text>

      <circle class="guide" :cx="CENTER" :cy="CENTER" :r="RADIUS" />
      <circle class="guide guide-inner" :cx="CENTER" :cy="CENTER" :r="RADIUS / 3" />
      <circle class="guide guide-inner" :cx="CENTER" :cy="CENTER" :r="(RADIUS * 2) / 3" />

      <text class="compass" x="160" y="22" text-anchor="middle">N</text>
      <text class="compass" x="300" y="165" text-anchor="middle">E</text>
      <text class="compass" x="160" y="312" text-anchor="middle">S</text>
      <text class="compass" x="20" y="165" text-anchor="middle">O</text>

      <g
        v-for="(body, index) in plottedBodies"
        :key="body.id"
        class="planet"
        :class="{ selected: selected === body.id }"
        role="button"
        tabindex="0"
        :aria-label="`Ver datos de ${body.label}`"
        @click="emit('select', body.id)"
        @keydown.enter="emit('select', body.id)"
        @keydown.space.prevent="emit('select', body.id)"
      >
        <circle class="glow" :cx="body.x" :cy="body.y" :r="body.size + 4" :fill="body.color" filter="url(#planet-glow)" />
        <circle class="selection" :cx="body.x" :cy="body.y" :r="body.size + 7" />
        <image
          v-if="body.texture"
          :href="body.texture"
          :x="body.x - body.size"
          :y="body.y - body.size"
          :width="body.size * 2"
          :height="body.size * 2"
          preserveAspectRatio="xMidYMid slice"
          :clip-path="`url(#planet-clip-${index})`"
        />
        <circle v-else :cx="body.x" :cy="body.y" :r="body.size" :fill="body.color" />
        <text class="planet-label" :x="body.x" :y="body.y - body.size - 7" text-anchor="middle">{{ body.label }}</text>
      </g>
    </svg>

    <p v-if="isEmpty" class="empty">No hay objetos sobre el horizonte en este momento.</p>
    <p v-else class="legend">Toca un astro para ver sus datos · círculos = 30° y 60° de altitud</p>
  </div>
</template>

<style scoped lang="scss">
.sky-map { width: 100%; max-width: 460px; margin: 0 auto; }
svg { display: block; width: 100%; height: auto; }
.constellation-line { stroke: rgba(125, 211, 252, 0.22); stroke-width: 0.7; stroke-linecap: round; }
.constellation-line.highlighted { stroke: rgba(134, 239, 172, 0.85); stroke-width: 1.4; }
.star { fill: #fff; }
.star-label {
  fill: rgba(224, 242, 254, 0.8);
  font-size: 6px;
  font-family: inherit;
  paint-order: stroke;
  stroke: rgba(5, 11, 28, 0.9);
  stroke-width: 2px;
}
.guide { fill: none; stroke: rgba(125, 211, 252, 0.16); stroke-width: 1; }
.guide-inner { stroke-dasharray: 3 6; }
.compass { fill: rgba(245, 247, 255, 0.7); font-size: 11px; font-weight: 700; }
.planet { cursor: pointer; }
.glow { opacity: 0.35; }
.selection { fill: none; stroke: #7dd3fc; stroke-width: 1.5; opacity: 0; }
.planet.selected .selection { opacity: 1; }
.planet-label { fill: #f5f7ff; font-size: 11px; font-weight: 700; paint-order: stroke; stroke: rgba(5, 11, 28, 0.9); stroke-width: 3px; }
.legend, .empty { margin: 8px 0 0; text-align: center; font-size: 0.8rem; color: rgba(245, 247, 255, 0.7); }
</style>
