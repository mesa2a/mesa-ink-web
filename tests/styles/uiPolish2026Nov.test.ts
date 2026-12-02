import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

// 2026-11-12: 影とグラデーションの解禁にあわせて、操作まわりのUIを整える。
describe('ui polish', () => {
  it('puts the reading button and the sort switch on one toolbar on series pages', () => {
    const page = read('app/pages/[type]/[category]/index.vue')
    const toolbar = page.match(/<div[^>]*class="category-toolbar[\s\S]*?<ArticleList/)?.[0] ?? ''

    expect(toolbar).toContain('<SmartReadingButton')
    expect(toolbar).toContain('sort-control')
    expect(page).toMatch(/\.category-toolbar\s*\{[^}]*justify-content: space-between/)
    // 並び替えは区切りのあるスイッチ。今どちらかは aria-pressed で伝える
    expect(toolbar).toContain(':aria-pressed="sortMode === opt.value"')
    expect(page).not.toContain('bg-rose-500 text-white')
  })

  it('draws the reading button with icons, not emoji', () => {
    const button = read('app/components/SmartReadingButton.vue')

    expect(button).toContain("from 'lucide-vue-next'")
    expect(button).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u)
    expect(button).toContain('<component :is="mode.icon"')
    expect(button).toContain('<component :is="buttonIcon"')
    expect(button).toContain('var(--gradient-brand)')
  })

  it('turns the article filter into a search field with an icon and pill chips', () => {
    const list = read('app/components/ArticleList.vue')

    expect(list).toContain('class="filter-search"')
    expect(list).toContain('<SearchIcon')
    expect(list).toContain('chip-idle')
    // 灰色のボタンは使わない
    expect(list).not.toContain('bg-gray-200 text-gray-700 hover:bg-gray-300')
    expect(list).toMatch(/\.filter-btn,\s*\n\.tag\s*\{[^}]*border-radius: var\(--radius-pill\)/)
    expect(list).toMatch(/\.chip-idle\s*\{[^}]*background: var\(--color-surface\)/)
  })

  it('lifts article cards on hover with a soft shadow and a larger radius', () => {
    const list = read('app/components/ArticleList.vue')
    const card = list.match(/\.postlistmode\s*\{[\s\S]*?\n\}/)?.[0] ?? ''

    expect(card).toContain('border-radius: var(--radius-xl)')
    expect(card).toContain('box-shadow: var(--shadow-soft)')
    expect(card).toContain('box-shadow: var(--shadow-lift)')
    expect(card).toContain('transform: translateY(-4px)')
  })

  it('gives the fixed header a shadow once the page is scrolled', () => {
    const header = read('app/components/TheHeader.vue')

    expect(header).toContain("'is-scrolled': isScrolled")
    expect(header).toMatch(/addEventListener\('scroll'[^)]*passive: true/)
    expect(header).toMatch(/removeEventListener\('scroll'/)
    expect(header).toMatch(/\.head\.is-scrolled\s*\{[^}]*box-shadow: var\(--shadow-soft\)/)
  })

  it('paints the footer with the brand gradient', () => {
    expect(read('app/components/TheFooter.vue')).toContain('var(--gradient-brand)')
  })

  it('adds depth to the series tiles, the cover and the hero panel', () => {
    const shelf = read('app/components/SeriesShelf.vue')
    const cover = read('app/components/SeriesCover.vue')
    const hero = read('app/components/HomeHeroSection.vue')
    const latest = read('app/components/HomeLatestList.vue')

    // タイル: 面はグラデーション、光は radial-gradient、乗せると連載の色の影
    expect(shelf).toContain('linear-gradient(')
    expect(shelf).toContain('radial-gradient(')
    expect(shelf).toMatch(/\.series-book:hover[\s\S]*?box-shadow:/)
    // 表紙: 連載の色がにじむ背景
    expect(cover).toContain('radial-gradient(')
    expect(cover).not.toContain('background-image')
    // ヒーロー: タイトルはグラデーションの文字（2026-11-12 第3版でパネルはやめた）
    expect(hero).toContain('background-clip: text')
    expect(hero).toContain('box-shadow: var(--shadow-lift)')
    // 新着: 箱をやめ、乗せると連載の色がにじむ（2026-11-12 第3版）
    expect(latest).toContain('linear-gradient(90deg, var(--series-tint), transparent)')
  })
})
