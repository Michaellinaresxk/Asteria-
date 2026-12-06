<script setup lang="ts">
import { RouterLink } from 'vue-router';

import type { SkyBody } from '@/shared/types/sky';
import { getCompassDirection } from '../utils/observationTargets';

defineProps<{
  targets: SkyBody[];
  cloudPercent: number | null;
  darkSky: boolean;
}>();
</script>

<template>
  <article class="card observation-card">
    <p class="eyebrow">Guía rápida</p>
    <h2>¿Qué puedes observar ahora?</h2>
    <p class="intro">Astros con más de 10° de altura sobre el horizonte en tu ubicación.</p>

    <ul v-if="targets.length" class="target-list">
      <li v-for="body in targets" :key="body.id" class="target">
        <span class="target-name">{{ body.name }}</span>
        <span class="target-position">
          Mira hacia {{ getCompassDirection(body.azimuth) }} · {{ Math.round(body.altitude) }}° de altura
        </span>
      </li>
    </ul>
    <p v-else-if="!darkSky" class="empty">
      Aún hay luz de día o crepúsculo. Vuelve después del atardecer para ver recomendaciones de observación.
    </p>
    <p v-else class="empty">
      Ahora no hay astros por encima de 10°. Prueba más tarde o consulta el mapa completo.
    </p>

    <p v-if="cloudPercent !== null" class="cloud-note">
      {{ cloudPercent >= 70 ? 'Hay bastante nubosidad; puede dificultar la observación.' : 'La nubosidad actual es ' + Math.round(cloudPercent) + ' %.' }}
    </p>
    <p v-else class="cloud-note">No hay datos de nubosidad para este momento.</p>

    <RouterLink class="map-link" to="/cielo">Explorar el mapa del cielo</RouterLink>
  </article>
</template>

<style scoped lang="scss">
.card {
  background: linear-gradient(145deg, rgba(14, 43, 66, 0.82), rgba(15, 23, 42, 0.78));
  border: 1px solid rgba(125, 211, 252, 0.24);
  border-radius: 24px;
  padding: 22px;
  color: #f5f7ff;
}
.eyebrow { margin: 0; color: #7dd3fc; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
h2 { margin: 7px 0 5px; font-size: clamp(1.2rem, 3.5vw, 1.55rem); letter-spacing: -0.02em; }
.intro, .empty, .cloud-note { margin: 0; color: rgba(245,247,255,0.72); font-size: 0.86rem; line-height: 1.5; }
.target-list { list-style: none; display: grid; gap: 8px; margin: 16px 0; padding: 0; }
.target { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 12px; background: rgba(255,255,255,0.05); }
.target-name { font-weight: 650; color: #fff; }
.target-position { color: rgba(245,247,255,0.76); font-size: 0.82rem; text-align: right; }
.empty { margin-top: 16px; }
.cloud-note { margin-top: 12px; font-size: 0.78rem; }
.map-link { display: inline-flex; align-items: center; min-height: 44px; margin-top: 8px; color: #7dd3fc; font-size: 0.88rem; font-weight: 650; text-decoration: none; }
.map-link:hover { color: #bae6fd; }
@media (max-width: 440px) {
  .target { align-items: flex-start; flex-direction: column; gap: 3px; }
  .target-position { text-align: left; }
}
</style>
