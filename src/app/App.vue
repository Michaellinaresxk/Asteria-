<script setup lang="ts">
import { RouterView } from 'vue-router';

import AppNav from './components/AppNav.vue';
import AppFooter from './components/AppFooter.vue';
import StarfieldBackground from '@/shared/components/StarfieldBackground.vue';
import { useReminders } from '@/features/reminders/composables/useReminders';

useReminders();
</script>

<template>
  <div id="app-shell">
    <StarfieldBackground />
    <AppNav />
    <main class="main-content">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter />
  </div>
</template>

<style lang="scss">
#app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  isolation: isolate;
  background:
    radial-gradient(ellipse 80% 50% at 50% -10%, rgba(56, 189, 248, 0.12), transparent 60%),
    radial-gradient(ellipse 60% 40% at 80% 10%, rgba(99, 102, 241, 0.1), transparent 60%),
    linear-gradient(180deg, #050816 0%, #0b1020 40%, #080d1a 100%);
  color: #f5f7ff;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.main-content {
  flex: 1;
  padding: 28px 16px 48px;
  position: relative;
  z-index: 1;
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active {
    transition: none;
  }
}
</style>
