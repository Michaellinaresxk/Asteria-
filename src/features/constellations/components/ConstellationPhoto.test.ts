import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { searchCommonsImages } from '@/shared/services/commonsImages';
import type { Constellation } from '../data/constellations';
import ConstellationPhoto from './ConstellationPhoto.vue';

vi.mock('@/shared/services/commonsImages', () => ({ searchCommonsImages: vi.fn() }));

const constellation: Constellation = {
  id: 'orion',
  name: 'Orión',
  latin: 'Orion',
  iau: 'Ori',
  hemisphere: 'both',
  seasons: ['winter'],
  description: 'Constelación de prueba.',
  highlight: 'Betelgeuse',
  tip: 'Busca el cinturón.',
};

const photos = [
  {
    id: '1',
    title: 'Orion en el cielo',
    thumbUrl: 'https://example.com/orion.jpg',
    imageUrl: 'https://example.com/orion-full.jpg',
    pageUrl: 'https://commons.wikimedia.org/wiki/File:Orion.jpg',
    license: 'CC BY-SA 4.0',
  },
  {
    id: '2',
    title: 'Orión en invierno',
    thumbUrl: 'https://example.com/orion-2.jpg',
    imageUrl: 'https://example.com/orion-2-full.jpg',
    pageUrl: 'https://commons.wikimedia.org/wiki/File:Orion_2.jpg',
    license: 'CC BY 4.0',
  },
];

describe('ConstellationPhoto', () => {
  beforeEach(() => vi.mocked(searchCommonsImages).mockReset());

  it('loads real photos with attribution and lets the user compare another image', async () => {
    vi.mocked(searchCommonsImages).mockResolvedValue(photos);

    const wrapper = mount(ConstellationPhoto, { props: { constellation } });
    await flushPromises();

    expect(searchCommonsImages).toHaveBeenCalledWith('Orion constellation night sky stars', 5);
    expect(wrapper.find('img').attributes('src')).toBe('https://example.com/orion.jpg');
    expect(wrapper.text()).toContain('CC BY-SA 4.0');
    expect(wrapper.text()).toContain('Fuente: Wikimedia Commons');

    await wrapper.find('button').trigger('click');
    expect(wrapper.find('img').attributes('src')).toBe('https://example.com/orion-2.jpg');
  });

  it('explains when no suitable photo is available', async () => {
    vi.mocked(searchCommonsImages).mockResolvedValue([]);

    const wrapper = mount(ConstellationPhoto, { props: { constellation } });
    await flushPromises();

    expect(wrapper.text()).toContain('No encontramos una foto adecuada.');
    expect(wrapper.find('img').exists()).toBe(false);
  });
});
