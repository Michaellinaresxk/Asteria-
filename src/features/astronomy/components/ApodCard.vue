<script setup lang="ts">
import { onMounted, ref } from 'vue';

import SkeletonLoader from '@/shared/components/SkeletonLoader.vue';
import { getAstronomyPictureOfDay } from '@/shared/services/apod';
import type { ApodResponse } from '@/shared/types/astronomy';

const apod = ref<ApodResponse | null>(null);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    apod.value = await getAstronomyPictureOfDay();
  } catch (caught) {
    error.value = caught instanceof Error
      ? caught.message
      : 'No se pudo cargar la foto astronómica del día.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <article class="card apod-card">
    <p class="eyebrow">NASA APOD</p>
    <h2>Foto astronómica del día</h2>

    <div v-if="loading" class="loading-block" aria-label="Cargando">
      <SkeletonLoader height="220px" radius="14px" />
      <SkeletonLoader width="70%" height="20px" />
      <SkeletonLoader height="14px" />
      <SkeletonLoader height="14px" />
      <SkeletonLoader width="90%" height="14px" />
    </div>
    <div v-else-if="error" class="status">
      <p>{{ error }}</p>
      <a class="gallery-link" href="https://apod.nasa.gov/apod/astropix.html" target="_blank" rel="noopener noreferrer">Ver APOD en NASA ↗</a>
    </div>

    <template v-else-if="apod">
      <img
        v-if="apod.media_type === 'image'"
        :src="apod.url"
        :alt="apod.title"
        class="apod-image"
        loading="lazy"
      >
      <a v-else :href="apod.url" target="_blank" rel="noopener noreferrer" class="video-link">
        Ver contenido del día
      </a>

      <h3 class="apod-title">{{ apod.title }}</h3>
      <p class="apod-explanation">{{ apod.explanation }}</p>
      <p v-if="apod.copyright" class="apod-credit">© {{ apod.copyright }}</p>
      <RouterLink class="gallery-link" to="/fotos">Ver más fotos →</RouterLink>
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
  text-align: left;
  animation: fade-up 0.5s ease both;
}

.eyebrow {
  margin: 0;
  color: #7dd3fc;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h2 {
  margin: 8px 0 18px;
  font-size: clamp(1.25rem, 3.5vw, 1.7rem);
  font-weight: 650;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.apod-image {
  width: 100%;
  max-height: 340px;
  object-fit: cover;
  border-radius: 16px;
  margin-bottom: 16px;
  border: 1px solid rgba(148, 163, 184, 0.1);
}

.apod-title {
  margin: 0 0 8px;
  font-size: 1.1rem;
}

.apod-explanation {
  margin: 0;
  line-height: 1.6;
  font-size: 0.95rem;
  color: rgba(245, 247, 255, 0.9);
  display: -webkit-box;
  -webkit-line-clamp: 6;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.apod-credit,
.status, .status p {
  color: rgba(245, 247, 255, 0.72);
  font-size: 0.85rem;
  margin: 0;
}

.video-link,
.gallery-link {
  display: inline-block;
  margin-bottom: 12px;
  color: #7dd3fc;
}
.gallery-link { margin: 14px 0 0; min-height: 44px; line-height: 44px; font-weight: 600; }

.loading-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@keyframes fade-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
