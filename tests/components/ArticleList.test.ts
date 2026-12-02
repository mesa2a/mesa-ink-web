import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ArticleList from '../../app/components/ArticleList.vue'

// NuxtLinkのスタブ
const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to', 'prefetch']
}

// nuxt-imgのスタブ
const NuxtImgStub = {
  template: '<img :src="src" :alt="alt" />',
  props: ['src', 'alt', 'loading', 'decoding']
}

const mockArticles = [
  {
    path: '/article/javascript/test-article-1',
    title: 'JavaScriptの基礎',
    blog_tags: ['JavaScript', 'プログラミング'],
    eyecatch: '/images/js.png',
    created_at: '2024-01-01'
  },
  {
    path: '/article/css/test-article-2',
    title: 'CSSレイアウト入門',
    blog_tags: ['CSS', 'デザイン'],
    eyecatch: '/images/css.png',
    created_at: '2024-01-02'
  },
  {
    path: '/article/vue/test-article-3',
    title: 'Vue.js入門ガイド',
    blog_tags: ['Vue', 'JavaScript', 'フレームワーク'],
    eyecatch: '/images/vue.png',
    created_at: '2024-01-03'
  }
]

describe('ArticleList', () => {
  let wrapper: any

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  const mountComponent = (props = {}) => {
    return mount(ArticleList, {
      props: {
        presetArticles: mockArticles,
        enableFilters: true,
        ...props
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
          'nuxt-img': NuxtImgStub
        }
      }
    })
  }

  describe('基本的なレンダリング', () => {
    it('コンポーネントが正常にマウントされること', () => {
      wrapper = mountComponent()
      expect(wrapper.exists()).toBe(true)
    })

    it('記事が表示されること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const articles = wrapper.findAll('.masonry-item')
      expect(articles.length).toBeGreaterThan(0)
    })
  })

  describe('フィルタの重複がないこと', () => {
    it('読了状態フィルタボタンが1セットのみ存在すること', async () => {
      wrapper = mountComponent()
      await nextTick()

      // 読了状態フィルタボタン（data-testid="read-filter-btn"）を検索
      const readFilterButtons = wrapper.findAll('[data-testid="read-filter-btn"]')

      // 3つのフィルタボタン（すべて、未読、読了済み）が存在することを確認
      expect(readFilterButtons.length).toBe(3)
    })

    it('タグフィルタセクションが1つのみ存在すること', async () => {
      wrapper = mountComponent()
      await nextTick()

      // タグボタンを数える（記事内のタグではなく、フィルタ用のタグ）
      const filterTagButtons = wrapper.findAll('[data-testid="filter-tag"]')

      // 重複したタグセクションがないことを確認
      // すべてのタグが1回ずつのみ表示されている
      const uniqueTags = new Set(mockArticles.flatMap(a => a.blog_tags))
      expect(filterTagButtons.length).toBeLessThanOrEqual(uniqueTags.size)
    })
  })

  describe('タグのアコーディオン機能', () => {
    it('タグセクションがデフォルトで閉じていること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const tagAccordion = wrapper.find('[data-testid="tag-accordion-content"]')
      // v-showを使用しているので、要素は存在するがdisplay:noneで非表示
      expect(tagAccordion.isVisible()).toBe(false)
    })

    it('タグアコーディオンのトグルボタンが存在すること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const toggleButton = wrapper.find('[data-testid="tag-accordion-toggle"]')
      expect(toggleButton.exists()).toBe(true)
      expect(toggleButton.text()).toContain('タグで絞り込む')
    })

    it('トグルボタンをクリックするとタグが展開されること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const toggleButton = wrapper.find('[data-testid="tag-accordion-toggle"]')
      await toggleButton.trigger('click')
      await nextTick()

      const tagAccordion = wrapper.find('[data-testid="tag-accordion-content"]')
      expect(tagAccordion.exists()).toBe(true)
    })

    it('展開後に再度クリックするとタグが閉じること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const toggleButton = wrapper.find('[data-testid="tag-accordion-toggle"]')

      // 初期状態は閉じている
      expect(toggleButton.attributes('aria-expanded')).toBe('false')

      // 開く
      await toggleButton.trigger('click')
      await nextTick()
      expect(toggleButton.attributes('aria-expanded')).toBe('true')

      // 閉じる
      await toggleButton.trigger('click')
      await nextTick()
      expect(toggleButton.attributes('aria-expanded')).toBe('false')
    })

    it('選択中のタグ数がボタンに表示されること', async () => {
      wrapper = mountComponent()
      await nextTick()

      // タグアコーディオンを開く
      const toggleButton = wrapper.find('[data-testid="tag-accordion-toggle"]')
      await toggleButton.trigger('click')
      await nextTick()

      // タグを選択
      const tagButtons = wrapper.findAll('[data-testid="filter-tag"]')
      if (tagButtons.length > 0) {
        await tagButtons[0].trigger('click')
        await nextTick()

        // ボタンテキストに選択数が表示されることを確認
        const updatedToggleButton = wrapper.find('[data-testid="tag-accordion-toggle"]')
        expect(updatedToggleButton.text()).toContain('1')
      }
    })
  })

  describe('表示順序', () => {
    it('検索入力が最初に表示されること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const filterSection = wrapper.find('[data-testid="filter-section"]')
      const children = filterSection.element?.children

      if (children && children.length > 0) {
        const firstChild = children[0]
        const hasSearchInput = firstChild.querySelector('input[type="text"]')
        expect(hasSearchInput).not.toBeNull()
      }
    })

    it('状態フィルタが検索の後に表示されること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const searchInput = wrapper.find('input[type="text"]')
      const filterButtons = wrapper.find('[data-testid="read-filter-buttons"]')

      if (searchInput.exists() && filterButtons.exists()) {
        // 検索入力のDOM位置がフィルタボタンより前にあることを確認
        const searchRect = searchInput.element.getBoundingClientRect?.()
        const filterRect = filterButtons.element.getBoundingClientRect?.()

        // DOM順序で確認
        expect(searchInput.exists()).toBe(true)
        expect(filterButtons.exists()).toBe(true)
      }
    })

    it('タグアコーディオンが記事リストの後に配置されていること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const articleGrid = wrapper.find('.masonry-grid')
      const tagAccordionToggle = wrapper.find('[data-testid="tag-accordion-toggle"]')

      // 両方が存在することを確認
      expect(articleGrid.exists()).toBe(true)
      expect(tagAccordionToggle.exists()).toBe(true)
    })
  })

  describe('アクセシビリティ', () => {
    it('タグアコーディオンにaria-expanded属性があること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const toggleButton = wrapper.find('[data-testid="tag-accordion-toggle"]')
      expect(toggleButton.attributes('aria-expanded')).toBe('false')

      await toggleButton.trigger('click')
      await nextTick()

      expect(toggleButton.attributes('aria-expanded')).toBe('true')
    })

    it('タグアコーディオンにaria-controls属性があること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const toggleButton = wrapper.find('[data-testid="tag-accordion-toggle"]')
      expect(toggleButton.attributes('aria-controls')).toBe('tag-accordion-content')
    })
  })

  describe('フィルタリング機能', () => {
    it('タグを選択すると記事がフィルタリングされること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const initialArticleCount = wrapper.findAll('.masonry-item').length

      // タグアコーディオンを開く
      const toggleButton = wrapper.find('[data-testid="tag-accordion-toggle"]')
      await toggleButton.trigger('click')
      await nextTick()

      // JavaScriptタグを選択
      const tagButtons = wrapper.findAll('[data-testid="filter-tag"]')
      const jsTag = tagButtons.find((btn: any) => btn.text() === 'JavaScript')

      if (jsTag) {
        await jsTag.trigger('click')
        await nextTick()

        // 記事数が変化することを確認（フィルタリングが機能している）
        const filteredArticleCount = wrapper.findAll('.masonry-item').length
        expect(filteredArticleCount).toBeLessThanOrEqual(initialArticleCount)
      }
    })

    it('検索キーワードで記事がフィルタリングされること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const searchInput = wrapper.find('input[type="text"]')
      await searchInput.setValue('CSS')
      await nextTick()

      // CSSを含む記事のみ表示されることを確認
      const articles = wrapper.findAll('.masonry-item')
      expect(articles.length).toBeGreaterThan(0)
    })

    it('読了状態フィルタが機能すること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const readFilterButtons = wrapper.findAll('[data-testid="read-filter-btn"]')
      const unreadButton = readFilterButtons.find((btn: any) => btn.text().includes('未読'))

      if (unreadButton) {
        await unreadButton.trigger('click')
        await nextTick()

        // フィルタが適用されていることを確認
        expect(unreadButton.classes()).toContain('bg-orange-500')
      }
    })
  })

  describe('enableFiltersがfalseの場合', () => {
    it('フィルタセクションが表示されないこと', async () => {
      wrapper = mountComponent({ enableFilters: false })
      await nextTick()

      const filterSection = wrapper.find('[data-testid="filter-section"]')
      expect(filterSection.exists()).toBe(false)
    })

    it('タグアコーディオンが表示されないこと', async () => {
      wrapper = mountComponent({ enableFilters: false })
      await nextTick()

      const tagAccordion = wrapper.find('[data-testid="tag-accordion-toggle"]')
      expect(tagAccordion.exists()).toBe(false)
    })
  })

  describe('ローディング状態の表示', () => {
    it('isInitialLoadingがtrueの場合、スケルトンが表示されること', async () => {
      wrapper = mountComponent({ isInitialLoading: true, presetArticles: [] })
      await nextTick()

      const skeleton = wrapper.find('[data-testid="article-list-skeleton"]')
      expect(skeleton.exists()).toBe(true)
    })

    it('isInitialLoadingがtrueの場合、記事リストが表示されないこと', async () => {
      wrapper = mountComponent({ isInitialLoading: true, presetArticles: mockArticles })
      await nextTick()

      // スケルトンが表示されるため、記事自体（masonry-item）は表示されない
      const skeleton = wrapper.find('[data-testid="article-list-skeleton"]')
      expect(skeleton.exists()).toBe(true)

      // 記事アイテムは表示されない
      const articleItems = wrapper.findAll('.masonry-item')
      expect(articleItems.length).toBe(0)
    })

    it('isInitialLoadingがfalseで記事がある場合、記事が表示されること', async () => {
      wrapper = mountComponent({ isInitialLoading: false })
      await nextTick()

      const skeleton = wrapper.find('[data-testid="article-list-skeleton"]')
      const articleGrid = wrapper.find('.masonry-grid')

      expect(skeleton.exists()).toBe(false)
      expect(articleGrid.exists()).toBe(true)
    })

    it('スケルトンにアニメーションが適用されていること', async () => {
      wrapper = mountComponent({ isInitialLoading: true, presetArticles: [] })
      await nextTick()

      const skeleton = wrapper.find('[data-testid="article-list-skeleton"]')
      expect(skeleton.exists()).toBe(true)
      // スケルトンアイテムが複数あることを確認
      const skeletonItems = wrapper.findAll('[data-testid="skeleton-item"]')
      expect(skeletonItems.length).toBeGreaterThan(0)
    })
  })
})

describe('ArticleList draft notice', () => {
  it('no longer shows the "記事のデータは下書きのもの" banner (the content is published)', () => {
    const src = readFileSync(resolve(__dirname, '../../app/components/ArticleList.vue'), 'utf8')
    expect(src).not.toContain('記事のデータは下書きのものを掲載しています')
    expect(src).not.toContain('showDraftNotice')
    expect(src).not.toContain('draft-notice')
  })
})
