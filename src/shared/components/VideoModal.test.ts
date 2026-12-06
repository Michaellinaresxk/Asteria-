import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import VideoModal from './VideoModal.vue';

describe('VideoModal', () => {
  it('renders an MP4 player when src is provided', () => {
    const wrapper = mount(VideoModal, { props: { title: 'NASA', src: 'https://example.com/video.mp4' } });
    expect(wrapper.find('video').attributes('src')).toBe('https://example.com/video.mp4');
    expect(wrapper.find('iframe').exists()).toBe(false);
  });

  it('renders a YouTube embed when embedUrl is provided', () => {
    const wrapper = mount(VideoModal, {
      props: { title: 'Lanzamiento', embedUrl: 'https://www.youtube-nocookie.com/embed/abc123XYZ12' },
    });

    const iframe = wrapper.find('iframe');
    expect(iframe.exists()).toBe(true);
    expect(iframe.attributes('src')).toContain('youtube-nocookie.com/embed/');
  });

  it('emits close on Escape', async () => {
    const wrapper = mount(VideoModal, { props: { title: 'NASA', src: 'https://example.com/video.mp4' } });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('close')).toHaveLength(1);
  });
});
