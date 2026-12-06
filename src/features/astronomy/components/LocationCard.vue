<script setup lang="ts">
import { ref, watch } from 'vue';

import { searchLocations } from '@/shared/services/geocoding';
import type { UserLocation } from '@/shared/types/location';

const props = defineProps<{
  location: UserLocation;
  locating: boolean;
  error: string;
}>();

const emit = defineEmits<{
  'update:location': [location: UserLocation];
  'request-geolocation': [];
}>();

const lat = ref(String(props.location.latitude));
const lng = ref(String(props.location.longitude));
const label = ref(props.location.label);
const cityQuery = ref('');
const cityResults = ref<UserLocation[]>([]);
const searching = ref(false);
const searchError = ref('');
const manualError = ref('');

watch(() => props.location, (next) => {
  lat.value = String(next.latitude);
  lng.value = String(next.longitude);
  label.value = next.label;
});

function submitManual() {
  const latitude = Number(lat.value);
  const longitude = Number(lng.value);
  if (
    !Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180
  ) {
    manualError.value = 'La latitud debe estar entre −90 y 90 y la longitud entre −180 y 180.';
    return;
  }
  manualError.value = '';
  emit('update:location', {
    latitude,
    longitude,
    label: label.value.trim() || 'Ubicación personalizada',
  });
}

async function findCity() {
  if (!cityQuery.value.trim()) {
    searchError.value = 'Escribe el nombre de una ciudad para buscarla.';
    cityResults.value = [];
    return;
  }

  searching.value = true;
  searchError.value = '';
  cityResults.value = [];
  try {
    cityResults.value = await searchLocations(cityQuery.value);
    if (!cityResults.value.length) searchError.value = 'No encontramos esa ciudad. Prueba con otro nombre.';
  } catch {
    searchError.value = 'No se pudo buscar la ciudad. Comprueba tu conexión e inténtalo de nuevo.';
  } finally {
    searching.value = false;
  }
}

function chooseCity(city: UserLocation) {
  emit('update:location', city);
  cityResults.value = [];
  cityQuery.value = '';
  searchError.value = '';
}
</script>

<template>
  <article class="card location-card">
    <p class="eyebrow">Tu ubicación</p>
    <h2>Personaliza el cielo</h2>
    <p class="current">Actual: <strong>{{ location.label }}</strong> ({{ location.latitude }}, {{ location.longitude }})</p>

    <button class="btn geo-btn" type="button" :disabled="locating" @click="emit('request-geolocation')">
      {{ locating ? 'Obteniendo ubicación...' : 'Usar mi ubicación' }}
    </button>
    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <form class="city-search" @submit.prevent="findCity">
      <label class="field" for="city-search">O busca una ciudad</label>
      <div class="city-search-row">
        <input id="city-search" v-model="cityQuery" type="search" autocomplete="off" placeholder="Ej. Madrid">
        <button class="btn search-btn" type="submit" :disabled="searching">
          {{ searching ? 'Buscando...' : 'Buscar' }}
        </button>
      </div>
      <p class="search-hint">El nombre se consulta en Open-Meteo; la ubicación guardada cambia cuando eliges un resultado.</p>
      <p v-if="searchError" class="error" role="alert">{{ searchError }}</p>
      <ul v-if="cityResults.length" class="city-results" aria-label="Ciudades encontradas">
        <li v-for="city in cityResults" :key="`${city.label}-${city.latitude}-${city.longitude}`">
          <button class="city-result" type="button" @click="chooseCity(city)">
            {{ city.label }}
          </button>
        </li>
      </ul>
    </form>

    <form class="manual-form" @submit.prevent="submitManual">
      <p class="manual-title">O introduce coordenadas</p>
      <label class="field">
        <span>Nombre</span>
        <input v-model="label" type="text" placeholder="Mi ciudad">
      </label>
      <div class="coords">
        <label class="field">
          <span>Latitud</span>
          <input v-model="lat" type="number" min="-90" max="90" step="any" required>
        </label>
        <label class="field">
          <span>Longitud</span>
          <input v-model="lng" type="number" min="-180" max="180" step="any" required>
        </label>
      </div>
      <p v-if="manualError" class="error" role="alert">{{ manualError }}</p>
      <button class="btn save-btn" type="submit">Guardar ubicación</button>
    </form>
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
  animation: fade-up 0.5s ease 0.05s both;
}
.eyebrow { margin: 0; color: #86efac; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }
h2 { margin: 6px 0 8px; font-size: clamp(1.2rem, 4vw, 1.6rem); }
.current { margin: 0 0 14px; color: rgba(245,247,255,0.85); font-size: 0.92rem; }
.btn { min-height: 44px; border: 0; border-radius: 12px; padding: 10px 14px; font-weight: 600; cursor: pointer; }
.geo-btn { width: 100%; background: rgba(134,239,172,0.16); color: #86efac; }
.geo-btn:disabled { opacity: 0.6; }
.error { color: #fca5a5; font-size: 0.85rem; margin: 8px 0 0; }
.city-search { margin-top: 16px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08); }
.city-search-row { display: flex; gap: 8px; }
.city-search-row input { min-width: 0; flex: 1; }
.search-btn { flex: 0 0 auto; background: rgba(125,211,252,0.16); color: #7dd3fc; }
.search-btn:disabled { opacity: 0.6; cursor: wait; }
.search-hint { margin: 6px 0 0; color: rgba(245,247,255,0.58); font-size: 0.75rem; line-height: 1.4; }
.city-results { display: grid; gap: 4px; list-style: none; margin: 8px 0 0; padding: 0; }
.city-result { width: 100%; min-height: 44px; padding: 10px 12px; text-align: left; color: #f8fafc; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; cursor: pointer; }
.city-result:hover { border-color: rgba(125,211,252,0.4); background: rgba(125,211,252,0.1); }
.manual-form { margin-top: 16px; display: flex; flex-direction: column; gap: 12px; }
.manual-title { margin: 0; color: rgba(245,247,255,0.75); font-size: 0.85rem; }
.coords { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.field { display: flex; flex-direction: column; gap: 4px; font-size: 0.85rem; color: rgba(245,247,255,0.85); }
input { width: 100%; min-height: 44px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.15); background: rgba(255,255,255,0.06); color: #fff; padding: 0 12px; }
.save-btn { background: #7dd3fc; color: #082f49; }
@keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 420px) { .coords { grid-template-columns: 1fr; } }
</style>
