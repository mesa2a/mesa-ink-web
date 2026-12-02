import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

// 2026-11 改装の配線。
// トップ: ヒーロー → 4連載の本棚 → まずはここから → 新着（文字のリスト）。
// 連載ページ: 写真ヒーローをやめ、連載の表紙（SeriesCover）から始める。
describe('2026-11 redesign wiring', () => {
  it('slots the series shelf into the home hero component, after the starter conversation', () => {
    const home = read('app/pages/tech/index.vue')
    const hero = read('app/components/HomeHeroSection.vue')

    expect(home).toContain('<SeriesShelf')
    expect(home).toContain('useSeriesCounts(')
    expect(home).toMatch(/<HomeHeroSection>[\s\S]*<SeriesShelf[\s\S]*<\/HomeHeroSection>/)
    // 2026-11-12: 順番は ヒーロー → まずはここから（会話）→ スロット（連載）
    expect(hero).toMatch(/<section class="recommend-section[\s\S]*<\/section>\s*<slot \/>/)
  })

  it('shows the newest articles on the home page as a short text list, not a 100-card grid', () => {
    const home = read('app/pages/tech/index.vue')

    expect(home).toContain('<HomeLatestList')
    expect(home).not.toContain('<LazyArticleList')
    expect(home).not.toContain('limitNumber = 100')
    expect(home).toMatch(/const latestCount = (?:[6-9]|1[0-2])\b/)
    expect(home).toContain('to="/article"')
  })

  it('moves the hero copy off the characters and speaks Japanese', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    // 絵は左、文字は右（デスクトップ）。キャラクターの顔に文字を重ねない
    expect(hero).toMatch(/\.hero-inner\s*\{[^}]*justify-content: flex-end/)
    expect(hero).not.toContain('Character guided IT glossary')
    expect(hero).toContain('会話で読む、ITのことば')
    // スマホでは絵を上、文字を下に分ける
    expect(hero).toContain('hero-bg--stacked')
  })

  it('opens every series page with the series cover instead of a placeholder photo', () => {
    const category = read('app/pages/[type]/[category]/index.vue')
    const motion = read('app/pages/motion/index.vue')

    expect(category).toContain('<SeriesCover')
    expect(category).not.toContain('blog/test/')
    expect(category).not.toContain('bgMap')
    expect(category).not.toContain('category-hero__wave')
    expect(category).not.toContain('<AboutSectionHeading')
    expect(category).toContain('https://mesa.ink/ogp.webp')
    expect(motion).toContain('<SeriesCover')
    expect(motion).toContain('segment="motion"')
  })

  it('turns the series index into the same shelf', () => {
    const list = read('app/components/ArticleLinksList.vue')

    expect(list).toContain('topic-index-page mesa-soft-page')
    expect(list).toContain('<SeriesShelf')
    expect(list).toContain('useSeriesCounts(')
    expect(list).toContain('<Breadcrumb')
    expect(list).toMatch(/:heading-level="1"/)
    expect(list).not.toContain('topic-preview')
    expect(list).not.toContain('gsap')
    expect(list).not.toMatch(/(?:linear|radial|conic)-gradient/)
  })

  it('counts articles per series in one shared composable', () => {
    const composable = read('app/composables/useSeriesCounts.ts')

    expect(composable).toContain("queryCollection('article')")
    expect(composable).toContain(".where('isArchived', '=', false)")
    expect(composable).toContain("from '~/data/motion/index.json'")
    expect(composable).toContain('getSeriesFromPath')
  })

  it('lists the four series in the footer', () => {
    const footer = read('app/components/TheFooter.vue')

    expect(footer).toContain("from '~/utils/courseTitle'")
    expect(footer).toMatch(/v-for="link in seriesLinks"/)
    expect(footer).toContain('to="/about"')
    expect(footer).toContain('to="/search"')
    expect(footer).toContain('to="/privacy"')
  })

  it('keeps exactly one h1 on the series index and the series pages', () => {
    const typeIndex = read('app/pages/[type]/index.vue')
    const category = read('app/pages/[type]/[category]/index.vue')

    expect(typeIndex).not.toContain('<h1')
    expect(category).not.toContain('<h1')
  })
})

// 第2版: 今風でグラフィカル、触ると反応し、細かく動く。漢字1字の印は使わない。
describe('2026-11 redesign: motion and interaction', () => {
  it('animates the hero: staggered title letters, a rotating word and pointer parallax', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toContain('hero-title__char')
    expect(hero).toContain('hero-rotator')
    // 2026-11-12: 絵のまわりに用語を散らばらせない（ユーザーの指示）
    expect(hero).not.toContain('hero-chip')
    expect(hero).not.toContain('const chips')
    expect(hero).toContain('@pointermove')
    expect(hero).toContain('var(--parallax-x')
    // 動く文字は読み上げに使わず、同じ内容の固定の文を読み上げ用に置く
    expect(hero).toMatch(/class="sr-only">IT用語、もう怖くない</)
    expect(hero).toContain('prefers-reduced-motion: reduce')
  })

  it('reveals sections on scroll', () => {
    const home = read('app/pages/tech/index.vue')
    const list = read('app/components/ArticleLinksList.vue')

    expect(home).toContain('useReveal(')
    expect(home).toContain('data-reveal')
    expect(list).toContain('useReveal(')
  })

  it('never shows a single-kanji seal anywhere in the redesigned parts', () => {
    for (const file of [
      'app/components/SeriesShelf.vue',
      'app/components/SeriesCover.vue',
      'app/components/HomeLatestList.vue',
      'app/utils/courseTitle.ts',
    ]) {
      const source = read(file)
      expect(source, file).not.toContain('__seal')
      expect(source, file).not.toMatch(/['"`>][帖源簿図記]['"`<]/)
    }
  })
})
