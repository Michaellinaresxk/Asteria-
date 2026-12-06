<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
const open = ref(false);
const openDropdown = ref<'observe' | 'explore' | null>(null);
const observeWrap = ref<HTMLElement | null>(null);
const exploreWrap = ref<HTMLElement | null>(null);

const primaryLinks = [
  { to: '/', label: 'Hoy' },
  { to: '/cielo', label: 'Cielo' },
  { to: '/eventos', label: 'Eventos' },
];

const observeLinks = [
  { to: '/planetas', label: 'Planetas' },
  { to: '/lanzamientos', label: 'Lanzamientos' },
  { to: '/iss', label: 'ISS' },
];

const exploreLinks = [
  { to: '/fotos', label: 'Galería de fotos' },
  { to: '/planeta-vivo', label: 'Eventos de la Tierra' },
  { to: '/constelaciones', label: 'Constelaciones' },
  { to: '/aprende', label: 'Aprende' },
  { to: '/favoritos', label: 'Favoritos' },
  { to: '/about', label: 'Acerca de' },
];

watch(() => route.fullPath, () => {
  open.value = false;
  openDropdown.value = null;
});

function toggleMenu() {
  open.value = !open.value;
  openDropdown.value = null;
}

function toggleDropdown(name: 'observe' | 'explore') {
  openDropdown.value = openDropdown.value === name ? null : name;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    open.value = false;
    openDropdown.value = null;
  }
}

function onDocumentClick(e: MouseEvent) {
  const target = e.target as Node;
  if (!observeWrap.value?.contains(target) && !exploreWrap.value?.contains(target)) {
    openDropdown.value = null;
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
        <div ref="observeWrap" class="more-wrap">
          <button
            class="nav-link more-btn"
            type="button"
            :aria-expanded="openDropdown === 'observe' ? 'true' : 'false'"
            aria-controls="observe-dropdown"
            @click="toggleDropdown('observe')"
          >
            Observar
            <svg class="chevron" :class="{ rotated: openDropdown === 'observe' }" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <Transition name="drop">
            <div v-if="openDropdown === 'observe'" id="observe-dropdown" class="dropdown">
              <RouterLink v-for="link in observeLinks" :key="link.to" :to="link.to" class="dropdown-link">
                {{ link.label }}
              </RouterLink>
            </div>
          </Transition>
        </div>
        <div ref="exploreWrap" class="more-wrap">
          <button
            class="nav-link more-btn"
            type="button"
            :aria-expanded="openDropdown === 'explore' ? 'true' : 'false'"
            aria-controls="explore-dropdown"
            @click="toggleDropdown('explore')"
          >
            Explorar
            <svg class="chevron" :class="{ rotated: openDropdown === 'explore' }" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <Transition name="drop">
            <div v-if="openDropdown === 'explore'" id="explore-dropdown" class="dropdown">
              <RouterLink v-for="link in exploreLinks" :key="link.to" :to="link.to" class="dropdown-link">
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
          <p class="group-label">Hoy y eventos</p>
          <RouterLink v-for="link in primaryLinks" :key="link.to" :to="link.to" class="mobile-link">{{ link.label }}</RouterLink>
        </div>
        <div class="mobile-group">
          <p class="group-label">Observar</p>
          <RouterLink v-for="link in observeLinks" :key="link.to" :to="link.to" class="mobile-link">{{ link.label }}</RouterLink>
        </div>
        <div class="mobile-group">
          <p class="group-label">Explorar y aprender</p>
          <RouterLink v-for="link in exploreLinks" :key="link.to" :to="link.to" class="mobile-link">{{ link.label }}</RouterLink>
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
  background: rgba(8, 13, 28, 0.82);
  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  border-bottom: 1px solid rgba(125, 211, 252, 0.1);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.25), inset 0 -1px 0 rgba(125, 211, 252, 0.06);
}
.app-nav::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(125,211,252,0.45) 30%, rgba(129,140,248,0.35) 70%, transparent);
  pointer-events: none;
}

.nav-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-height: 72px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: #f8fafc;
  flex-shrink: 0;
}
.brand-mark {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: linear-gradient(145deg, rgba(56,189,248,0.28), rgba(99,102,241,0.22));
  border: 1px solid rgba(125,211,252,0.35);
  box-shadow: 0 0 0 1px rgba(125,211,252,0.08), 0 8px 24px rgba(56,189,248,0.18);
}
.brand-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #7dd3fc;
  box-shadow: 0 0 0 4px rgba(125,211,252,0.14), 0 0 20px rgba(125,211,252,0.9);
}
.brand-name {
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #f8fafc;
}

.menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border: 1px solid rgba(148,163,184,0.18);
  border-radius: 14px;
  background: rgba(255,255,255,0.04);
  color: #f8fafc;
  cursor: pointer;
}
.menu-btn:hover { background: rgba(125,211,252,0.08); border-color: rgba(125,211,252,0.25); }

.menu-icon { width: 18px; height: 12px; position: relative; display: inline-block; }
.menu-icon span { position: absolute; left: 0; width: 100%; height: 1.5px; background: currentColor; border-radius: 2px; transition: transform .2s ease, opacity .2s ease, top .2s ease; }
.menu-icon span:nth-child(1) { top: 0; }
.menu-icon span:nth-child(2) { top: 5px; }
.menu-icon span:nth-child(3) { top: 10px; }
.menu-icon.open span:nth-child(1) { top: 5px; transform: rotate(45deg); }
.menu-icon.open span:nth-child(2) { opacity: 0; }
.menu-icon.open span:nth-child(3) { top: 5px; transform: rotate(-45deg); }

.desktop-links { display: none; align-items: center; gap: 6px; }

.nav-link {
  position: relative;
  color: rgba(226, 232, 240, 0.68);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.86rem;
  padding: 10px 14px;
  border-radius: 999px;
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  font-family: inherit;
  transition: color .18s ease, background .18s ease, border-color .18s ease, transform .18s ease;
}
.nav-link:hover { color: #f8fafc; background: rgba(255,255,255,0.06); }
.nav-link.router-link-exact-active {
  color: #e0f2fe;
  background: rgba(56, 189, 248, 0.14);
  border-color: rgba(125, 211, 252, 0.22);
  box-shadow: 0 0 0 1px rgba(125,211,252,0.06), 0 8px 20px rgba(56,189,248,0.08);
}

.more-wrap { position: relative; }
.chevron { transition: transform .2s ease; opacity: 0.7; }
.chevron.rotated { transform: rotate(180deg); }

.dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 16px);
  min-width: 220px;
  padding: 8px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(148,163,184,0.14);
  border-radius: 18px;
  box-shadow: 0 24px 60px rgba(0,0,0,0.5);
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dropdown-link {
  color: rgba(226,232,240,0.82);
  text-decoration: none;
  padding: 11px 12px;
  border-radius: 10px;
  font-weight: 500;
  font-size: 0.88rem;
}
.dropdown-link:hover { background: rgba(255,255,255,0.06); color: #fff; }
.dropdown-link.router-link-exact-active { background: rgba(56,189,248,0.12); color: #7dd3fc; }

.mobile-menu {
  padding: 10px 20px 24px;
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  gap: 4px;
  border-top: 1px solid rgba(148,163,184,0.1);
  background: rgba(8, 13, 28, 0.98);
}
.mobile-group { padding: 10px 0 2px; }
.mobile-group + .mobile-group { border-top: 1px solid rgba(148,163,184,0.08); padding-top: 14px; }
.group-label { margin: 0 0 8px; padding: 0 12px; color: #7dd3fc; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
.mobile-link { display: flex; align-items: center; min-height: 46px; padding: 10px 14px; border-radius: 12px; color: rgba(226,232,240,0.86); text-decoration: none; font-weight: 500; font-size: 0.95rem; border: 1px solid transparent; }
.mobile-link:hover { background: rgba(255,255,255,0.05); color: #fff; }
.mobile-link.router-link-exact-active { background: rgba(56,189,248,0.12); color: #e0f2fe; border-color: rgba(125,211,252,0.16); }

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
