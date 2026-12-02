import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('portal entry page and symmetric /tech & /ro sections', () => {
  it('uses the portal layout on pages/index.vue and links equally to /tech and /ro', () => {
    const portalPage = read('app/pages/index.vue')

    expect(portalPage).toContain("layout: 'portal'")
    expect(portalPage).toContain('to="/tech"')
    expect(portalPage).toContain('to="/ro"')
    expect(portalPage).toContain("queryCollection('article')")
    expect(portalPage).toContain("queryCollection('roBlog')")
    expect(portalPage).toContain('~/data/tool-catalog.json')
  })

  it('defines layouts/portal.vue with skip link, main landmark, and /tech + /ro navigation', () => {
    expect(existsSync('app/layouts/portal.vue')).toBe(true)
    const portalLayout = read('app/layouts/portal.vue')

    expect(portalLayout).toContain('href="#main-content"')
    expect(portalLayout).toContain('<main id="main-content"')
    expect(portalLayout).toContain('to="/tech"')
    expect(portalLayout).toContain('to="/ro"')
  })

  it('mounts IT and RO homepages symmetrically at pages/tech/index.vue and pages/ro/index.vue', () => {
    expect(existsSync('app/pages/tech/index.vue')).toBe(true)
    expect(existsSync('app/pages/ro/index.vue')).toBe(true)

    const techHome = read('app/pages/tech/index.vue')
    expect(techHome).toContain('<HomeHeroSection>')
    expect(techHome).toContain('<SeriesShelf')
    expect(techHome).toContain('<HomeLatestList')
    expect(techHome).toContain('<HomeSearchCta />')
    expect(techHome).toContain('https://mesa.ink/tech')
  })

  it('aligns cross-navigation across IT and RO headers, footers, mobile menu, and breadcrumbs', () => {
    const theHeader = read('app/components/TheHeader.vue')
    const gameHeader = read('app/components/GameHeader.vue')
    const theFooter = read('app/components/TheFooter.vue')
    const gameFooter = read('app/components/GameFooter.vue')
    const mobileMenu = read('app/components/MobileFixedMenu.vue')
    const breadcrumb = read('app/components/Breadcrumb.vue')

    expect(theHeader).toContain('to="/tech"')
    expect(theHeader).toContain('to="/ro"')

    expect(gameHeader).toContain('to="/ro"')
    expect(gameHeader).toContain('to="/tech"')

    expect(theFooter).toContain('to="/"')
    expect(theFooter).toContain('to="/tech"')
    expect(theFooter).toContain('to="/ro"')

    expect(gameFooter).toContain('to="/"')
    expect(gameFooter).toContain('to="/tech"')
    expect(gameFooter).toContain('to="/ro/about"')

    expect(mobileMenu).toContain("to: '/tech'")
    expect(breadcrumb).toContain("to: '/tech'")
  })

  it('prerenders /tech and includes /, /tech, and /ro in sitemap.xml.ts', () => {
    const nuxtConfig = read('nuxt.config.ts')
    const sitemap = read('server/routes/sitemap.xml.ts')

    expect(nuxtConfig).toContain("'/tech'")
    expect(sitemap).toContain("url: '/'")
    expect(sitemap).toContain("url: '/tech'")
    expect(sitemap).toContain("url: '/ro'")
  })
})
