import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

// #imports モック（Breadcrumb.vue 等が明示 import するため）
const mockUseRoute = vi.fn(() => ({
  path: '/article/it-term/html',
  params: { type: 'article', category: 'it-term', slug: 'html' },
  query: {} as Record<string, unknown>,
}))
const mockUseRouter = vi.fn(() => ({
  push: vi.fn(),
  replace: vi.fn(() => Promise.resolve()),
  back: vi.fn(),
  forward: vi.fn(),
}))
const mockUseHead = vi.fn()
const mockUseRuntimeConfig = vi.fn(() => ({
  public: {
    siteName: 'めされよ！',
    isDev: false,
  },
}))

vi.mock('#imports', () => ({
  useRoute: () => mockUseRoute(),
  useRouter: () => mockUseRouter(),
  useHead: (input: unknown) => mockUseHead(input),
  useRuntimeConfig: () => mockUseRuntimeConfig(),
}))

// 検索ページの 300ms デバウンスを即時実行化（cancel メソッド互換維持）
vi.mock('~/utils/debounce', () => ({
  debounce: <T extends (...args: any[]) => any>(fn: T) =>
    Object.assign((...args: Parameters<T>) => fn(...args), { cancel: vi.fn() }),
}))

// サーバーサイトマップ用の @nuxt/content/server モック
const mockServerQueryCollection = vi.fn()
vi.mock('@nuxt/content/server', () => ({
  queryCollection: (...args: unknown[]) => mockServerQueryCollection(...args),
}))

import { serializeJsonLd } from '~/utils/jsonLd'
import Breadcrumb from '~/components/Breadcrumb.vue'
import DefaultLayout from '~/layouts/default.vue'
import AboutPage from '~/pages/about.vue'
import SearchIndexPage from '~/pages/search/index.vue'

const NuxtLinkStub = {
  template: '<a :href="typeof to === \'string\' ? to : \'\'"><slot /></a>',
  props: ['to'],
}

const ArticleListStub = {
  name: 'ArticleList',
  props: ['contentQuery', 'enableFilters'],
  template: `
    <ul data-testid="article-list">
      <li v-for="item in contentQuery" :key="item.path" :data-path="item.path">{{ item.title }}</li>
    </ul>
  `,
}

function collectVueFiles(dir: string): string[] {
  const results: string[] = []
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry)
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectVueFiles(fullPath))
    } else if (entry.endsWith('.vue')) {
      results.push(fullPath)
    }
  }
  return results
}

function extractHeadResult(callArg: unknown): Record<string, any> {
  return typeof callArg === 'function' ? (callArg as () => Record<string, any>)() : (callArg as Record<string, any>)
}

describe('高優先度バグ修正の回帰テスト', () => {
  const g = globalThis as Record<string, any>

  beforeEach(() => {
    vi.clearAllMocks()

    mockUseRoute.mockReturnValue({
      path: '/article/it-term/html',
      params: { type: 'article', category: 'it-term', slug: 'html' },
      query: {},
    })
    mockUseRuntimeConfig.mockReturnValue({
      public: {
        siteName: 'めされよ！',
        isDev: false,
      },
    })

    // グローバル auto-import 側も同じモックへ同期
    g.useRoute = mockUseRoute
    g.useRouter = mockUseRouter
    g.useHead = mockUseHead
    g.useRuntimeConfig = mockUseRuntimeConfig
    g.useProgress = vi.fn(() => ({
      isRead: vi.fn().mockReturnValue(false),
      getCategoryProgress: vi.fn().mockReturnValue({ read: 0, total: 10 }),
      getProgressPercentage: vi.fn().mockReturnValue(0),
      initializeCategoryProgress: vi.fn(),
      isHydrated: { value: true },
      loadProgressFromStorage: vi.fn(),
    }))
  })

  afterEach(() => {
    delete g.queryCollectionSearchSections
    delete g.defineEventHandler
    delete g.setHeader
  })

  describe('1. JSON-LD エスケープ（serializeJsonLd）と logo.webp 正規化', () => {
    it('</script> や HTML 特殊文字・行区切り文字を安全に Unicode エスケープし JSON として復元できる', () => {
      const payload = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: 'HTMLの<script src="app.js"></script>と&記号の解説\u2028\u2029',
      }

      const serialized = serializeJsonLd(payload)

      expect(serialized).not.toContain('</script>')
      expect(serialized).not.toContain('<script')
      expect(serialized).toContain('\\u003c/script\\u003e')
      expect(serialized).toContain('\\u0026')
      expect(serialized).toContain('\\u2028')
      expect(serialized).toContain('\\u2029')
      expect(JSON.parse(serialized)).toEqual(payload)
    })

    it('Breadcrumb.vue が getter 形式の useHead で </script> をエスケープした JSON-LD を出力する', () => {
      mount(Breadcrumb, {
        props: {
          current: 'JavaScriptの<script src="app.js"></script>読込',
        },
        global: {
          stubs: { NuxtLink: NuxtLinkStub },
        },
      })

      expect(mockUseHead).toHaveBeenCalled()
      const headArg = mockUseHead.mock.calls[0]?.[0]
      expect(typeof headArg).toBe('function')

      const headObj = extractHeadResult(headArg)
      const jsonLdHtml: string = headObj.script?.[0]?.innerHTML ?? ''

      expect(jsonLdHtml).not.toContain('</script>')
      expect(jsonLdHtml).toContain('\\u003c/script\\u003e')
      const parsed = JSON.parse(jsonLdHtml)
      expect(parsed['@type']).toBe('BreadcrumbList')
      expect(parsed.itemListElement.at(-1)?.name).toBe('JavaScriptの<script src="app.js"></script>読込')
    })

    it('layouts/default.vue の Organization JSON-LD が実在する /logo.webp を参照する', () => {
      mount(DefaultLayout, {
        global: {
          stubs: {
            TheHeader: true,
            TheFooter: true,
            ScrollTopButton: true,
            MobileFixedMenu: true,
            NuxtLink: NuxtLinkStub,
          },
        },
      })

      expect(mockUseHead).toHaveBeenCalled()
      const headObj = extractHeadResult(mockUseHead.mock.calls[0]?.[0])
      const jsonLdHtml: string = headObj.script?.[0]?.innerHTML ?? ''
      const parsed = JSON.parse(jsonLdHtml)

      expect(parsed['@type']).toBe('Organization')
      expect(parsed.logo).toBe('https://mesa.ink/logo.webp')
      expect(jsonLdHtml).not.toContain('logo.png')
    })

    it('JSON-LD 出力箇所に生 JSON.stringify や存在しない /logo.png が残っていない', () => {
      const targets = [
        'app/components/Breadcrumb.vue',
        'app/layouts/default.vue',
        'app/pages/[type]/[category]/[slug].vue',
      ]

      for (const file of targets) {
        const source = readFileSync(file, 'utf-8')
        expect(source, `${file} should use serializeJsonLd`).toContain('serializeJsonLd(')
        expect(source, `${file} should not use raw JSON.stringify in innerHTML`).not.toMatch(
          /innerHTML:\s*JSON\.stringify\(/
        )
        expect(source, `${file} should not reference missing /logo.png`).not.toContain('/logo.png')
      }
    })
  })

  describe('2. 全文検索（app/pages/search/index.vue）での isArchived 記事除外', () => {
    function setupSearchCollectionMock(options: { isDev: boolean }) {
      mockUseRuntimeConfig.mockReturnValue({
        public: {
          siteName: 'めされよ！',
          isDev: options.isDev,
        },
      })
      mockUseRoute.mockReturnValue({
        path: '/search',
        params: {},
        query: { q: 'シークレット用語' },
      })

      // 本文セクション検索では公開記事とアーカイブ記事の両方がヒットする状況を再現
      g.queryCollectionSearchSections = vi.fn().mockResolvedValue([
        {
          id: '/article/it-term/public-entry#heading-1',
          title: '公開セクション',
          content: '本文にシークレット用語を含む公開中の記事です。',
        },
        {
          id: '/article/it-term/archived-draft#heading-1',
          title: '下書きセクション',
          content: '本文にシークレット用語を含む非公開アーカイブ記事です。',
        },
      ])

      const recordedSectionWhereCalls: Array<[string, string, unknown]> = []
      const allArticles = [
        {
          path: '/article/it-term/public-entry',
          title: '公開記事タイトル',
          description: '公開中',
          created_at: '2026-11-01',
          blog_tags: ['IT'],
          isArchived: false,
        },
        {
          path: '/article/it-term/archived-draft',
          title: '非公開アーカイブ下書き',
          description: '未公開',
          created_at: '2026-11-02',
          blog_tags: ['IT'],
          isArchived: true,
        },
      ]

      let callIndex = 0
      g.queryCollection = vi.fn(() => {
        callIndex += 1
        const isMetaQuery = callIndex === 1
        const whereFilters: Array<[string, string, unknown]> = []

        const builder: Record<string, any> = {
          select: vi.fn().mockReturnThis(),
          order: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          andWhere: vi.fn().mockReturnThis(),
          where: vi.fn((field: string, op: string, value: unknown) => {
            whereFilters.push([field, op, value])
            if (!isMetaQuery) {
              recordedSectionWhereCalls.push([field, op, value])
            }
            return builder
          }),
          all: vi.fn(async () => {
            // メタデータ検索側は0件にして、本文セクション一致（sectionHitArticles）経由のみを検証
            if (isMetaQuery) return []
            const excludeArchived = whereFilters.some(
              ([field, op, val]) => field === 'isArchived' && op === '=' && val === false
            )
            return excludeArchived ? allArticles.filter((a) => !a.isArchived) : allArticles
          }),
        }
        return builder
      })

      return { recordedSectionWhereCalls }
    }

    it('本番モード（isDev: false）では本文セクション一致クエリにも isArchived = false を適用し非公開記事を除外する', async () => {
      const { recordedSectionWhereCalls } = setupSearchCollectionMock({ isDev: false })

      const wrapper = mount(SearchIndexPage, {
        global: {
          stubs: {
            Breadcrumb: true,
            AboutSectionHeading: true,
            ArticleList: ArticleListStub,
          },
        },
      })
      await flushPromises()

      expect(recordedSectionWhereCalls).toContainEqual(['isArchived', '=', false])

      const renderedItems = wrapper.findAll('[data-testid="article-list"] li')
      expect(renderedItems).toHaveLength(1)
      expect(renderedItems[0]?.attributes('data-path')).toBe('/article/it-term/public-entry')
      expect(wrapper.text()).not.toContain('非公開アーカイブ下書き')
    })

    it('開発モード（isDev: true）では執筆確認のためアーカイブ記事も本文検索結果に含める', async () => {
      const { recordedSectionWhereCalls } = setupSearchCollectionMock({ isDev: true })

      const wrapper = mount(SearchIndexPage, {
        global: {
          stubs: {
            Breadcrumb: true,
            AboutSectionHeading: true,
            ArticleList: ArticleListStub,
          },
        },
      })
      await flushPromises()

      expect(recordedSectionWhereCalls).not.toContainEqual(['isArchived', '=', false])
      expect(wrapper.findAll('[data-testid="article-list"] li')).toHaveLength(2)
    })
  })

  describe('3. sitemap.xml / sitemap-images.xml（minimark AST 画像抽出・isArchived 除外）', () => {
    function createServerQueryMock(docsByCollection: Record<string, any[]>) {
      const whereCallsByCollection: Record<string, Array<[string, string, unknown]>> = {}

      mockServerQueryCollection.mockImplementation((_event: unknown, collection: string) => {
        whereCallsByCollection[collection] = []
        const chain: Record<string, any> = {
          select: vi.fn(() => chain),
          where: vi.fn((field: string, op: string, val: unknown) => {
            whereCallsByCollection[collection]!.push([field, op, val])
            return chain
          }),
          all: vi.fn(async () => docsByCollection[collection] ?? []),
        }
        return chain
      })

      return whereCallsByCollection
    }

    beforeEach(() => {
      g.defineEventHandler = (handler: any) => handler
      g.setHeader = vi.fn()
    })

    it('sitemap-images.xml が minimark AST・MDCオブジェクトから本文画像を抽出し、重複と data: URL を除外する', async () => {
      const whereCalls = createServerQueryMock({
        article: [
          {
            path: '/article/it-term/cookie',
            title: 'Cookieとは',
            description: 'Cookieの仕組み',
            eyecatch: '/article/it-term/eyecatch/cookie.png',
            chara: '/article/it-term/chara/cookie.png',
            body: {
              type: 'minimark',
              value: [
                ['p', {}, '導入テキスト'],
                [
                  'figure',
                  {},
                  ['img', { src: '/article/it-term/diagram-cookie.webp', alt: 'Cookie送受信の図解' }],
                ],
                // eyecatch と同じ画像が本文内にもある場合（重複排除されるべき）
                ['p', {}, ['img', { src: '/article/it-term/eyecatch/cookie.png', alt: '重複画像' }]],
                // data URI はサイトマップ対象外
                ['p', {}, ['img', { src: 'data:image/png;base64,iVBORw0KGgo=', alt: 'インライン画像' }]],
                // NuxtImg タグ（外部絶対URL）
                ['div', {}, ['nuxt-img', { src: 'https://image.mesa.ink/it/extra.png', alt: '補足図' }]],
              ],
            },
          },
        ],
        roBlog: [
          {
            path: '/ro/blog/2026-06-08',
            title: 'ROエンチャント記事',
            description: '攻略記事',
            eyecatch: '',
            chara: '',
            body: {
              type: 'root',
              children: [
                {
                  tag: 'img',
                  props: { src: 'https://image.mesa.ink/ro/eyecatch/welcome.png', alt: 'RO画面' },
                  children: [],
                },
              ],
            },
          },
        ],
      })

      vi.resetModules()
      const mod = await import('~~/server/routes/sitemap-images.xml')
      const xmlBuffer = await mod.default({} as any)
      const xml = Buffer.isBuffer(xmlBuffer) ? xmlBuffer.toString('utf-8') : String(xmlBuffer)

      // 両コレクションとも isArchived = false で絞り込まれていること
      expect(whereCalls.article).toContainEqual(['isArchived', '=', false])
      expect(whereCalls.roBlog).toContainEqual(['isArchived', '=', false])

      // minimark AST と HAST children 双方の本文画像が抽出されていること
      expect(xml).toContain('<image:loc>https://mesa.ink/article/it-term/diagram-cookie.webp</image:loc>')
      expect(xml).toContain('<image:loc>https://image.mesa.ink/it/extra.png</image:loc>')
      expect(xml).toContain('<image:loc>https://image.mesa.ink/ro/eyecatch/welcome.png</image:loc>')

      // data: URI が除外され、eyecatch の重複が1回のみ出力されていること
      expect(xml).not.toContain('data:image/png')
      const eyecatchMatches = xml.match(/https:\/\/mesa\.ink\/article\/it-term\/eyecatch\/cookie\.png/g) ?? []
      expect(eyecatchMatches).toHaveLength(1)

      // robots.txt に sitemap-images.xml が登録されていること
      const robots = readFileSync('public/robots.txt', 'utf-8')
      expect(robots).toContain('Sitemap: https://mesa.ink/sitemap-images.xml')
    })

    it('sitemap.xml が article の isArchived を除外し、/about・/privacy・連載一覧と適切な記事 priority を出力する', async () => {
      const whereCalls = createServerQueryMock({
        article: [
          {
            path: '/article/it-term/api',
            created_at: '2026-10-01',
            updated_at: '2026-11-01',
          },
        ],
        roBlog: [],
      })

      vi.resetModules()
      const mod = await import('~~/server/routes/sitemap.xml')
      const xmlBuffer = await mod.default({} as any)
      const xml = Buffer.isBuffer(xmlBuffer) ? xmlBuffer.toString('utf-8') : String(xmlBuffer)

      expect(whereCalls.article).toContainEqual(['isArchived', '=', false])
      expect(xml).toContain('<loc>https://mesa.ink/about</loc>')
      expect(xml).toContain('<loc>https://mesa.ink/privacy</loc>')
      expect(xml).toContain('<loc>https://mesa.ink/article</loc>')
      expect(xml).toContain('<loc>https://mesa.ink/article/it-term/</loc>')
      expect(xml).toContain('<loc>https://mesa.ink/article/name-origin/</loc>')
      expect(xml).toContain('<loc>https://mesa.ink/article/security-incident/</loc>')
      expect(xml).toMatch(/<loc>https:\/\/mesa\.ink\/article\/it-term\/api<\/loc>[\s\S]*?<priority>0\.8<\/priority>/)
    })
  })

  describe('4. <main> ランドマーク要素の非ネスト検証', () => {
    it('DefaultLayout 内に AboutPage を描画した際、DOM 上の <main> 要素が #main-content の1つだけになる', () => {
      const ComposedPage = {
        components: { DefaultLayout, AboutPage },
        template: '<DefaultLayout><AboutPage /></DefaultLayout>',
      }

      const wrapper = mount(ComposedPage, {
        global: {
          stubs: {
            TheHeader: true,
            TheFooter: true,
            ScrollTopButton: true,
            MobileFixedMenu: true,
            NuxtLink: NuxtLinkStub,
          },
        },
      })

      const mains = wrapper.findAll('main')
      expect(mains).toHaveLength(1)
      expect(mains[0]?.attributes('id')).toBe('main-content')
      expect(wrapper.find('main main').exists()).toBe(false)
    })

    it('app/pages/ 配下のすべてのページコンポーネントが <main> タグを直書きしていない', () => {
      const pageFiles = collectVueFiles('app/pages')
      expect(pageFiles.length).toBeGreaterThan(0)

      for (const file of pageFiles) {
        const content = readFileSync(file, 'utf-8')
        const templateMatch = content.match(/<template>([\s\S]*)<\/template>/)
        const template = templateMatch?.[1] ?? ''
        expect(template, `${file} must not nest <main> inside layout <main>`).not.toMatch(/<main[\s>]/)
      }
    })

    it('[slug].vue の非 scoped CSS に生の main 要素セレクタが残っていない', () => {
      const slugSource = readFileSync('app/pages/[type]/[category]/[slug].vue', 'utf-8')
      const styleMatch = slugSource.match(/<style[^>]*>([\s\S]*)<\/style>/)
      const styleBlock = styleMatch?.[1] ?? ''

      expect(slugSource).toContain('class="article-main"')
      expect(styleBlock).toContain('.article-main {')
      expect(styleBlock).not.toMatch(/(?:^|\n)\s*main\s*\{/)
    })
  })
})
