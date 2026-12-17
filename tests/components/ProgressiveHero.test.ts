import { mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import ProgressiveHero from '../../app/components/ProgressiveHero.vue'

let intersect: (entries: any[]) => void
const disconnect = vi.fn()
afterEach(() => {
  Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined })
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
const setup = (reduce = false, saveData = false) => {
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: any) { intersect = callback }
    observe() {}
    disconnect = disconnect
  })
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: reduce, addEventListener: vi.fn(), removeEventListener: vi.fn() } as any)
  Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData } })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  return mount(ProgressiveHero)
}
it('loads and starts muted autoplay immediately while keeping the poster until playback starts, and falls back on an error', async () => {
  const wrapper = setup()
  await wrapper.vm.$nextTick()
  const video = wrapper.get('video')
  expect(video.attributes('src')).toBe('/top-hero-desk.mp4')
  expect(video.attributes('poster')).toBe('/top-hero-desk-poster.webp')
  expect(video.attributes('autoplay')).toBeDefined()
  expect((video.element as HTMLVideoElement).muted).toBe(true)
  expect(video.attributes('loop')).toBeDefined()
  expect(video.attributes('playsinline')).toBeDefined()
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1)
  expect(video.classes()).not.toContain('visible')
  // A slow download must not replace the poster before playback starts.
  await vi.advanceTimersByTimeAsync(10000)
  expect(video.classes()).not.toContain('visible')
  expect(wrapper.get('img').attributes('src')).toBe('/top-hero-desk-poster.webp')
  await video.trigger('playing')
  expect(video.classes()).toContain('visible')
  await video.trigger('error')
  expect(wrapper.find('video').exists()).toBe(false)
  expect(wrapper.find('img').exists()).toBe(true)
  wrapper.unmount()
})
it('pauses offscreen and resumes only when both onscreen and the tab is visible', async () => {
  const wrapper = setup()
  await wrapper.vm.$nextTick()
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
  await wrapper.vm.$nextTick()
  await wrapper.get('video').trigger('playing')
  await wrapper.get('button').trigger('click')
  vi.mocked(HTMLMediaElement.prototype.play).mockClear()
  intersect([{ isIntersecting: false }])
  intersect([{ isIntersecting: true }])
  document.dispatchEvent(new Event('visibilitychange'))
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  wrapper.unmount()
})
it('still autoplays with reduced motion enabled and allows manual pause', async () => {
  const wrapper = setup(true)
  await wrapper.vm.$nextTick()
  expect(wrapper.get('video').attributes('src')).toBe('/top-hero-desk.mp4')
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1)
  await wrapper.get('video').trigger('playing')
  await wrapper.get('button').trigger('click')
  expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled()
  wrapper.unmount()
})
it('does not download automatically when saveData is enabled, but allows explicit play', async () => {
  const wrapper = setup(false, true)
  await wrapper.vm.$nextTick()
  await wrapper.get('img').trigger('load')
  await vi.advanceTimersByTimeAsync(1000)
  expect(wrapper.find('video').exists()).toBe(false)
  await wrapper.get('button').trigger('click')
  await wrapper.vm.$nextTick()
  expect(wrapper.get('video').attributes('src')).toBe('/top-hero-desk.mp4')
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1)
  wrapper.unmount()
})
it('leaves the image visible if autoplay is rejected', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: any) { intersect = callback }
    observe() {}
    disconnect = disconnect
  })
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() } as any)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('autoplay blocked'))
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  const wrapper = mount(ProgressiveHero)
  await wrapper.vm.$nextTick()
  await Promise.resolve()
  expect(wrapper.get('video').classes()).not.toContain('visible')
  expect(wrapper.get('button').attributes('aria-label')).toBe('背景動画を再生')
  wrapper.unmount()
})
