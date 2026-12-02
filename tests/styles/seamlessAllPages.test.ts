import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync, existsSync } from 'node:fs'
import SeriesShelf from '../../app/components/SeriesShelf.vue'
import SeriesCover from '../../app/components/SeriesCover.vue'
import HomeLatestList from '../../app/components/HomeLatestList.vue'
import { useSeriesTransition } from '../../app/composables/useSeriesTransition'
import { useArticleViewTransition } from '../../app/composables/useArticleViewTransition'

const read = (path: string) => readFileSync(path, 'utf8')
const NuxtLinkStub = { template: '<a :href="to"><slot /></a>', props: ['to'] }
const global = { stubs: { NuxtLink: NuxtLinkStub } }

// 2026-11-12: すべてのページを、やさしい遷移でつなぐ。
// ページ全体は短いフェード、固定ヘッダーは動かさず、連載と記事は同じ要素が形を変えてつながる。
describe('seamless: every page', () => {
  // 録画して測った結果: 古い画面を先に消すと、記事→次の記事などで本文が真っ白になるコマが1〜3枚挟まった。
  // 古い画面は下に残したまま、新しい画面を上に重ねて出す
  it('keeps the old page underneath while the new page floats in, so no blank frame shows between them', () => {
    const app = read('app/app.vue')
    const oldRoot = app.match(/::view-transition-old\(root\)\s*\{[^}]*\}/)?.[0] ?? ''
    const newRoot = app.match(/::view-transition-new\(root\)\s*\{[^}]*\}/)?.[0] ?? ''

    expect(oldRoot).toContain('animation: none')
    expect(app).not.toMatch(/@keyframes mesa-page-out/)
    expect(newRoot).toContain('animation: mesa-page-in')
    expect(app).toMatch(/@keyframes mesa-page-in/)
    // 動きは小さく（数px〜十数px）、長くしない
    expect(app).toMatch(/@keyframes mesa-page-in\s*\{[^}]*translateY\((?:[4-9]|1[0-6])px\)/)
    const seconds = [...newRoot.matchAll(/(\d*\.?\d+)s/g)].map((m) => Number(m[1]))
    expect(Math.max(...seconds)).toBeLessThanOrEqual(0.6)
  })

  // 2026-11-12: 「動きを減らす」設定の人にも、位置を動かさないフェードだけは出す。
  // 何も出さないと画面がいきなり切り替わる。動かないフェードなら設定の趣旨に反しない
  it('still starts the transition for people who prefer reduced motion', () => {
    const config = read('nuxt.config.ts')

    // Nuxt は既定では、この設定のとき遷移そのものを始めない
    expect(config).toMatch(/^  app:\s*\{\s*viewTransition:\s*'always'/m)
  })

  it('shows them a fade that moves nothing: no shared elements, no slide', () => {
    const app = read('app/app.vue')
    const blocks = [...app.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)].map((m) => m[1])
    const reduced = blocks.find((block) => block.includes('::view-transition')) ?? ''

    // 形を変えてつながる要素は作らない。すべてをページ全体の1枚にまとめる
    expect(reduced).toMatch(/:root \*\s*\{[^}]*view-transition-name: none !important/)
    // 古い画面は下に残したまま、位置も大きさも動かさない
    expect(reduced).toMatch(/::view-transition-group\(\*\),\s*::view-transition-old\(\*\)\s*\{[^}]*animation: none !important/)

    // 新しい画面は、透明度だけを変えて重ねる
    const fade = reduced.match(/::view-transition-new\(\*\)\s*\{[^}]*\}/)?.[0] ?? ''
    const keyframeName = fade.match(/animation: (mesa-[a-z-]+) [^;]*!important/)?.[1] ?? 'missing'
    const keyframes = app.match(new RegExp(`@keyframes ${keyframeName}\\s*\\{((?:[^{}]|\\{[^{}]*\\})*)\\}`))?.[1] ?? 'missing'

    expect(keyframes).toContain('opacity')
    expect(keyframes).not.toMatch(/transform|translate|scale|rotate/)
    // 短く終える
    const seconds = [...fade.matchAll(/(\d*\.?\d+)s/g)].map((m) => Number(m[1]))
    expect(seconds.length).toBeGreaterThan(0)
    expect(Math.max(...seconds)).toBeLessThanOrEqual(0.3)
  })

  it('lifts the fixed header into its own layer so it never moves or flickers', () => {
    const app = read('app/app.vue')
    const header = read('app/components/TheHeader.vue')

    expect(header).toMatch(/\.head\s*\{[^}]*view-transition-name: site-header/)
    expect(app).toMatch(/::view-transition-group\(site-header\)[^{]*\{[^}]*z-index:/)
    // 古いヘッダーと新しいヘッダーを重ねてフェードさせない
    expect(app).toMatch(/::view-transition-old\(site-header\)\s*\{[^}]*display: none/)
    expect(app).toMatch(/::view-transition-new\(site-header\)\s*\{[^}]*animation: none/)
  })
})

describe('seamless: series tile to series cover', () => {
  beforeEach(() => {
    useSeriesTransition().markSeriesTransition(null)
  })

  it('names only the pressed tile, with its title and motif', async () => {
    const wrapper = mount(SeriesShelf, { props: { counts: { 'it-term': 100 } }, global })
    const books = wrapper.findAll('.series-book')

    expect(books[1].attributes('style')).not.toContain('view-transition-name: series-surface')

    await books[1].trigger('pointerdown')

    expect(books[1].attributes('style')).toContain('view-transition-name: series-surface')
    expect(books[1].find('.series-book__title').attributes('style')).toContain('view-transition-name: series-title')
    expect(books[1].find('.series-book__motif').attributes('style')).toContain('view-transition-name: series-motif')
    expect(books[0].attributes('style')).not.toContain('view-transition-name: series-surface')
    expect(useSeriesTransition().activeSeries.value).toBe('name-origin')
  })

  it('also names the tile when it is activated by keyboard (click without pointerdown)', async () => {
    const wrapper = mount(SeriesShelf, { global })

    await wrapper.findAll('.series-book')[3].trigger('click')
    expect(useSeriesTransition().activeSeries.value).toBe('motion')
  })

  it('gives the cover the same names, and remembers the series for the way back', () => {
    const source = read('app/components/SeriesCover.vue')

    expect(source).toMatch(/\n\.series-cover\s*\{[^}]*view-transition-name: series-surface/)
    expect(source).toMatch(/\.series-cover__title\s*\{[^}]*view-transition-name: series-title/)
    expect(source).toMatch(/\.series-cover__motif\s*\{[^}]*view-transition-name: series-motif/)

    mount(SeriesCover, { props: { segment: 'security-incident', count: 1 }, global })
    expect(useSeriesTransition().activeSeries.value).toBe('security-incident')
  })

  it('does not replay the cover entrance on top of the morph', () => {
    useSeriesTransition().markSeriesTransition('it-term')
    const morphed = mount(SeriesCover, { props: { segment: 'it-term', count: 100 }, global })
    expect(morphed.classes()).toContain('series-cover--morphed')

    useSeriesTransition().markSeriesTransition(null)
    const direct = mount(SeriesCover, { props: { segment: 'it-term', count: 100 }, global })
    expect(direct.classes()).not.toContain('series-cover--morphed')
  })

  it('grows the surface without stretching it, at the same soft pace as the article image', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/::view-transition-group\(series-surface\)/)
    expect(app).toMatch(/::view-transition-old\(series-surface\),\s*::view-transition-new\(series-surface\)\s*\{[^}]*object-fit: cover/)
    expect(app).toMatch(/::view-transition-group\(article-image\)/)
    // 新しい面を最初から見せ、古い面はすぐ消す（引き伸ばされた中身を透けさせない）
    expect(app).toMatch(/::view-transition-new\(series-surface\)\s*\{[^}]*animation: none/)
    expect(app).toMatch(/::view-transition-old\(series-surface\)\s*\{[^}]*animation: mesa-surface-out/)
  })

  it('clears the series when a plain link (header, footer, breadcrumb) leads to another series', () => {
    expect(existsSync('app/plugins/series-transition.client.ts')).toBe(true)
    const plugin = read('app/plugins/series-transition.client.ts')

    expect(plugin).toContain('resolveSeriesTransitionOnLink')
    expect(plugin).toContain("closest<HTMLAnchorElement>('a[href]')")
    expect(plugin).toContain('capture: true')
  })
})

describe('seamless: article card to article', () => {
  // 実際のコマで確認した結果: 新しい側の画像の読み込みが遅れると、移動の途中で画像が消えかける
  it('keeps the thumbnail visible while it travels, instead of fading it out', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/::view-transition-old\(article-image\)\s*\{[^}]*animation: none/)
    expect(app).toMatch(/::view-transition-old\(article-image\),\s*::view-transition-new\(article-image\)\s*\{[^}]*object-fit: cover/)
    // ブラウザ標準のフェードは加算合成（plus-lighter）をアニメーションで掛けるので、
    // 古い画像を残したままだと白飛びする。新しい画像は自前のフェードで重ねる
    expect(app).toMatch(/::view-transition-new\(article-image\)\s*\{[^}]*animation: mesa-fade-in/)
    expect(app).toMatch(/@keyframes mesa-fade-in\s*\{\s*from\s*\{\s*opacity: 0/)
  })
})

describe('seamless: latest row to article', () => {
  beforeEach(() => {
    useArticleViewTransition().clearArticleTransition()
  })

  it('carries the title of the pressed row into the article', async () => {
    const wrapper = mount(HomeLatestList, {
      props: {
        articles: [
          { path: '/article/name-origin/adobe', title: 'A', created_at: '2026-07-07' },
          { path: '/article/name-origin/airbnb', title: 'B', created_at: '2026-07-07' },
        ],
      },
      global,
    })
    const rows = wrapper.findAll('.latest-row')

    await rows[1].trigger('click')

    expect(rows[1].find('.latest-row__title').attributes('style')).toContain('view-transition-name: article-title')
    expect(rows[0].find('.latest-row__title').attributes('style') ?? '').not.toContain('view-transition-name: article-title')
  })
})

// 2026-11-12（続き）: フェードだけの経路を残さない。
// 押したリンクの文字が次のページの見出しになり、見出し同士・検索欄同士もつながる。
describe('seamless: the pressed label becomes the next heading', () => {
  it('marks one heading per page as the page title', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/\[data-vt-page-title\]\s*\{[^}]*view-transition-name: page-title/)
    expect(app).toMatch(/::view-transition-group\(page-title\)/)
    expect(read('app/components/HomeHeroSection.vue')).toMatch(/<h1[^>]*data-vt-page-title/)
    expect(read('app/pages/about.vue')).toMatch(/<h1[^>]*data-vt-page-title/)
    expect(read('app/pages/privacy.vue')).toMatch(/<h1[^>]*data-vt-page-title/)
    expect(read('app/pages/motion/[category].vue')).toMatch(/<h1[^>]*data-vt-page-title/)
  })

  it('marks the shared section heading only when it is the h1 of the page', async () => {
    const { default: AboutSectionHeading } = await import('../../app/components/AboutSectionHeading.vue')
    const h1 = mount(AboutSectionHeading, { props: { jaTitle: '連載一覧', enTitle: 'SERIES', headingLevel: 1 } })
    const h2 = mount(AboutSectionHeading, { props: { jaTitle: '新しい記事', enTitle: 'NEW' } })

    expect(h1.find('h1').attributes('data-vt-page-title')).toBeDefined()
    expect(h2.find('h2').attributes('data-vt-page-title')).toBeUndefined()
  })

  it('marks the text of navigation links as labels that can fly', () => {
    const header = read('app/components/TheHeader.vue')
    const footer = read('app/components/TheFooter.vue')

    // ヘッダー: PCのナビ、スマホのメニュー、ロゴ
    expect((header.match(/data-vt-title/g) ?? []).length).toBeGreaterThanOrEqual(5)
    expect((footer.match(/data-vt-title/g) ?? []).length).toBeGreaterThanOrEqual(5)
    expect(read('app/components/Breadcrumb.vue')).toMatch(/<span data-vt-title>\{\{ crumb\.text \}\}<\/span>/)
    expect(read('app/components/ArticleNextReads.vue')).toMatch(/class="next-read__title" data-vt-title/)
    expect((read('app/components/ArticlePagination.vue').match(/class="pagination-title" data-vt-title/g) ?? []).length).toBe(2)
    expect(read('app/pages/motion/index.vue')).toMatch(/class="mg-section-title" data-vt-title/)
  })

  it('connects the starter conversation to its article through the window title', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toMatch(/class="starter-chat__cta"[^>]*data-vt-title-from="\.starter-chat__bar b"/)
  })

  it('names the pressed label on click and puts everything back when the page has changed', () => {
    expect(existsSync('app/plugins/page-title-transition.client.ts')).toBe(true)
    const plugin = read('app/plugins/page-title-transition.client.ts')

    expect(plugin).toContain('titleNameForHref')
    expect(plugin).toContain('planTitleTransition')
    expect(plugin).toContain("nuxtApp.hook('page:finish'")
    // 実際に試した結果: page:finish では新しい画面の撮影に間に合わず、文字と見出しの名前が重なって遷移が中断された。
    // ルートが切り替わった直後（古い画面の撮影より後、新しい画面の描画より前）に外す
    expect(plugin).toContain('router.afterEach(reset)')
    // タイルや記事カードは自分でつなぐので、ここでは触らない
    expect(plugin).toContain('.series-book')
    expect(plugin).toContain('viewTransitionName')
  })
})

describe('seamless: the rest of the routes', () => {
  it('turns the search pill on the home page into the search field', () => {
    expect(read('app/components/HomeSearchCta.vue')).toMatch(/\.search-cta__form\s*\{[^}]*view-transition-name: search-field/)
    expect(read('app/pages/search/index.vue')).toMatch(/\.search-input\s*\{[^}]*view-transition-name: search-field/)
    expect(read('app/app.vue')).toMatch(/::view-transition-group\(search-field\)/)
  })

  it('unfolds the cover softly when nothing on the old page leads into it', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/::view-transition-new\(series-surface\):only-child\s*\{[^}]*animation: mesa-cover-in/)
    expect(app).toMatch(/::view-transition-old\(series-surface\):only-child\s*\{[^}]*animation: mesa-cover-out/)
  })

  // 以前は 2.5 秒で対応関係を消していたので、記事から一覧へ戻るときは画像もタイトルもつながらなかった
  it('keeps the opened article remembered, so going back shrinks it into its card', () => {
    const plugin = read('app/plugins/article-view-transition.client.ts')

    // 片付けのタイマーは、View Transition が無いブラウザ（JSの重ね絵）のためだけに残す
    expect(plugin).toMatch(/if \(['"]startViewTransition['"] in document\) return/)
  })
})
