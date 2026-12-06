<script setup lang="ts">
import SkeletonLoader from '@/shared/components/SkeletonLoader.vue';
import type { AuroraForecast } from '@/shared/types/spaceWeather';

import type { KpLevel } from '../composables/useSkyConditions';

defineProps<{
  currentKp: number | null;
  maxKp: number;
  kpLevel: KpLevel;
  kpLabel: string;
  aurora: AuroraForecast | null;
  cloudPercent: number | null;
  cloudLabel: string;
  observingScore: number | null;
  observationTip: string;
  loading: boolean;
  errors: string[];
}>();
</script>

<template>
  <article class="card conditions-card">
    <p class="eyebrow">NOAA · Open-Meteo</p>
    <h2>Condiciones para observar</h2>
    <p class="hint">Clima espacial y nubosidad en tu ubicación.</p>

    <div v-if="loading" class="loading-block" aria-label="Cargando">
      <SkeletonLoader v-for="n in 3" :key="n" height="52px" radius="12px" />
    </div>

    <template v-else>
      <p v-if="errors.length" class="status error" role="alert">
        Sin datos de {{ errors.join(', ') }}.
      </p>

      <div class="metrics">
        <div class="metric">
          <span class="metric-label">Índice Kp ahora</span>
          <div class="metric-value">
            <strong>{{ currentKp === null ? '—' : currentKp.toFixed(1) }}</strong>
            <span class="badge" :class="kpLevel">{{ kpLabel }}</span>
          </div>
          <p class="metric-note">Máximo en 3 h: {{ maxKp.toFixed(1) }}</p>
        </div>

        <div class="metric">
          <span class="metric-label">Probabilidad de aurora</span>
          <div class="metric-value">
            <strong>{{ aurora ? `${Math.round(aurora.probability)}%` : '—' }}</strong>
          </div>
          <div class="bar"><span :style="{ width: `${aurora?.probability ?? 0}%` }" /></div>
          <p class="metric-note">Requiere cielo oscuro y actividad geomagnética.</p>
        </div>

        <div class="metric">
          <span class="metric-label">Nubosidad</span>
          <div class="metric-value">
            <strong>{{ cloudPercent === null ? '—' : `${Math.round(cloudPercent)}%` }}</strong>
            <span class="badge cloud">{{ cloudLabel }}</span>
          </div>
          <div class="bar"><span :style="{ width: `${observingScore ?? 0}%` }" /></div>
          <p class="metric-note">{{ observationTip }}</p>
        </div>
      </div>

      <a class="source" href="https://www.swpc.noaa.gov/" target="_blank" rel="noopener noreferrer">
        Datos: NOAA SWPC ↗
      </a>
    </template>
  </article>
</template>

<style scoped lang="scss">
.card {
  background: linear-gradient(180deg, rgba(30, 41, 59, 0.55), rgba(15, 23, 42, 0.72));
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 24px;
  padding: 22px;
  backdrop-filter: blur(16px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
  color: #f5f7ff;
  animation: fade-up 0.5s ease both;
}
.eyebrow { margin: 0; color: #86efac; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }
h2 { margin: 8px 0 4px; font-size: clamp(1.25rem, 3.5vw, 1.7rem); font-weight: 650; letter-spacing: -0.02em; line-height: 1.2; }
.hint { margin: 0 0 14px; color: rgba(245, 247, 255, 0.72); font-size: 0.88rem; }
.status { margin: 0 0 12px; font-size: 0.84rem; }
.error { color: #fca5a5; }
.metrics { display: flex; flex-direction: column; gap: 14px; }
.metric { padding-bottom: 12px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
.metric-label { display: block; margin-bottom: 4px; color: rgba(245, 247, 255, 0.66); font-size: 0.82rem; }
.metric-value { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.metric-value strong { font-size: 1.5rem; color: #f8fafc; }
.badge { font-size: 0.72rem; padding: 3px 9px; border-radius: 999px; background: rgba(255, 255, 255, 0.08); }
.badge.quiet { background: rgba(52, 211, 153, 0.16); color: #86efac; }
.badge.unsettled { background: rgba(251, 191, 36, 0.16); color: #fcd34d; }
.badge.active { background: rgba(251, 146, 60, 0.18); color: #fdba74; }
.badge.storm { background: rgba(248, 113, 113, 0.2); color: #fca5a5; }
.badge.cloud { color: #7dd3fc; background: rgba(125, 211, 252, 0.12); }
.bar { height: 5px; border-radius: 999px; background: rgba(255, 255, 255, 0.1); overflow: hidden; margin-top: 6px; }
.bar span { display: block; height: 100%; background: linear-gradient(90deg, #34d399, #7dd3fc); }
.metric-note { margin: 6px 0 0; color: rgba(245, 247, 255, 0.66); font-size: 0.8rem; }
.source { display: inline-block; margin-top: 14px; min-height: 44px; line-height: 44px; color: #7dd3fc; font-size: 0.82rem; }
.loading-block { display: flex; flex-direction: column; gap: 10px; }
@keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { .card { animation: none; } }
</style>
