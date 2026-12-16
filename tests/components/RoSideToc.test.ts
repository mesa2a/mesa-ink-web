import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import RoSideToc from '~/components/ro/RoSideToc.vue'

const activeHeading = ref('')
vi.mock('~/composables/useRoEnhancedToc', () => ({
  useRoEnhancedToc: () => ({ activeHeading, scrollProgress: 0, initialize: vi.fn() }),
}))

enableAutoUnmount(afterEach)
afterEach(() => {
  activeHeading.value = ''
  vi.useRealTimers()
})

describe('RO記事のもくじの追従', () => {
  it.each([
    { position: '下に隠れた', top: 360, expected: 336 },
    { position: '上に隠れた', top: 80, expected: 56 },
    { position: '表示中の', top: 180, expected: null },
  ])('$position子見出しをもくじの表示枠に合わせる', async ({ top, expected }) => {
    vi.useFakeTimers()
    const wrapper = mount(RoSideToc, {
      props: {
        tocLinks: [{
          id: 'parent', level: 2, text: '残る謎',
          children: [{ id: 'child', level: 3, text: 'データの違い' }],
        }],
      },
    })
    const container = wrapper.get<HTMLElement>('.sidetoc-content').element
    const child = wrapper.get<HTMLElement>('a[href="#child"]').element
    const scrollTo = vi.fn()
    Object.assign(container, { scrollTo, scrollTop: 160 })
    Object.defineProperty(container, 'clientHeight', { value: 200 })
    container.getBoundingClientRect = () => new DOMRect(0, 100, 240, 200)
    // 子リスト内の offsetTop は小さくても、表示枠内の位置は親見出しに依存する。
    Object.defineProperty(child.parentElement!, 'offsetTop', { value: 32 })
    child.getBoundingClientRect = () => new DOMRect(0, top, 200, 32)

    activeHeading.value = 'child'
    await nextTick()
    await nextTick()
    vi.advanceTimersToNextFrame()

    expect(child.getAttribute('aria-current')).toBe('location')
    if (expected === null) expect(scrollTo).not.toHaveBeenCalled()
    else expect(scrollTo).toHaveBeenCalledWith({ top: expected, behavior: 'auto' })
  })
})
