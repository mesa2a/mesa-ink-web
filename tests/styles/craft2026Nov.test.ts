import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import AboutSectionHeading from '../../app/components/AboutSectionHeading.vue'

const read = (path: string) => readFileSync(path, 'utf8')

// 2026-11-12: 仕上げ。派手さを足すのではなく、一貫性と細部をそろえる。
describe('craft: one heading, one type system', () => {
  it('loads the extra-bold weight that headings actually ask for', () => {
    const config = read('nuxt.config.ts')

    expect(config).toMatch(/'M PLUS Rounded 1c': \[400, 500, 700, 800\]/)
  })

  it('sets headings with proportional kana spacing and balanced line breaks', () => {
    const app = read('app/app.vue')
    const block = app.match(/h1,\s*h2,\s*h3,\s*h4\s*\{[^}]*\}/)?.[0] ?? ''

    expect(block).toContain('font-feature-settings: "palt"')
    expect(block).toContain('text-wrap: balance')
  })

  it('uses one section heading everywhere, with a left-aligned variant and an optional lead', () => {
    const wrapper = mount(AboutSectionHeading, {
      props: { jaTitle: '4つの連載', enTitle: 'SERIES', align: 'left', lead: '気になる1冊から', headingId: 'x-heading' },
    })

    expect(wrapper.classes()).toContain('about-section-heading--left')
    expect(wrapper.find('h2').attributes('id')).toBe('x-heading')
    expect(wrapper.find('.heading-lead').text()).toBe('気になる1冊から')
    expect(wrapper.find('.heading-line').exists()).toBe(true)

    const centered = mount(AboutSectionHeading, { props: { jaTitle: 'a', enTitle: 'A' } })
    expect(centered.classes()).not.toContain('about-section-heading--left')
    expect(centered.find('.heading-lead').exists()).toBe(false)
  })

  it('draws the heading in ink with a gradient bar, not a rose title with a diamond rule', () => {
    const heading = read('app/components/AboutSectionHeading.vue')

    expect(heading).toContain('var(--gradient-brand)')
    expect(heading).toContain('color: var(--color-text)')
    expect(heading).not.toContain('rotate-45')
    expect(heading).not.toContain('text-[#e11d48] mb-4')
  })

  it('uses that heading for the home sections instead of a private copy', () => {
    const home = read('app/pages/tech/index.vue')

    expect((home.match(/<AboutSectionHeading/g) ?? []).length).toBe(2)
    expect(home).toContain('heading-id="article-list-heading"')
    expect(home).toContain('heading-id="series-shelf-heading"')
    expect(home).not.toContain('home-section__title')
    expect(home).not.toContain('home-section__en')
  })
})

describe('craft: the parts that were still on the old design', () => {
  it('numbers the starter topics and floats soft color behind them', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toContain('class="card-number"')
    expect(hero).toContain('recommend-blob')
    expect(hero).toMatch(/<AboutSectionHeading[^>]*jaTitle="まずはここから"[^>]*align="left"/)
  })

  it('blends the hero picture into the brand colors', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toContain('class="hero-wash"')
    expect(hero).toMatch(/\.hero-wash\s*\{[^}]*linear-gradient\(/)
  })

  it('gives the footer a brand block, a tagline and labelled columns', () => {
    const footer = read('app/components/TheFooter.vue')

    expect(footer).toContain('class="footer-brand"')
    expect(footer).toContain('class="footer-tagline"')
    expect((footer.match(/class="footer-column"/g) ?? []).length).toBeGreaterThanOrEqual(2)
    expect((footer.match(/class="footer-column__title"/g) ?? []).length).toBeGreaterThanOrEqual(2)
    expect(footer).toMatch(/v-for="link in seriesLinks"/)
    expect(footer).toContain('https://x.com/mesa2a')
    expect(footer).toContain('rel="noopener noreferrer"')
  })

  it('labels the header search and styles it as a pill', () => {
    const header = read('app/components/TheHeader.vue')

    expect(header).toContain('class="header-search-label"')
    expect(header).toMatch(/\.header-search-link\s*\{[^}]*border-radius: 9999px/)
  })

  it('matches the back-to-top button to the brand', () => {
    const button = read('app/components/ScrollTopButton.vue')

    expect(button).toContain('var(--gradient-brand)')
    expect(button).toContain('box-shadow:')
    expect(button).not.toContain('#ff9e9e')
  })
})
