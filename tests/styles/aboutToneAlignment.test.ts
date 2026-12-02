import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('about tone alignment', () => {
  it('defines shared soft page surfaces for non-about pages', () => {
    const app = read('app/app.vue')

    expect(app).toContain('--tone-paper')
    expect(app).toContain('--tone-about-pink')
    expect(app).toContain('--tone-about-blue')
    expect(app).toContain('.mesa-soft-page')
    expect(app).toContain('background-color: #fffdfb')
    expect(app).toContain('background: var(--tone-petal)')
    expect(app).not.toMatch(/\.mesa-soft-page[\s\S]*?(?:linear|radial|conic)-gradient/)
    expect(app).toContain('var(--tone-about-yellow)')
    expect(app).toContain('.mesa-soft-card')
    expect(app).toContain('.mesa-section-dots')
  })

  it('keeps turbo dev image rendering on the local ipx provider', () => {
    const config = read('nuxt.config.ts')

    expect(config).toContain("npmLifecycleEvent.startsWith('dev')")
    // 本番はCloudinaryミラーに存在しない画像が404になるため静的配信（none）
    expect(config).toContain("provider: isDev ? 'ipx' : 'none'")
  })

  it('applies the shared tone to major non-about pages', () => {
    expect(read('app/pages/tech/index.vue')).toContain('mesa-soft-page')
    expect(read('app/components/HomeHeroSection.vue')).toContain('recommend-section mesa-section-band')
    expect(read('app/components/ArticleLinksList.vue')).toContain('topic-index-page mesa-soft-page')
    expect(read('app/pages/[type]/[category]/index.vue')).toContain('category-index-page mesa-soft-page')
    expect(read('app/pages/search/index.vue')).toContain('search-page mesa-soft-page')
    expect(read('app/pages/privacy.vue')).toContain('privacy-page mesa-soft-page')
    expect(read('app/pages/[type]/[category]/[slug].vue')).toContain('main-container mesa-soft-page')
  })

  it('keeps protected article and mobile navigation hooks intact', () => {
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')
    const mobileMenu = read('app/components/MobileFixedMenu.vue')

    expect(articlePage).toContain('class="article-title"')
    expect(articlePage).toContain('<div id="triangle"></div>')
    expect(articlePage).toContain('border: 3px solid var(--color-text)')
    expect(articlePage).toContain('box-shadow: -3px 3px 0 0 var(--color-text)')
    expect(articlePage).toContain('&:before')
    expect(articlePage).toContain('&:after')
    expect(articlePage).toContain('border-top-color: var(--color-text)')
    expect(articlePage).toContain('border-left-color: var(--color-heading-background)')
    expect(articlePage).toContain('overflow: visible')
    expect(articlePage).toContain('class="vt-hero aspect-video')
    expect(articlePage).toContain('animateArticleImageToHero')
    expect(articlePage).toContain("getArticleTransitionStyle(articleData.path, 'image')")
    expect(mobileMenu).toContain('class="scroll-progress-arc"')
    expect(mobileMenu).toContain('class="tip ctrl"')
  })

  it('keeps article support surfaces flat while preserving about palette accents', () => {
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')
    const tagList = read('app/components/TagList.vue')
    const sideToc = read('app/components/SideToc.vue')

    expect(articlePage).toContain('border-left: 5px solid var(--tone-about-rose)')
    expect(articlePage).toContain('background: #fffdfb')
    expect(articlePage).toContain('background-color: rgba(255, 169, 190, 0.72)')
    expect(articlePage).not.toMatch(/(?:linear|radial|conic)-gradient/)
    expect(tagList).toContain('background-color: rgba(255, 169, 190, 0.28)')
    expect(tagList).toContain('color: var(--tone-about-ink, var(--color-text))')
    expect(sideToc).toContain('var(--tone-about-line')
    expect(sideToc).toContain('var(--tone-about-pink')
    expect(sideToc).not.toMatch(/(?:linear|radial|conic)-gradient/)
  })

  // 2026-11 改装: 連載一覧のカードは SeriesShelf（本棚）に置き換えた
  it('keeps series books within the restrained card radius used by the refreshed tone', () => {
    const shelf = read('app/components/SeriesShelf.vue')

    expect(shelf).not.toContain('rounded-2xl')
    // 2026-11-12 第3版: 塗りつぶした大きなタイルなので、角は大きく丸める
    expect(shelf).toContain('border-radius: 1.75rem')
  })
})
