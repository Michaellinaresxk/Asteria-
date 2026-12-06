<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';

import { CELESTIAL_BODIES } from '@/features/planets/data/bodies';
import { ASTRONOMY_EVENTS } from '@/features/astronomy/data/dailyEvents';
import { useReminders } from '@/features/reminders/composables/useReminders';
import { useFavorites } from '../composables/useFavorites';
import { getNotificationStatus, requestNotificationPermission, sendLocalNotification } from '../utils/notifications';

const { state, toggleBody, toggleEvent } = useFavorites();
const { reminders, removeReminder } = useReminders();
const notificationStatus = ref(getNotificationStatus());
const testNotificationMessage = ref('');
const notificationStatusText = computed(() => ({
  unsupported: 'No disponibles en este navegador',
  default: 'Pendiente de permiso',
  granted: 'Activadas',
  denied: 'Bloqueadas en el navegador',
})[notificationStatus.value]);
const notificationButtonLabel = computed(() => ({
  unsupported: 'Notificaciones no disponibles',
  default: 'Activar notificaciones',
  granted: 'Notificaciones activadas',
  denied: 'Permiso bloqueado en el navegador',
})[notificationStatus.value]);

const favoriteBodies = computed(() => CELESTIAL_BODIES.filter((b) => state.value.bodies.includes(b.id)));
const favoriteEvents = computed(() => ASTRONOMY_EVENTS.filter((e) => state.value.events.includes(e.id)));

async function enableNotifications() {
  notificationStatus.value = await requestNotificationPermission();
  if (notificationStatus.value === 'granted') {
    sendLocalNotification('Astronomía', 'Las notificaciones están activadas.');
  }
}

function testReminder() {
  testNotificationMessage.value = '';
  const sent = sendLocalNotification('Recordatorio astronómico', 'Revisa los eventos de hoy en tu dashboard.');
  if (sent) {
    testNotificationMessage.value = 'Se envió una notificación de prueba.';
  } else {
    notificationStatus.value = getNotificationStatus();
    testNotificationMessage.value = 'No se pudo enviar. Revisa el permiso de notificaciones del navegador.';
  }
}
</script>

<template>
  <div class="favorites">
    <header class="hero">
      <p class="eyebrow">Personal</p>
      <h1>Mis favoritos</h1>
      <p class="subtitle">Guarda cuerpos celestes y eventos para encontrarlos rápido.</p>
    </header>

    <section class="card">
      <p class="eyebrow">Notificaciones</p>
      <h2>Recordatorios</h2>
      <p class="status">Estado: <strong>{{ notificationStatusText }}</strong></p>
      <p class="notification-help">
        Los recordatorios solo pueden avisarte mientras Asteria está abierta en este navegador; no son notificaciones push y no funcionan con la pestaña cerrada.
        Si bloqueaste el permiso, puedes cambiarlo en la configuración del sitio.
      </p>
      <div class="actions">
        <button
          class="primary-btn"
          type="button"
          :disabled="notificationStatus !== 'default'"
          @click="enableNotifications"
        >
          {{ notificationButtonLabel }}
        </button>
        <button
          class="secondary-btn"
          type="button"
          :disabled="notificationStatus !== 'granted'"
          @click="testReminder"
        >
          Enviar notificación de prueba
        </button>
      </div>
      <p v-if="testNotificationMessage" class="notification-result" role="status">{{ testNotificationMessage }}</p>

      <div class="reminders">
        <h3>Recordatorios programados</h3>
        <div v-if="reminders.length" class="list">
          <div v-for="reminder in reminders" :key="reminder.id" class="list-item">
            <div>
              <span class="event-date">{{ reminder.eventDate }}</span>
              <span class="item-name">{{ reminder.title }}</span>
              <span class="reminder-state">{{ reminder.notified ? 'Notificado' : 'Pendiente' }}</span>
            </div>
            <button class="remove-btn" type="button" @click="removeReminder(reminder.id)">Quitar</button>
          </div>
        </div>
        <p v-else class="empty">No tienes recordatorios programados. Agrégalos desde <RouterLink to="/eventos">Eventos</RouterLink>.</p>
      </div>
    </section>

    <section class="card">
      <p class="eyebrow">Cuerpos celestes</p>
      <h2>Favoritos</h2>
      <div v-if="favoriteBodies.length" class="list">
        <div v-for="body in favoriteBodies" :key="body.id" class="list-item">
          <RouterLink :to="`/planetas/${body.id}`" class="item-link">{{ body.name }}</RouterLink>
          <button class="remove-btn" type="button" @click="toggleBody(body.id)">Quitar</button>
        </div>
      </div>
      <p v-else class="empty">Aún no tienes cuerpos favoritos. Explora <RouterLink to="/planetas">Planetas</RouterLink>.</p>
    </section>

    <section class="card">
      <p class="eyebrow">Eventos</p>
      <h2>Eventos guardados</h2>
      <div v-if="favoriteEvents.length" class="list">
        <div v-for="event in favoriteEvents" :key="event.id" class="list-item">
          <div>
            <span class="event-date">{{ event.date }}</span>
            <span class="item-name">{{ event.title }}</span>
          </div>
          <button class="remove-btn" type="button" @click="toggleEvent(event.id)">Quitar</button>
        </div>
      </div>
      <p v-else class="empty">Aún no tienes eventos guardados. Visita <RouterLink to="/eventos">Eventos</RouterLink>.</p>
    </section>
  </div>
</template>

<style scoped lang="scss">
.favorites { max-width: 900px; margin: 0 auto; color: #f5f7ff; }
.hero { margin-bottom: 24px; animation: fade-up 0.4s ease both; }
.eyebrow { margin: 0; color: #7dd3fc; font-size: 0.8rem; letter-spacing: 0.1em; text-transform: uppercase; }
h1 { margin: 4px 0; font-size: clamp(2rem, 8vw, 3rem); }
.subtitle, .status, .empty { color: rgba(245,247,255,0.8); }
.notification-help { margin: 8px 0 16px; color: rgba(245,247,255,0.7); font-size: 0.85rem; line-height: 1.5; }
.notification-result { margin: 10px 0 0; color: #7dd3fc; font-size: 0.84rem; }
.card { background: rgba(10,18,40,0.72); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 20px; backdrop-filter: blur(10px); margin-bottom: 16px; animation: fade-up 0.5s ease both; }
h2 { margin: 6px 0 14px; font-size: 1.3rem; }
.actions { display: flex; gap: 10px; flex-wrap: wrap; }
.primary-btn, .secondary-btn, .remove-btn { min-height: 44px; border-radius: 12px; padding: 10px 14px; font-weight: 600; cursor: pointer; border: 0; }
.primary-btn { background: #7dd3fc; color: #082f49; }
.secondary-btn { background: rgba(255,255,255,0.08); color: #fff; }
.primary-btn:disabled, .secondary-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.remove-btn { background: rgba(248,113,113,0.14); color: #fca5a5; }
.list { display: flex; flex-direction: column; gap: 10px; }
.list-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid rgba(255,255,255,0.08); }
.item-link, .item-name { color: #fff; font-weight: 600; text-decoration: none; }
.event-date { color: #7dd3fc; font-size: 0.85rem; margin-right: 8px; }
.empty a { color: #7dd3fc; }
.reminders { margin-top: 20px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08); }
.reminders h3 { margin: 0 0 12px; font-size: 1rem; }
.reminder-state { margin-left: 8px; font-size: 0.75rem; color: rgba(245,247,255,0.62); }
@keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { .hero, .card { animation: none; } }
</style>
