import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import MotionStage from '../../app/components/motion/MotionStage.vue'

// motiongraf のデモは <div class="stage"> に .play が付いたときだけ動く。
// MotionStage はその stage HTML を描き、画面に入ったら .play を付け、「もういちど」で再生し直す。
const stage = '<div class="stage stage-reveal" aria-hidden="true"><h2 class="fx-reveal"><span><i>ふわっと</i></span></h2></div>'

const observers: Array<{ cb: IntersectionObserverCallback; observe: ReturnType<typeof vi.fn> }> = []

describe('MotionStage', () => {
  beforeEach(() => {
    observers.length = 0
    vi.stubGlobal('IntersectionObserver', vi.fn((cb: IntersectionObserverCallback) => {
      const io = { cb, observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() }
      observers.push(io)
      return io
    }))
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the stage markup as-is', () => {
    const wrapper = mount(MotionStage, { props: { id: 'reveal', stage } })

    const el = wrapper.find('.stage.stage-reveal')
    expect(el.exists()).toBe(true)
    expect(el.attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.fx-reveal i').text()).toBe('ふわっと')
    expect(el.classes()).not.toContain('play')
  })

  it('plays while the stage is on screen and stops when it leaves', async () => {
    const wrapper = mount(MotionStage, { props: { id: 'reveal', stage } })
    const el = wrapper.find('.stage').element

    expect(observers).toHaveLength(1)
    expect(observers[0].observe).toHaveBeenCalledWith(el)

    observers[0].cb([{ target: el, isIntersecting: true } as IntersectionObserverEntry], observers[0] as unknown as IntersectionObserver)
    expect(el.classList.contains('play')).toBe(true)

    observers[0].cb([{ target: el, isIntersecting: false } as IntersectionObserverEntry], observers[0] as unknown as IntersectionObserver)
    expect(el.classList.contains('play')).toBe(false)
  })

  it('restarts the animation from the replay button', async () => {
    const wrapper = mount(MotionStage, { props: { id: 'reveal', stage } })
    const el = wrapper.find('.stage').element
    const replay = wrapper.find('button.mg-replay')

    expect(replay.text()).toContain('もういちど')
    expect(replay.attributes('aria-label')).toContain('もういちど')

    await replay.trigger('click')
    expect(el.classList.contains('play')).toBe(true)
  })

  it('does not autoplay when the visitor prefers reduced motion', async () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })))

    const wrapper = mount(MotionStage, { props: { id: 'reveal', stage } })
    await nextTick() // reduce の判定は mounted で行い、クラスは次の描画で付く

    expect(observers).toHaveLength(0)
    expect(wrapper.find('.mg-stage').classes()).toContain('is-reduced')
    expect(wrapper.find('button.mg-replay').exists()).toBe(true)
  })

  it('marks cool-toned demos so the frame can switch to the dark palette', () => {
    const wrapper = mount(MotionStage, { props: { id: 'neon', stage, tone: 'cool' } })

    expect(wrapper.find('.mg-stage').attributes('data-tone')).toBe('cool')
  })
})
