<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
const open = ref(false);
const moreOpen = ref(false);
const moreWrap = ref<HTMLElement | null>(null);

const primaryLinks = [
  { to: '/', label: 'Hoy' },
  { to: '/cielo', label: 'Cielo' },
  { to: '/eventos', label: 'Eventos' },
  { to: '/planetas', label: 'Planetas' },
  { to: '/lanzamientos', label: 'Lanzamientos' },
  { to: '/iss', label: 'ISS' },
];

const moreLinks = [
  { to: '/fotos', label: 'Fotos' },
  { to: '/planeta-vivo', label: 'Tierra' },
  { to: '/constelaciones', label: 'Guía' },
  { to: '/aprende', label: 'Aprende' },
  { to: '/favoritos', label: 'Favoritos' },
  { to: '/about', label: 'About' },
];

watch(() => route.fullPath, () => {
  open.value = false;
  moreOpen.value = false;
});

function toggleMenu() {
  open.value = !open.value;
  moreOpen.value = false;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    open.value = false;
    moreOpen.value = false;
  }
}

function onDocumentClick(e: MouseEvent) {
  if (moreWrap.value && !moreWrap.value.contains(e.target as Node)) {
    moreOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onUnmounted(() => document.removeEventListener('click', onDocumentClick));
</script>

<template>
  <nav class="app-nav" aria-label="Navegación principal" @keydown="onKeydown">
    <div class="nav-inner">
      <RouterLink to="/" class="brand" aria-label="Asteria inicio">
        <span class="brand-mark" aria-hidden="true">
          <span class="brand-dot"></span>
        </span>
        <span class="brand-name">Asteria</span>
      </RouterLink>

      <button
        class="menu-btn"
        type="button"
        :aria-expanded="open ? 'true' : 'false'"
        aria-controls="mobile-menu"
        @click="toggleMenu"
      >
        <span class="sr-only">Menú</span>
        <span class="menu-icon" :class="{ open }"><span></span><span></span><span></span></span>
      </button>

      <div class="desktop-links">
        <RouterLink v-for="link in primaryLinks" :key="link.to" :to="link.to" class="nav-link">
          {{ link.label }}
        </RouterLink>
        <div ref="moreWrap" class="more-wrap">
          <button
            class="nav-link more-btn"
            type="button"
            :aria-expanded="moreOpen ? 'true' : 'false'"
            @click="moreOpen = !moreOpen"
          >
            Más
            <svg class="chevron" :class="{ rotated: moreOpen }" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <Transition name="drop">
            <div v-if="moreOpen" class="dropdown">
              <RouterLink v-for="link in moreLinks" :key="link.to" :to="link.to" class="dropdown-link">
                {{ link.label }}
              </RouterLink>
            </div>
          </Transition>
        </div>
      </div>
    </div>

    <Transition name="menu">
      <div v-if="open" id="mobile-menu" class="mobile-menu">
        <div class="mobile-group">
          <p class="group-label">Explorar</p>
          <RouterLink v-for="link in primaryLinks" :key="link.to" :to="link.to" class="mobile-link">{{ link.label }}</RouterLink>
        </div>
        <div class="mobile-group">
          <p class="group-label">Más secciones</p>
          <RouterLink v-for="link in moreLinks" :key="link.to" :to="link.to" class="mobile-link">{{ link.label }}</RouterLink>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<style scoped lang="scss">
.app-nav {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(5, 8, 22, 0.72);
  backdrop-filter: blur(20px) saturate(140%);
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

.nav-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 68px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: #f8fafc;
  flex-shrink: 0;
}
.brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, rgba(125,211,252,0.22), rgba(99,102,241,0.18));
  border: 1px solid rgba(125,211,252,0.25);
  box-shadow: 0 0 24px rgba(125,211,252,0.12);
}
.brand-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #7dd3fc;
  box-shadow: 0 0 0 4px rgba(125,211,252,0.15), 0 0 18px rgba(125,211,252,0.8);
}
.brand-name {
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #f8fafc;
}

.menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid rgba(148,163,184,0.16);
  border-radius: 12px;
  background: rgba(255,255,255,0.03);
  color: #f8fafc;
  cursor: pointer;
}
.menu-btn:hover { background: rgba(255,255,255,0.07); }

.menu-icon { width: 18px; height: 12px; position: relative; display: inline-block; }
.menu-icon span { position: absolute; left: 0; width: 100%; height: 1.5px; background: currentColor; border-radius: 2px; transition: transform .2s ease, opacity .2s ease, top .2s ease; }
.menu-icon span:nth-child(1) { top: 0; }
.menu-icon span:nth-child(2) { top: 5px; }
.menu-icon span:nth-child(3) { top: 10px; }
.menu-icon.open span:nth-child(1) { top: 5px; transform: rotate(45deg); }
.menu-icon.open span:nth-child(2) { opacity: 0; }
.menu-icon.open span:nth-child(3) { top: 5px; transform: rotate(-45deg); }

.desktop-links { display: none; align-items: center; gap: 4px; }

.nav-link {
  position: relative;
  color: rgba(226, 232, 240, 0.72);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.88rem;
  padding: 10px 12px;
  border-radius: 10px;
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  border: 0;
  cursor: pointer;
  font-family: inherit;
  transition: color .18s ease, background .18s ease;
}
.nav-link:hover { color: #f8fafc; background: rgba(255,255,255,0.05); }
.nav-link.router-link-exact-active {
  color: #f8fafc;
  background: rgba(125, 211, 252, 0.1);
}
.nav-link.router-link-exact-active::after {
  content: '';
  position: absolute;
  bottom: 6px;
  left: 12px;
  right: 12px;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, #7dd3fc, #818cf8);
}

.more-wrap { position: relative; }
.chevron { transition: transform .2s ease; opacity: 0.6; }
.chevron.rotated { transform: rotate(180deg); }

.dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 14px);
  min-width: 210px;
  padding: 8px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(148,163,184,0.14);
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.45);
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dropdown-link {
  color: rgba(226,232,240,0.82);
  text-decoration: none;
  padding: 10px 12px;
  border-radius: 10px;
  font-weight: 500;
  font-size: 0.88rem;
}
.dropdown-link:hover { background: rgba(255,255,255,0.06); color: #fff; }
.dropdown-link.router-link-exact-active { background: rgba(125,211,252,0.1); color: #7dd3fc; }

.mobile-menu {
  padding: 8px 20px 20px;
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  gap: 4px;
  border-top: 1px solid rgba(148,163,184,0.1);
  background: rgba(5, 8, 22, 0.96);
}
.mobile-group { padding: 10px 0 2px; }
.mobile-group + .mobile-group { border-top: 1px solid rgba(148,163,184,0.08); padding-top: 12px; }
.group-label { margin: 0 0 6px; padding: 0 12px; color: rgba(148,163,184,0.8); font-size: 0.7rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; }
.mobile-link { display: flex; align-items: center; min-height: 44px; padding: 10px 12px; border-radius: 10px; color: rgba(226,232,240,0.86); text-decoration: none; font-weight: 500; font-size: 0.94rem; }
.mobile-link:hover { background: rgba(255,255,255,0.05); color: #fff; }
.mobile-link.router-link-exact-active { background: rgba(125,211,252,0.1); color: #7dd3fc; }

.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
.menu-enter-active, .menu-leave-active { transition: opacity .2s ease, transform .2s ease; }
.menu-enter-from, .menu-leave-to { opacity: 0; transform: translateY(-6px); }
.drop-enter-active, .drop-leave-active { transition: opacity .15s ease, transform .15s ease; }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-4px); }

@media (min-width: 980px) {
  .menu-btn { display: none; }
  .desktop-links { display: flex; }
  .mobile-menu { display: none !important; }
}
@media (prefers-reduced-motion: reduce) {
  .menu-icon span, .menu-enter-active, .menu-leave-active, .drop-enter-active, .drop-leave-active, .nav-link, .mobile-link, .dropdown-link { transition: none; }
}
</style>
