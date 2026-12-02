import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('article reading surface', () => {
  it('keeps article reading surfaces flat and free of decorative gradients', () => {
    const articleSurfaceFiles = [
      'app/pages/[type]/[category]/[slug].vue',
      'app/components/ArticlePagination.vue',
      'app/components/SideToc.vue',
      'app/components/TagList.vue',
    ]

    articleSurfaceFiles.forEach((file) => {
      expect(read(file), file).not.toMatch(/(?:linear|radial|conic)-gradient/)
    })
  })

  it('keeps protected article title, image transition, and mobile menu hooks intact', () => {
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')
    const mobileMenu = read('app/components/MobileFixedMenu.vue')

    expect(articlePage).toContain('class="article-title"')
    expect(articlePage).toContain('<div id="triangle"></div>')
    expect(articlePage).toContain('class="vt-hero aspect-video')
    expect(articlePage).toContain('animateArticleImageToHero')
    expect(articlePage).toContain("getArticleTransitionStyle(articleData.path, 'image')")
    expect(mobileMenu).toContain('class="scroll-progress-arc"')
    expect(mobileMenu).toContain('class="tip ctrl"')
  })

  it('reveals article hero chrome after the hero image is ready', () => {
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')

    expect(articlePage).toContain(":class=\"{ 'is-hero-reveal-complete': heroRevealComplete }\"")
    expect(articlePage).toMatch(/await waitForHeroImageReadiness\(\)[\s\S]*await scheduleHeroImageTransition\(\)[\s\S]*await revealArticleHeroChrome\(\)/)
    expect(articlePage).toContain('&:not(.is-hero-reveal-complete)')
    expect(articlePage).toMatch(/#chara-img[\s\S]*\.article-title/)
  })

  it('keeps article headings in the same quiet rose family', () => {
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')

    expect(articlePage).toContain('.content_doc h2')
    expect(articlePage).toContain('.content_doc h3')
    expect(articlePage).toContain('background-color: rgba(255, 169, 190, 0.16)')
    expect(articlePage).toContain('background-color: transparent')
    expect(articlePage).toContain('border-left: 3px solid var(--tone-about-pink)')
    expect(articlePage).not.toContain('width: 4.25rem')
    expect(articlePage).not.toContain('background-color: rgba(244, 124, 158, 0.32)')
    expect(articlePage).not.toContain('.article h2')
    expect(articlePage).not.toContain('.article h3')
    expect(articlePage).not.toContain('background-color: rgba(255, 212, 81, 0.1)')
  })

  it('uses vivid rose markers for article body lists', () => {
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')

    expect(articlePage).toContain('color: var(--color-primary)')
    expect(articlePage).toContain('color: var(--tone-about-rose)')
    expect(articlePage).not.toContain('color: #b84e62')
  })

  it('keeps the article page on one calm reading background', () => {
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')
    const mainContainerBlock = articlePage.match(/\.main-container\s*\{[\s\S]*?\n\}/)?.[0] || ''
    const mainContentBlock = articlePage.match(/\.main-content\s*\{[\s\S]*?\n\}/)?.[0] || ''
    const articleBlock = articlePage.match(/main\s*\{[\s\S]*?\.article\s*\{[\s\S]*?\n    \}/)?.[0] || ''

    expect(mainContainerBlock).toContain('background: #fffdfb')
    expect(mainContainerBlock).toContain('max-width: none')
    expect(mainContentBlock).toContain('max-width: 960px')
    expect(articleBlock).toContain('background: #fffdfb')
  })
})
