<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { searchCommonsImages, type CommonsImage } from '@/shared/services/commonsImages';
import type { Constellation } from '../data/constellations';

const props = defineProps<{
  constellation: Constellation;
}>();

const images = ref<CommonsImage[]>([]);
const imageIndex = ref(0);
const loading = ref(false);
const error = ref('');
const currentImage = computed(() => images.value[imageIndex.value]);

async function loadPhotos(): Promise<void> {
  loading.value = true;
  error.value = '';

  try {
    images.value = await searchCommonsImages(
      `${props.constellation.latin} constellation night sky stars`,
      5,
    );
    imageIndex.value = 0;
  } catch (caught) {
    error.value = caught instanceof Error
      ? caught.message
      : 'No se pudieron cargar las fotos. Revisa tu conexión e inténtalo de nuevo.';
  } finally {
    loading.value = false;
  }
}

function showNextImage(): void {
  imageIndex.value = (imageIndex.value + 1) % images.value.length;
}

onMounted(() => { void loadPhotos(); });
</script>

<template>
  <section class="constellation-photo" :aria-label="`Fotografía real de ${constellation.name}`">
    <h3>Foto real del cielo</h3>
    <p class="photo-hint">Observa la forma de las estrellas; la imagen no tiene líneas dibujadas encima.</p>

    <p v-if="loading" class="photo-status" role="status">Buscando fotos del cielo…</p>

    <div v-else-if="error" class="photo-error" role="alert">
      <p>No se pudo cargar la foto: {{ error }}</p>
      <button class="photo-action" type="button" @click="loadPhotos">Reintentar</button>
    </div>

    <p v-else-if="!currentImage" class="photo-empty">
      No encontramos una foto adecuada. Usa el mapa estelar de abajo como guía.
    </p>

    <figure v-else class="photo-figure">
      <a :href="currentImage.pageUrl" target="_blank" rel="noopener noreferrer">
        <img
          :src="currentImage.thumbUrl"
          :alt="`Cielo nocturno de ${constellation.name}: ${currentImage.title}`"
          loading="lazy"
        >
      </a>
      <figcaption>
        {{ currentImage.title }}
        <span v-if="currentImage.license"> · {{ currentImage.license }}</span>
        <a :href="currentImage.pageUrl" target="_blank" rel="noopener noreferrer">
          Fuente: Wikimedia Commons
        </a>
      </figcaption>
      <button
        v-if="images.length > 1"
        class="photo-action"
        type="button"
        @click="showNextImage"
      >
        Ver otra foto ({{ imageIndex + 1 }}/{{ images.length }})
      </button>
    </figure>
  </section>
</template>

<style scoped lang="scss">
.constellation-photo {
  margin-bottom: 14px;
  padding: 12px;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  background: rgba(2,6,23,0.4);
}
h3 { margin: 0 0 4px; font-size: 1rem; }
.photo-hint, .photo-status, .photo-empty { margin: 0; color: rgba(245,247,255,0.7); font-size: 0.8rem; line-height: 1.4; }
.photo-figure { margin: 10px 0 0; }
.photo-figure > a:first-child { display: grid; min-height: 170px; place-items: center; border-radius: 10px; background: #020617; }
.photo-figure img { display: block; width: 100%; max-height: 230px; object-fit: contain; }
figcaption { display: grid; gap: 3px; margin-top: 6px; color: rgba(245,247,255,0.7); font-size: 0.72rem; overflow-wrap: anywhere; }
figcaption a { width: fit-content; color: #7dd3fc; }
.photo-action { min-height: 44px; margin-top: 8px; padding: 8px 12px; border: 1px solid rgba(125,211,252,0.3); border-radius: 10px; background: rgba(125,211,252,0.12); color: #7dd3fc; font-weight: 600; cursor: pointer; }
.photo-error p { margin: 8px 0; color: #fecaca; font-size: 0.85rem; }
</style>
