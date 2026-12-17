import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import RoMobileFixedMenu from '../../app/components/ro/RoMobileFixedMenu.vue'
import RoArticleList from '../../app/components/ro/RoArticleList.vue'
import GameHeader from '../../app/components/GameHeader.vue'

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8')

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to', 'prefetch', 'prefetchOn'],
}

const sampleArticles = [
  {
    path: '/ro/blog/2026-07-01',
    title: 'カーディナルの装備とドロップ率メモ',
    blog_tags: ['幻影の迷宮', '攻略メモ', 'ボス攻略', 'カーディナル'],
    eyecatch: '/images/test.png',
    created_at: '2026-07-01',
  },
  {
    path: '/ro/blog/2026-07-02',
    title: '初心者向けビルド紹介',
    blog_tags: ['ビルド紹介', '装備', '初心者向け', '考察'],
    eyecatch: '/images/test2.png',
    created_at: '2026-07-02',
  },
]

describe('ROトップ・ナビ・モバイルUIのデザイン改善契約', () => {
  describe('RoMobileFixedMenu（P0: 上へボタン復活・視認性改善）', () => {
    it('5枠すべてのラベルをレンダリングし、上へボタンがbutton要素で存在する', () => {
      const wrapper = mount(RoMobileFixedMenu, {
        props: { gameMode: true, latestArticlePath: '/ro/blog/2026-07-01' },
        global: { stubs: { NuxtLink: NuxtLinkStub } },
      })

      expect(wrapper.findAll('li.slice')).toHaveLength(5)
      const topBtn = wrapper.find('li.slice-top button[type="button"]')
      expect(topBtn.exists()).toBe(true)
      expect(topBtn.text()).toContain('上へ')
      expect(wrapper.find('li.slice-tools').text()).toContain('IT')
    })

    it('sliceのbuttonをflex-start揃えにして上へボタンのクリップ消失を防ぎ、温かいインク色と高不透明度を使う', () => {
      const sfc = read('app/components/ro/RoMobileFixedMenu.vue')

      expect(sfc).toMatch(/\.slice a,\s*\.slice button\s*\{[\s\S]*?display:\s*flex;[\s\S]*?justify-content:\s*flex-start;/)
      expect(sfc).not.toMatch(/\.ctrl a,\s*\.ctrl button\s*\{[^}]*opacity:\s*0\.8;/)
      expect(sfc).not.toMatch(/span\s*\{[^}]*color:\s*black;/)
      expect(sfc).toContain('color: #6b2629;')
    })
  })

  describe('RoArticleList（P1/P2: モバイル1行タグ帯・検索欄・自然な改行）', () => {
    it('上部タグフィルターはデフォルト1行横スクロールで、全タグ展開トグルが切り替わる', async () => {
      const wrapper = mount(RoArticleList, {
        props: {
          contentQuery: sampleArticles,
          enableFilters: true,
          showDraftNotice: false,
          tagFilterPosition: 'top',
        },
        global: { stubs: { NuxtLink: NuxtLinkStub } },
      })
      await nextTick()

      const expandBtn = wrapper.find('[data-testid="tag-filter-expand"]')
      const rail = wrapper.find('[data-testid="tag-filter-rail"]')

      expect(expandBtn.exists()).toBe(true)
      expect(expandBtn.attributes('aria-expanded')).toBe('false')
      expect(rail.classes()).not.toContain('is-expanded')

      await expandBtn.trigger('click')
      await nextTick()

      expect(expandBtn.attributes('aria-expanded')).toBe('true')
      expect(rail.classes()).toContain('is-expanded')
    })

    it('検索入力欄は検索アイコンとクリアボタンを備え、type="text"契約を保つ', async () => {
      const wrapper = mount(RoArticleList, {
        props: {
          contentQuery: sampleArticles,
          enableFilters: true,
          showDraftNotice: false,
          tagFilterPosition: 'top',
        },
        global: { stubs: { NuxtLink: NuxtLinkStub } },
      })
      await nextTick()

      const input = wrapper.find('input[type="text"]')
      expect(input.exists()).toBe(true)
      expect(wrapper.find('.article-search-field').exists()).toBe(true)
      expect(wrapper.find('[data-testid="search-clear"]').exists()).toBe(false)

      await input.setValue('カーディナル')
      await nextTick()

      const clearBtn = wrapper.find('[data-testid="search-clear"]')
      expect(clearBtn.exists()).toBe(true)
      await clearBtn.trigger('click')
      await nextTick()

      expect((input.element as HTMLInputElement).value).toBe('')
    })

    it('モバイルタグ帯の横スクロールと記事タイトルのauto-phrase改行がスタイル定義されている', () => {
      const listSfc = read('app/components/ro/RoArticleList.vue')
      const polishCss = read('app/assets/css/game-polish.css')

      expect(listSfc).toMatch(/@media \(max-width: 768px\)[\s\S]*?\.tag-filter-rail\s*\{[\s\S]*?flex-wrap:\s*nowrap;[\s\S]*?overflow-x:\s*auto;/)
      expect(listSfc + polishCss).toContain('word-break: auto-phrase')
    })

    it('検索アイコンとクリアボタンはinputのスタッキングコンテキストより前面（z-index）に配置される', () => {
      const listSfc = read('app/components/ro/RoArticleList.vue')

      expect(listSfc).toMatch(/\.article-search-icon\s*\{[^}]*z-index:\s*2;/)
      expect(listSfc).toMatch(/\.article-search-clear\s*\{[^}]*z-index:\s*2;/)
    })
  })

  describe('ROトップ（P1: ツール非公開時のヒーロー導線と記事一覧のつながり）', () => {
    it('ツール非公開時にプライマリCTA・副導線・記事件数・二重線解消クラスを持つ', () => {
      const roHome = read('app/pages/ro/index.vue')

      expect(roHome).toContain('is-articles-only')
      expect(roHome).toContain('desk-shortcut-primary')
      expect(roHome).toContain('desk-shortcut-secondary')
      expect(roHome).toContain('to="/ro/about"')
      expect(roHome).toContain('is-direct-after-hero')
      expect(roHome).toContain('home-articles-count')
      expect(roHome).toMatch(/\.home-articles-heading\.is-direct-after-hero[\s\S]*?border-top:\s*none;/)
    })
  })

  describe('GameHeader（P2: 2項目ヘッダーの階層整理）', () => {
    it('RO内ナビとITブログ横断リンクを視覚的に区別しつつ契約を守る', () => {
      const wrapper = mount(GameHeader, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub,
            'nuxt-link': NuxtLinkStub,
          },
        },
      })

      expect(wrapper.find('.header-nav-link--cross').exists()).toBe(true)
      expect(wrapper.find('.header-nav-link--cross').attributes('href')).toBe('/tech')
      expect(wrapper.find('.header-nav-divider').exists()).toBe(true)

      const headerSfc = read('app/components/GameHeader.vue')
      expect(headerSfc).toContain('.head .header-nav .header-nav-link')
      expect(headerSfc).not.toContain('backdrop-filter')
    })
  })

  describe('GameFooter（P2: モバイルフッターの余白と折返し最適化）', () => {
    it('狭い画面でナビのドット区切りを非表示にし、重複ボトム余白を抑える', () => {
      const footerSfc = read('app/components/GameFooter.vue')

      expect(footerSfc).toMatch(/\.footer-nav\s*\{[\s\S]*?display:\s*flex;[\s\S]*?flex-wrap:\s*wrap;/)
      expect(footerSfc).toMatch(/@media \(max-width: 520px\)[\s\S]*?\.footer-nav-sep\s*\{[\s\S]*?display:\s*none;/)
      expect(footerSfc).toMatch(/@media \(max-width: 425px\)[\s\S]*?padding-bottom:/)
    })
  })
})
