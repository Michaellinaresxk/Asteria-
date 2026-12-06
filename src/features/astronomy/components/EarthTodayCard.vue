<script setup lang="ts">
import { onMounted, ref } from 'vue';

import SkeletonLoader from '@/shared/components/SkeletonLoader.vue';
import { getEpicImages, type EpicImage } from '@/shared/services/epic';

const image = ref<EpicImage | null>(null);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    image.value = (await getEpicImages(1))[0] ?? null;
  } catch {
    error.value = 'No se pudo cargar la imagen de la Tierra.';
  } finally {
    loading.value = false;
  }
});

function formatDate(date: string): string {
  return new Date(date.replace(' ', 'T') + 'Z').toLocaleString('es-ES', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}
</script>

<template>
  <article class="card earth-card">
    <p class="eyebrow">EPIC · DSCOVR</p>
    <h2>La Tierra hoy</h2>

    <div v-if="loading" class="loading-block" aria-label="Cargando">
      <SkeletonLoader height="200px" radius="14px" />
      <SkeletonLoader width="65%" height="16px" />
      <SkeletonLoader width="45%" height="14px" />
    </div>
    <p v-else-if="error" class="status">{{ error }}</p>
    <p v-else-if="!image" class="status">No hay imágenes recientes disponibles.</p>

    <template v-else>
      <img :src="image.imageUrl" :alt="image.caption" class="earth-image" loading="lazy">
      <p class="earth-date">{{ formatDate(image.date) }}</p>
      <p class="earth-coords">Centro: {{ image.lat.toFixed(1) }}°, {{ image.lon.toFixed(1) }}°</p>
      <RouterLink class="gallery-link" to="/fotos">Ver más imágenes →</RouterLink>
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
.eyebrow { margin: 0; color: #7dd3fc; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }
h2 { margin: 8px 0 18px; font-size: clamp(1.25rem, 3.5vw, 1.7rem); font-weight: 650; letter-spacing: -0.02em; line-height: 1.2; }
.earth-image { display: block; width: 100%; aspect-ratio: 1 / 1; max-height: 320px; object-fit: cover; border-radius: 16px; margin-bottom: 14px; border: 1px solid rgba(148,163,184,0.1); background: #020617; }
.earth-date { margin: 0; font-weight: 600; text-transform: capitalize; }
.earth-coords, .status { margin: 6px 0 0; color: rgba(245, 247, 255, 0.72); font-size: 0.88rem; }
.gallery-link { display: inline-block; margin-top: 12px; min-height: 44px; line-height: 44px; color: #7dd3fc; font-weight: 600; }
.loading-block { display: flex; flex-direction: column; gap: 10px; }
@keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { .card { animation: none; } }
</style>
