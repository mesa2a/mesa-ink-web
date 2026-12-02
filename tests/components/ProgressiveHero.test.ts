import { mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import ProgressiveHero from '../../app/components/ProgressiveHero.vue'

let intersect: (entries: any[]) => void
const disconnect = vi.fn()
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals() })
const setup = (reduce = false) => {
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: any) { intersect = callback }
    observe() {}
    disconnect = disconnect
  })
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: reduce, addEventListener: vi.fn(), removeEventListener: vi.fn() } as any)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  return mount(ProgressiveHero)
}
it('keeps the image until playback starts and falls back on an error', async () => {
  const wrapper = setup()
  expect(wrapper.find('video').exists()).toBe(false)
  await wrapper.get('img').trigger('load')
  await vi.advanceTimersByTimeAsync(200)
  expect(wrapper.get('video').classes()).not.toContain('visible')
  // A slow download must not replace the poster before playback starts.
  await vi.advanceTimersByTimeAsync(10000)
  expect(wrapper.get('video').classes()).not.toContain('visible')
  expect(wrapper.get('img').attributes('src')).toBe('/top-hero-desk-poster.webp')
  await wrapper.get('video').trigger('playing')
  expect(wrapper.get('video').classes()).toContain('visible')
  await wrapper.get('video').trigger('error')
  expect(wrapper.find('video').exists()).toBe(false)
  expect(wrapper.find('img').exists()).toBe(true)
  wrapper.unmount()
})
it('pauses offscreen and resumes only when both onscreen and the tab is visible', async () => {
  const wrapper = setup()
  await wrapper.get('button').trigger('click')
  await wrapper.get('video').trigger('canplay')
  await wrapper.get('video').trigger('playing')
  const play = vi.mocked(HTMLMediaElement.prototype.play)
  play.mockClear()
  intersect([{ isIntersecting: false }])
  expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled()
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  document.dispatchEvent(new Event('visibilitychange'))
  intersect([{ isIntersecting: true }])
  expect(play).not.toHaveBeenCalled()
  hidden.mockReturnValue(false)
  document.dispatchEvent(new Event('visibilitychange'))
  expect(play).toHaveBeenCalledTimes(1)
  wrapper.unmount()
  expect(disconnect).toHaveBeenCalled()
})
it('preserves a manual pause across visibility changes', async () => {
  const wrapper = setup()
  await wrapper.get('button').trigger('click')
  await wrapper.get('video').trigger('playing')
  await wrapper.get('button').trigger('click')
  vi.mocked(HTMLMediaElement.prototype.play).mockClear()
  intersect([{ isIntersecting: false }])
  intersect([{ isIntersecting: true }])
  document.dispatchEvent(new Event('visibilitychange'))
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  wrapper.unmount()
})
it('does not download automatically with reduced motion, but allows explicit play', async () => {
  const wrapper = setup(true)
  await wrapper.get('img').trigger('load')
  await vi.advanceTimersByTimeAsync(1000)
  expect(wrapper.find('video').exists()).toBe(false)
  await wrapper.get('button').trigger('click')
  expect(wrapper.get('video').attributes('src')).toBe('/top-hero-desk.mp4')
  wrapper.unmount()
})
it('leaves the image visible if autoplay is rejected', async () => {
  const wrapper = setup()
  vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new Error('autoplay blocked'))
  await wrapper.get('button').trigger('click')
  await wrapper.get('video').trigger('canplay')
  expect(wrapper.get('video').classes()).not.toContain('visible')
  expect(wrapper.get('button').attributes('aria-label')).toBe('背景動画を再生')
  wrapper.unmount()
})
