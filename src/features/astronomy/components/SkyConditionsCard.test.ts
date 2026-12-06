import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import SkyConditionsCard from './SkyConditionsCard.vue';

const props = {
  currentKp: 2.3,
  maxKp: 4.1,
  kpLevel: 'unsettled' as const,
  kpLabel: 'Actividad moderada',
  aurora: {
    observationTime: '2026-12-06T16:48:00Z',
    forecastTime: '2026-12-06T17:57:00Z',
    latitude: 40,
    longitude: 356,
    probability: 12,
  },
  cloudPercent: 30,
  cloudLabel: 'Parcialmente nublado',
  observingScore: 70,
  observationTip: 'Visibilidad parcial; busca claros.',
  loading: false,
  errors: [],
};

describe('SkyConditionsCard', () => {
  it('renders the Kp, aurora and cloud metrics', () => {
    const wrapper = mount(SkyConditionsCard, { props });

    const text = wrapper.text();
    expect(text).toContain('Condiciones para observar');
    expect(text).toContain('2.3');
    expect(text).toContain('Actividad moderada');
    expect(text).toContain('12%');
    expect(text).toContain('Parcialmente nublado');
    expect(text).toContain('Visibilidad parcial');
  });

  it('shows skeletons while loading', () => {
    const wrapper = mount(SkyConditionsCard, { props: { ...props, loading: true } });
    expect(wrapper.find('.loading-block').exists()).toBe(true);
  });

  it('reports which sources failed', () => {
    const wrapper = mount(SkyConditionsCard, { props: { ...props, errors: ['aurora', 'nubosidad'] } });
    expect(wrapper.text()).toContain('Sin datos de aurora, nubosidad.');
  });
});
