import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getApodArchive } from '@/shared/services/apodArchive';
import { searchCommonsImages } from '@/shared/services/commonsImages';
import { getEpicImages } from '@/shared/services/epic';
import { getNasaVideoUrl, searchNasaVideos } from '@/shared/services/nasaVideos';

import PhotoGalleryView from './PhotoGalleryView.vue';

vi.mock('@/shared/services/apodArchive', () => ({ getApodArchive: vi.fn() }));
vi.mock('@/shared/services/commonsImages', () => ({ searchCommonsImages: vi.fn() }));
vi.mock('@/shared/services/epic', () => ({ getEpicImages: vi.fn() }));
vi.mock('@/shared/services/nasaVideos', () => ({ searchNasaVideos: vi.fn(), getNasaVideoUrl: vi.fn() }));

describe('PhotoGalleryView', () => {
  beforeEach(() => {
    vi.mocked(getApodArchive).mockReset();
    vi.mocked(searchCommonsImages).mockReset();
    vi.mocked(getEpicImages).mockReset();
    vi.mocked(searchNasaVideos).mockReset();
    vi.mocked(getNasaVideoUrl).mockReset();
  });

  it('renders Commons photos by default, opens the lightbox and switches to APOD', async () => {
    vi.mocked(getApodArchive).mockResolvedValue([{
      date: '2026-11-23',
      title: 'Nebulosa de prueba',
      explanation: 'Una nebulosa real',
      media_type: 'image',
      url: 'https://example.com/thumb.jpg',
      hdurl: 'https://example.com/full.jpg',
    }]);
    vi.mocked(searchCommonsImages).mockResolvedValue([{
      id: '1',
      title: 'Galaxia de prueba',
      thumbUrl: 'https://example.com/commons-thumb.jpg',
      imageUrl: 'https://example.com/commons-full.jpg',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
      license: 'CC BY-SA 4.0',
    }]);

    const wrapper = mount(PhotoGalleryView);
    await flushPromises();

    expect(wrapper.text()).toContain('Galaxia de prueba');
    expect(wrapper.find('img').attributes('src')).toBe('https://example.com/commons-thumb.jpg');

    await wrapper.find('.photo-button').trigger('click');
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true);
    await wrapper.find('.close-btn').trigger('click');
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);

    const apodTab = wrapper.findAll('.tab').find((tab) => tab.text().includes('APOD'));
    await apodTab!.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('Nebulosa de prueba');
    expect(getApodArchive).toHaveBeenCalledTimes(1);
  });

  it('shows Earth images from EPIC', async () => {
    vi.mocked(getEpicImages).mockResolvedValue([{
      id: 'epic-1',
      date: '2026-11-21 00:41:06',
      imageUrl: 'https://example.com/earth.png',
      caption: 'Vista de la Tierra',
      lat: -16.7,
      lon: 156.9,
    }]);

    const wrapper = mount(PhotoGalleryView);
    await flushPromises();

    const epicTab = wrapper.findAll('.tab').find((tab) => tab.text().includes('EPIC'));
    await epicTab!.trigger('click');
    await flushPromises();

    expect(getEpicImages).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('La Tierra · 2026-11-21');
  });

  it('opens a NASA video in the player', async () => {
    vi.mocked(searchNasaVideos).mockResolvedValue([{
      id: 'VID-1',
      title: 'Vídeo de prueba',
      description: 'Animación del sistema solar',
      thumbUrl: 'https://example.com/video-thumb.jpg',
    }]);
    vi.mocked(getNasaVideoUrl).mockResolvedValue('https://example.com/video.mp4');

    const wrapper = mount(PhotoGalleryView);
    await flushPromises();

    const videosTab = wrapper.findAll('.tab').find((tab) => tab.text().includes('Videos'));
    await videosTab!.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('Vídeo de prueba');
    await wrapper.find('.photo-button').trigger('click');
    await flushPromises();

    expect(getNasaVideoUrl).toHaveBeenCalledWith('VID-1');
    expect(wrapper.find('video').attributes('src')).toBe('https://example.com/video.mp4');
  });
});
