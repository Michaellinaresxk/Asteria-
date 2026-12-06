<script setup lang="ts">
import { computed, ref } from 'vue';

import SkeletonLoader from '@/shared/components/SkeletonLoader.vue';
import VideoModal from '@/shared/components/VideoModal.vue';

import { useUpcomingLaunches } from '../composables/useUpcomingLaunches';
import { youtubeId } from '../services/launchLibrary';
import type { Launch } from '../types';
import { formatCountdown, formatLaunchDate } from '../utils/countdown';

const { launches, next, loading, error, now, load } = useUpcomingLaunches();
const selected = ref<Launch | null>(null);

const upcoming = computed(() => launches.value.slice(0, 8));

function countdown(launch: Launch) {
  return formatCountdown(launch.net, now.value);
}

function openVideo(launch: Launch) {
  selected.value = launch;
}

function closeVideo() {
  selected.value = null;
}

const embedUrl = computed(() => {
  if (!selected.value?.video?.url) return '';
  const id = youtubeId(selected.value.video.url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : '';
});

const statusTone = (abbrev: string) => {
  if (abbrev === 'Go') return 'go';
  if (abbrev === 'TBC' || abbrev === 'TBD') return 'tbd';
  if (abbrev === 'Success') return 'success';
  return 'default';
};
</script>

<template>
  <div class="launches-view">
    <header class="hero">
      <p class="eyebrow">Próximos lanzamientos</p>
      <h1>Cuenta atrás al espacio</h1>
      <p class="subtitle">Lanzamientos reales, horarios reales y vídeo cuando está disponible.</p>
    </header>

    <p v-if="loading && !launches.length" class="status" role="status">Cargando lanzamientos…</p>
    <p v-else-if="error && !launches.length" class="status error" role="alert">{{ error }}</p>

    <section v-else-if="next" class="featured card">
      <div class="featured-media">
        <img v-if="next.imageUrl" :src="next.imageUrl" :alt="next.name" class="featured-image" loading="eager">
        <div v-else class="featured-fallback" aria-hidden="true">🚀</div>
        <div class="media-overlay">
          <span class="badge" :class="statusTone(next.statusAbbrev)">{{ next.status }}</span>
          <p class="live-label"><span class="pulse" aria-hidden="true"></span>Actualización en vivo</p>
        </div>
      </div>
      <div class="featured-body">
        <p class="eyebrow">Siguiente lanzamiento</p>
        <h2>{{ next.name }}</h2>
        <p class="mission">{{ next.mission || next.rocket }}</p>
        <p class="description">{{ next.description || 'Sin descripción disponible para esta misión.' }}</p>

        <div class="countdown" aria-label="Cuenta atrás">
          <div class="count-cell"><strong>{{ countdown(next).days }}</strong><span>días</span></div>
          <div class="count-cell"><strong>{{ String(countdown(next).hours).padStart(2, '0') }}</strong><span>horas</span></div>
          <div class="count-cell"><strong>{{ String(countdown(next).minutes).padStart(2, '0') }}</strong><span>min</span></div>
          <div class="count-cell"><strong>{{ String(countdown(next).seconds).padStart(2, '0') }}</strong><span>seg</span></div>
        </div>

        <dl class="meta">
          <div><dt>Fecha</dt><dd>{{ formatLaunchDate(next.net) }}</dd></div>
          <div><dt>Agencia</dt><dd>{{ next.agency || '—' }}</dd></div>
          <div><dt>Ubicación</dt><dd>{{ next.location || next.pad || '—' }}</dd></div>
          <div><dt>Cohete</dt><dd>{{ next.rocket || '—' }}</dd></div>
        </dl>

        <div class="actions">
          <button v-if="next.video" class="action primary" type="button" @click="openVideo(next)">
            ▶ Ver vídeo
          </button>
          <a v-if="next.infoUrl" class="action secondary" :href="next.infoUrl" target="_blank" rel="noopener noreferrer">
            Ficha oficial ↗
          </a>
        </div>
      </div>
    </section>

    <section class="list-section">
      <div class="section-head">
        <div>
          <p class="eyebrow">Agenda</p>
          <h2 class="section-title">Próximos lanzamientos</h2>
        </div>
        <button class="refresh" type="button" @click="load(true)">Actualizar</button>
      </div>

      <div v-if="loading && !upcoming.length" class="grid">
        <SkeletonLoader v-for="n in 4" :key="n" height="280px" radius="20px" />
      </div>

      <div v-else class="grid">
        <article v-for="launch in upcoming" :key="launch.id" class="launch-card card">
          <div class="card-media">
            <img v-if="launch.imageUrl" :src="launch.imageUrl" :alt="launch.name" loading="lazy">
            <div v-else class="card-fallback" aria-hidden="true">🚀</div>
            <span class="badge card-badge" :class="statusTone(launch.statusAbbrev)">{{ launch.statusAbbrev }}</span>
          </div>
          <div class="card-body">
            <p class="card-agency">{{ launch.agency || 'Agencia por confirmar' }}</p>
            <h3>{{ launch.name }}</h3>
            <p class="card-mission">{{ launch.mission || launch.rocket }}</p>
            <div class="card-countdown">
              <span class="countdown-pill">{{ countdown(launch).label }}</span>
              <span class="card-date">{{ formatLaunchDate(launch.net) }}</span>
            </div>
            <p class="card-location">{{ launch.location || launch.pad || 'Ubicación por confirmar' }}</p>
            <div class="card-actions">
              <button v-if="launch.video" class="text-action" type="button" @click="openVideo(launch)">▶ Vídeo</button>
              <a v-if="launch.infoUrl" class="text-action link" :href="launch.infoUrl" target="_blank" rel="noopener noreferrer">Ficha ↗</a>
            </div>
          </div>
        </article>
      </div>
      <p v-if="error && launches.length" class="status error">{{ error }}</p>
      <p class="source-note">Datos en tiempo real de The Space Devs · Launch Library 2.</p>
    </section>

    <VideoModal
      v-if="selected"
      :title="selected.name"
      :embed-url="embedUrl"
      :error="embedUrl ? '' : 'Este lanzamiento no tiene un vídeo de YouTube disponible.'"
      @close="closeVideo"
    />
  </div>
</template>

<style scoped lang="scss">
.launches-view { max-width: 1200px; margin: 0 auto; color: #f5f7ff; }
.hero { margin-bottom: 24px; animation: fade-up 0.4s ease both; }
.eyebrow { margin: 0; color: #7dd3fc; font-size: 0.8rem; letter-spacing: 0.1em; text-transform: uppercase; }
h1 { margin: 4px 0; font-size: clamp(2rem, 8vw, 3.2rem); line-height: 1.05; }
.subtitle, .status { margin: 0; color: rgba(245,247,255,0.78); }
.error { color: #fca5a5; }
.card { background: rgba(10,18,40,0.72); border: 1px solid rgba(255,255,255,0.12); border-radius: 24px; overflow: hidden; backdrop-filter: blur(10px); }
.featured { display: grid; grid-template-columns: 1fr; margin-bottom: 28px; box-shadow: 0 20px 60px rgba(0,0,0,0.35); }
.featured-media { position: relative; min-height: 280px; background: #0b1020; }
.featured-image { width: 100%; height: 100%; min-height: 280px; object-fit: cover; display: block; filter: saturate(0.9) contrast(1.05); }
.featured-fallback, .card-fallback { min-height: 220px; display: grid; place-items: center; font-size: 3rem; background: radial-gradient(circle at 30% 30%, #1e3a8a, #0b1020); }
.media-overlay { position: absolute; inset: 0; display: flex; justify-content: space-between; align-items: flex-start; padding: 16px; background: linear-gradient(to bottom, rgba(2,6,23,0.45), transparent 45%); }
.live-label { margin: 0; display: inline-flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #e2e8f0; background: rgba(2,6,23,0.45); padding: 6px 10px; border-radius: 999px; }
.pulse { width: 8px; height: 8px; border-radius: 50%; background: #34d399; box-shadow: 0 0 0 6px rgba(52,211,153,0.18); }
.featured-body { padding: 24px; }
.featured-body h2 { margin: 8px 0 6px; font-size: clamp(1.5rem, 4vw, 2.2rem); line-height: 1.15; }
.mission { margin: 0; color: #7dd3fc; font-weight: 600; }
.description { margin: 14px 0 0; color: rgba(245,247,255,0.82); line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.countdown { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 20px 0; }
.count-cell { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 14px 8px; text-align: center; }
.count-cell strong { display: block; font-size: clamp(1.3rem, 4vw, 2rem); font-variant-numeric: tabular-nums; color: #f8fafc; }
.count-cell span { font-size: 0.72rem; color: rgba(245,247,255,0.68); text-transform: uppercase; letter-spacing: 0.06em; }
.meta { margin: 0; display: grid; gap: 10px; grid-template-columns: 1fr; }
.meta div { display: flex; justify-content: space-between; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.08); }
dt { color: rgba(245,247,255,0.66); font-size: 0.86rem; }
dd { margin: 0; text-align: right; font-size: 0.9rem; }
.actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 20px; }
.action { min-height: 48px; padding: 12px 18px; border-radius: 14px; font-weight: 700; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; border: 0; }
.action.primary { background: #7dd3fc; color: #082f49; }
.action.secondary { background: rgba(255,255,255,0.06); color: #f8fafc; border: 1px solid rgba(255,255,255,0.14); }
.section-head { display: flex; justify-content: space-between; gap: 16px; align-items: end; margin: 8px 0 16px; flex-wrap: wrap; }
.section-title { margin: 4px 0 0; font-size: 1.4rem; }
.refresh { min-height: 44px; padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.05); color: #fff; cursor: pointer; }
.grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
.launch-card { display: flex; flex-direction: column; }
.card-media { position: relative; aspect-ratio: 16 / 10; background: #0b1020; }
.card-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.card-badge { position: absolute; top: 12px; left: 12px; }
.badge { font-size: 0.72rem; padding: 5px 10px; border-radius: 999px; background: rgba(255,255,255,0.12); color: #fff; backdrop-filter: blur(8px); }
.badge.go { background: rgba(52,211,153,0.2); color: #86efac; }
.badge.tbd { background: rgba(251,191,36,0.2); color: #fcd34d; }
.badge.success { background: rgba(125,211,252,0.2); color: #7dd3fc; }
.card-body { padding: 18px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.card-agency { margin: 0; font-size: 0.78rem; color: #7dd3fc; text-transform: uppercase; letter-spacing: 0.06em; }
.card-body h3 { margin: 0; font-size: 1.1rem; line-height: 1.3; }
.card-mission, .card-location { margin: 0; color: rgba(245,247,255,0.72); font-size: 0.88rem; }
.card-countdown { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-top: 4px; }
.countdown-pill { font-variant-numeric: tabular-nums; font-weight: 700; color: #f8fafc; background: rgba(125,211,252,0.12); padding: 5px 10px; border-radius: 999px; font-size: 0.82rem; }
.card-date { font-size: 0.8rem; color: rgba(245,247,255,0.64); }
.card-actions { display: flex; gap: 14px; margin-top: auto; padding-top: 10px; }
.text-action { min-height: 44px; padding: 0; border: 0; background: none; color: #7dd3fc; font-weight: 700; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; }
.source-note { margin: 18px 0 0; color: rgba(245,247,255,0.55); font-size: 0.8rem; }
@media (min-width: 700px) { .grid { grid-template-columns: repeat(2, 1fr); } .meta { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1000px) { .featured { grid-template-columns: 1.2fr 1fr; } .featured-media, .featured-image { min-height: 100%; } .grid { grid-template-columns: repeat(3, 1fr); } }
@keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { .hero, .card { animation: none; } .pulse { box-shadow: none; } }
</style>
