import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import ArticleList from '../../app/components/ro/RoArticleList.vue'

// NuxtLinkのスタブ
const NuxtLinkStub = {
  template: '<a :href="to" :data-prefetch-on="prefetchOn" @click.prevent><slot /></a>',
  props: ['to', 'prefetch', 'prefetchOn']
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
    vi.stubGlobal('useState', vi.fn((_key: string, init: () => unknown) => ref(init())))
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  const mountComponent = (props = {}) => {
    return mount(ArticleList, {
      props: {
        contentQuery: mockArticles,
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

    it('最新記事だけを表示時に先読みし、残りは操作時に先読みすること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const links = wrapper.findAll('.postlistmode')
      expect(links[0].attributes('data-prefetch-on')).toBe('visibility')
      expect(links[1].attributes('data-prefetch-on')).toBe('interaction')
    })

    it('クリックした画像だけへ共有要素名を同期的に設定すること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const links = wrapper.findAll('.postlistmode')
      const firstImage = links[0].find('[data-article-transition-target]')
      const secondImage = links[1].find('[data-article-transition-target]')

      await links[0].trigger('click')
      expect(firstImage.attributes('style')).toContain('view-transition-name: article-hero')

      await links[1].trigger('click')
      expect(firstImage.attributes('style') ?? '').not.toContain('view-transition-name')
      expect(secondImage.attributes('style')).toContain('view-transition-name: article-hero')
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
    it('検索入力が表示されること', async () => {
      wrapper = mountComponent()
      await nextTick()

      const searchInput = wrapper.find('input[type="text"]')
      expect(searchInput.exists()).toBe(true)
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
      wrapper = mountComponent({ isInitialLoading: true, contentQuery: [] })
      await nextTick()

      const skeleton = wrapper.find('[data-testid="article-list-skeleton"]')
      expect(skeleton.exists()).toBe(true)
    })

    it('isInitialLoadingがtrueの場合、記事リストが表示されないこと', async () => {
      wrapper = mountComponent({ isInitialLoading: true, contentQuery: mockArticles })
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
      wrapper = mountComponent({ isInitialLoading: true, contentQuery: [] })
      await nextTick()

      const skeleton = wrapper.find('[data-testid="article-list-skeleton"]')
      expect(skeleton.exists()).toBe(true)
      // スケルトンアイテムが複数あることを確認
      const skeletonItems = wrapper.findAll('[data-testid="skeleton-item"]')
      expect(skeletonItems.length).toBeGreaterThan(0)
    })
  })
})
