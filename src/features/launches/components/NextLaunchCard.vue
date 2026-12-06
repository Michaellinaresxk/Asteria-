<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';

import SkeletonLoader from '@/shared/components/SkeletonLoader.vue';

import { useUpcomingLaunches } from '../composables/useUpcomingLaunches';
import { formatCountdown, formatLaunchDate } from '../utils/countdown';

const { next, loading, error, now } = useUpcomingLaunches();

const countdown = computed(() => (next.value ? formatCountdown(next.value.net, now.value) : null));
</script>

<template>
  <article class="card next-launch">
    <div class="head">
      <div>
        <p class="eyebrow">Próximo lanzamiento</p>
        <h2>Cuenta regresiva</h2>
      </div>
      <RouterLink class="all-link" to="/lanzamientos">Ver todos →</RouterLink>
    </div>

    <div v-if="loading && !next" class="loading-block" aria-label="Cargando">
      <SkeletonLoader height="160px" radius="14px" />
      <SkeletonLoader width="70%" height="18px" />
      <SkeletonLoader width="45%" height="14px" />
    </div>
    <p v-else-if="error && !next" class="status error">{{ error }}</p>

    <template v-else-if="next && countdown">
      <div class="media">
        <img v-if="next.imageUrl" :src="next.imageUrl" :alt="next.name" loading="lazy">
        <div v-else class="fallback" aria-hidden="true">🚀</div>
        <div class="overlay">
          <span class="live"><span class="dot" aria-hidden="true"></span>En vivo</span>
          <span class="status-badge">{{ next.statusAbbrev }}</span>
        </div>
      </div>
      <p class="name">{{ next.name }}</p>
      <p class="meta">{{ next.agency }} · {{ formatLaunchDate(next.net) }}</p>
      <div class="countdown" aria-label="Cuenta regresiva">
        <div class="cell"><strong>{{ countdown.days }}</strong><span>d</span></div>
        <div class="cell"><strong>{{ String(countdown.hours).padStart(2, '0') }}</strong><span>h</span></div>
        <div class="cell"><strong>{{ String(countdown.minutes).padStart(2, '0') }}</strong><span>m</span></div>
        <div class="cell"><strong>{{ String(countdown.seconds).padStart(2, '0') }}</strong><span>s</span></div>
      </div>
    </template>
  </article>
</template>

<style scoped lang="scss">
.card { background: linear-gradient(180deg, rgba(30, 41, 59, 0.55), rgba(15, 23, 42, 0.72)); border: 1px solid rgba(148, 163, 184, 0.14); border-radius: 24px; padding: 22px; backdrop-filter: blur(16px); box-shadow: inset 0 1px 0 rgba(255,255,255,0.05); color: #f5f7ff; animation: fade-up 0.5s ease both; }
.head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; margin-bottom: 14px; }
.eyebrow { margin: 0; color: #f97316; font-size: 0.8rem; letter-spacing: 0.08em; text-transform: uppercase; }
h2 { margin: 6px 0 0; font-size: clamp(1.3rem, 4vw, 1.8rem); }
.all-link { color: #7dd3fc; font-size: 0.84rem; text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; white-space: nowrap; }
.media { position: relative; border-radius: 14px; overflow: hidden; aspect-ratio: 16 / 9; background: #0b1020; margin-bottom: 14px; }
.media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.fallback { width: 100%; height: 100%; display: grid; place-items: center; font-size: 2.4rem; background: radial-gradient(circle at 30% 30%, #1e3a8a, #0b1020); }
.overlay { position: absolute; inset: 0; padding: 12px; display: flex; justify-content: space-between; align-items: flex-start; background: linear-gradient(to bottom, rgba(2,6,23,0.5), transparent 55%); }
.live { display: inline-flex; align-items: center; gap: 8px; font-size: 0.72rem; padding: 5px 10px; border-radius: 999px; background: rgba(2,6,23,0.45); }
.dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; box-shadow: 0 0 0 5px rgba(52,211,153,0.16); }
.status-badge { font-size: 0.72rem; padding: 5px 10px; border-radius: 999px; background: rgba(125,211,252,0.18); color: #7dd3fc; font-weight: 700; }
.name { margin: 0; font-size: 1rem; font-weight: 700; line-height: 1.35; }
.meta { margin: 6px 0 0; color: rgba(245,247,255,0.72); font-size: 0.84rem; }
.countdown { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 14px; }
.cell { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 4px; text-align: center; }
.cell strong { display: block; font-size: 1.25rem; font-variant-numeric: tabular-nums; }
.cell span { font-size: 0.68rem; color: rgba(245,247,255,0.66); text-transform: uppercase; }
.status { margin: 0; color: rgba(245,247,255,0.72); }
.error { color: #fca5a5; }
.loading-block { display: flex; flex-direction: column; gap: 10px; }
@keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { .card { animation: none; } .dot { box-shadow: none; } }
</style>
