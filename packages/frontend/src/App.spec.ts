import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import App from './App.vue';

// Mock Lucide icons to avoid rendering errors in tests
vi.mock('lucide-vue-next', () => ({
  LinkIcon: { template: '<span>LinkIcon</span>' },
  CopyIcon: { template: '<span>CopyIcon</span>' },
  CheckIcon: { template: '<span>CheckIcon</span>' },
  ExternalLinkIcon: { template: '<span>ExternalLinkIcon</span>' },
  SparklesIcon: { template: '<span>SparklesIcon</span>' },
  TrashIcon: { template: '<span>TrashIcon</span>' },
  Loader2Icon: { template: '<span>Loader2Icon</span>' },
  RefreshCwIcon: { template: '<span>RefreshCwIcon</span>' }
}));

describe('App.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = vi.fn().mockImplementation(() => 
      Promise.resolve({
        json: () => Promise.resolve({ success: true, data: [] })
      })
    ) as any;
  });

  it('renders title and components correctly', async () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain('SnapLink Shortener');
    expect(wrapper.find('input#urlOriginal').exists()).toBe(true);
    expect(wrapper.find('input#urlShort').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true);
  });

  it('displays validation error if original URL is empty on submit', async () => {
    const wrapper = mount(App);
    await wrapper.find('form').trigger('submit.prevent');
    expect(wrapper.text()).toContain('Original URL is required');
  });

  it('calls fetch when shortening a URL', async () => {
    const mockFetch = vi.fn().mockImplementation(() =>
      Promise.resolve({
        json: () => Promise.resolve({ success: true, data: { id: '1', url_original: 'https://example.com', url_short: 'abc' } })
      })
    );
    globalThis.fetch = mockFetch as any;

    const wrapper = mount(App);
    await wrapper.find('input#urlOriginal').setValue('https://example.com');
    await wrapper.find('input#urlShort').setValue('abc');
    await wrapper.find('form').trigger('submit.prevent');

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/shorten',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ urlOriginal: 'https://example.com', urlShort: 'abc' })
      })
    );
  });
});
