import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import SmartReadingButton from '../app/components/SmartReadingButton.vue'

// モックデータ
const mockArticles = [
  { path: '/article/test/article1', title: 'Article 1', article_number: 1 },
  { path: '/article/test/article2', title: 'Article 2', article_number: 2 },
  { path: '/article/test/article3', title: 'Article 3', article_number: 3 },
]

// composableのモック
vi.mock('~/composables/useCategoryProgress', () => ({
  useCategoryProgress: () => ({
    getCategoryProgress: vi.fn((category) => ({
      lastReadPath: null,
      lastReadPosition: 0,
      lastReadDate: null,
      readArticles: [],
      totalArticles: 0,
      currentCategory: category
    })),
    getNextArticle: vi.fn(() => mockArticles[0]),
    getLearningStatus: vi.fn(() => 'new'),
    getProgressPercentage: vi.fn(() => 0),
    setTotalArticles: vi.fn(),
    loadProgress: vi.fn()
  })
}))

// Nuxt importsのモック
vi.mock('#imports', () => ({
  ref,
  computed: (fn: any) => ({ value: fn() }),
  onMounted: (fn: any) => fn(),
  onUnmounted: vi.fn()
}))

const mountButton = (props: Record<string, unknown> = {}) =>
  mount(SmartReadingButton, {
    props: {
      articles: mockArticles,
      category: 'test',
      ...props
    },
    global: {
      stubs: {
        NuxtLink: {
          template: '<a :href="to"><slot /></a>',
          props: ['to']
        },
        Transition: false
      }
    }
  })

describe('SmartReadingButton', () => {
  let wrapper: any

  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = mountButton()
  })

  it('コンポーネントが正しくマウントされる', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('新規状態で「最初から読む」と表示される', () => {
    expect(wrapper.find('.compact-btn-text').text()).toBe('最初から読む')
    // 2026-11-12: 絵文字をやめてアイコンにした
    expect(wrapper.find('.compact-btn-icon svg').exists()).toBe(true)
  })

  it('正しいリンク先が設定される', () => {
    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('/article/test/article1')
  })

  it('ツールチップが表示・非表示される', async () => {
    expect(wrapper.find('.tooltip').exists()).toBe(false)

    await wrapper.find('.compact-main-btn').trigger('mouseenter')
    await nextTick()

    // lastReadTitleがnullのためツールチップは表示されない
    expect(wrapper.find('.tooltip').exists()).toBe(false)
  })

  it('読書モードセレクターが表示される', () => {
    wrapper = mountButton({ showModeSelector: true })

    expect(wrapper.find('.compact-modes').exists()).toBe(true)
    expect(wrapper.findAll('.compact-mode-btn')).toHaveLength(3)
  })

  it('モード変更イベントが発行される', async () => {
    wrapper = mountButton({ showModeSelector: true })

    await wrapper.findAll('.compact-mode-btn')[1].trigger('click')
    expect(wrapper.emitted('mode-change')).toBeTruthy()
    expect(wrapper.emitted('mode-change')[0]).toEqual(['random'])
  })
})
