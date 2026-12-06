import { flushPromises, mount } from '@vue/test-utils';
import { computed, ref } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SkyBody } from '@/shared/types/sky';

import SkyMap from '../components/SkyMap.vue';
import { createObserver } from '../utils/coordinates';
import VisiblePlanetsView from './VisiblePlanetsView.vue';

const mars: SkyBody = {
  id: 'mars', name: 'Marte', type: 'planet', altitude: 45, azimuth: 90, magnitude: -1.2,
  ra: 10.4576, dec: 12.7457, constellation: 'Leo', distanceAu: 1.2, illumination: 0.6,
};

vi.mock('vue-router', () => ({ useRoute: () => ({ query: {} }) }));
vi.mock('../composables/useSkyCoordinates', () => ({
  useSkyCoordinates: () => ({
    bodies: ref([mars]),
    stars: ref([]),
    constellations: ref([]),
    observer: ref(createObserver(40.4, -3.7)),
    effectiveDate: ref(new Date('2026-12-06T22:00:00Z')),
    offsetMinutes: ref(0),
    timeLabel: computed(() => '22:00'),
  }),
}));

describe('VisiblePlanetsView', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the interactive sky map alongside the planet data', async () => {
    const wrapper = mount(VisiblePlanetsView);
    await flushPromises();

    const text = wrapper.text();
    expect(text).toContain('Mapa del cielo');
    expect(text).toContain('Marte');
    expect(text).toContain('10h 27m');
    expect(text).toContain('+12° 45′');
    expect(wrapper.findComponent(SkyMap).exists()).toBe(true);
  });

  it('lets the user change the simulated time', async () => {
    const wrapper = mount(VisiblePlanetsView);
    const slider = wrapper.find('#time-slider');
    await slider.setValue('60');
    expect(wrapper.text()).toContain('+60 min');
  });
});
