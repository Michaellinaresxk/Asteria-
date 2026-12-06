import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import type { SkyBody, SkyStar } from '@/shared/types/sky';

import SkyMap from './SkyMap.vue';

const bodies: SkyBody[] = [
  {
    id: 'mars', name: 'Marte', type: 'planet', altitude: 45, azimuth: 90, magnitude: -1.2,
    ra: 10, dec: 12, constellation: 'Leo', distanceAu: 1.2, illumination: 0.6,
  },
  {
    id: 'sun', name: 'Sol', type: 'sun', altitude: -30, azimuth: 200, magnitude: -26,
    ra: 16, dec: -22, constellation: 'Oph', distanceAu: 1, illumination: 1,
  },
];

const stars: SkyStar[] = [
  { id: '27989', altitude: 40, azimuth: 120, magnitude: 0.5, ra: 5.9, dec: 7.4, label: 'Betelgeuse' },
];

describe('SkyMap', () => {
  it('only plots objects above the horizon and emits selection', async () => {
    const wrapper = mount(SkyMap, { props: { bodies, stars } });

    expect(wrapper.text()).toContain('Marte');
    expect(wrapper.text()).not.toContain('Sol');
    expect(wrapper.text()).toContain('Betelgeuse');

    await wrapper.find('.planet').trigger('click');
    expect(wrapper.emitted('select')?.[0]).toEqual(['mars']);
  });

  it('shows an empty state when nothing is above the horizon', () => {
    const wrapper = mount(SkyMap, { props: { bodies: [bodies[1]!], stars: [] } });
    expect(wrapper.text()).toContain('No hay objetos sobre el horizonte');
  });

  it('highlights the requested constellation lines', () => {
    const wrapper = mount(SkyMap, {
      props: {
        bodies: [],
        constellations: [{
          id: 'Ori',
          segments: [[
            { x: 100, y: 100, visible: true },
            { x: 120, y: 110, visible: true },
            { x: 130, y: 120, visible: false },
          ]],
        }],
        highlight: 'Ori',
      },
    });

    expect(wrapper.findAll('.constellation-line')).toHaveLength(1);
    expect(wrapper.find('.constellation-line.highlighted').exists()).toBe(true);
  });
});
