import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import AboutSectionHeading from '../../app/components/AboutSectionHeading.vue'
import SeriesShelf from '../../app/components/SeriesShelf.vue'
import HomeLatestList from '../../app/components/HomeLatestList.vue'
import HomeSearchCta from '../../app/components/HomeSearchCta.vue'
import { seriesOrder, seriesThemeMap } from '../../app/utils/courseTitle'

const read = (path: string) => readFileSync(path, 'utf8')
const NuxtLinkStub = { template: '<a :href="to"><slot /></a>', props: ['to'] }
const global = { stubs: { NuxtLink: NuxtLinkStub } }

// 2026-11-12（第3版）: 「全部が小さく淡い」をやめる。
// 文字の大小差を大きく、色の強弱をはっきり、構図に主役を置く。
describe('first class: scale and contrast', () => {
  it('sets the hero title very large, directly on the picture, without a boxed panel', () => {
    const hero = read('app/components/HomeHeroSection.vue')
    const copy = hero.match(/\n\.hero-learning-copy\s*\{[^}]*\}/)?.[0] ?? ''

    expect(hero).toMatch(/\.hero-title\s*\{[^}]*font-size: clamp\([^;]*6\.5rem\)/)
    expect(copy).not.toContain('backdrop-filter')
    expect(copy).not.toContain('border-radius')
    // 小さなピルを3つ並べるのはやめる
    expect(hero).not.toContain('hero-proof-points')
    // 下へ続くことを知らせる
    expect(hero).toContain('class="hero-scroll"')
  })

  it('puts the starter conversation on a dark stage so the chat window stands out', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toContain('recommend-section--dark')
    expect(hero).toMatch(/<AboutSectionHeading[^>]*jaTitle="まずはここから"[^>]*tone="dark"/)
    expect(hero).toMatch(/\.recommend-section--dark\s*\{[^}]*background:/)
  })

  it('lets the shared heading switch to a light-on-dark tone and grow larger', () => {
    const dark = mount(AboutSectionHeading, { props: { jaTitle: 'a', enTitle: 'A', tone: 'dark' } })
    const plain = mount(AboutSectionHeading, { props: { jaTitle: 'a', enTitle: 'A' } })
    const source = read('app/components/AboutSectionHeading.vue')

    expect(dark.classes()).toContain('about-section-heading--dark')
    expect(plain.classes()).not.toContain('about-section-heading--dark')
    expect(source).toMatch(/\.heading-ja\s*\{[^}]*font-size: clamp\([^;]*3\.25rem\)/)
  })
})

describe('first class: series as a bento of solid color', () => {
  const counts = { 'it-term': 100, 'name-origin': 103, 'security-incident': 1, motion: 300 }

  it('gives every series a solid fill (deep to bright) and an ink color to write on it', () => {
    for (const key of seriesOrder) {
      const theme = seriesThemeMap[key] as Record<string, string>
      expect(theme.deep, key).toMatch(/^#[0-9a-f]{6}$/)
      expect(theme.bright, key).toMatch(/^#[0-9a-f]{6}$/)
      expect(theme.ink, key).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it('features the first series as a large tile and passes the fill colors to each tile', () => {
    const wrapper = mount(SeriesShelf, { props: { counts }, global })
    const items = wrapper.findAll('.series-shelf > li')

    expect(items).toHaveLength(4)
    expect(items[0].classes()).toContain('series-shelf__item--feature')
    expect(items[3].classes()).toContain('series-shelf__item--wide')
    const style = wrapper.find('.series-book').attributes('style') ?? ''
    expect(style).toContain('--series-deep')
    expect(style).toContain('--series-bright')
    expect(style).toContain('--series-ink')
  })

  it('paints the tiles with the fill and sits the motif on a white sticker', () => {
    const shelf = read('app/components/SeriesShelf.vue')

    expect(shelf).toMatch(/\.series-book\s*\{[^}]*linear-gradient\([^;]*var\(--series-deep\)[^;]*var\(--series-bright\)/)
    expect(shelf).toMatch(/\.series-book\s*\{[^}]*color: var\(--series-ink\)/)
    expect(shelf).toMatch(/\.series-book__motif\s*\{[^}]*background: #fff/)
    expect(shelf).toMatch(/\.series-book__motif\s*\{[^}]*border-radius: 50%/)
  })
})

describe('first class: latest as a numbered index', () => {
  it('numbers the rows and drops the per-row boxes for hairlines', () => {
    const wrapper = mount(HomeLatestList, {
      props: {
        articles: [
          { path: '/article/security-incident/a', title: 'A', created_at: '2026-10-29' },
          { path: '/article/name-origin/b', title: 'B', created_at: '2026-07-07' },
        ],
      },
      global,
    })
    const source = read('app/components/HomeLatestList.vue')
    const row = source.match(/\n\.latest-row\s*\{[^}]*\}/)?.[0] ?? ''

    expect(wrapper.findAll('.latest-row__no').map((n) => n.text())).toEqual(['01', '02'])
    expect(wrapper.find('.latest-row__no').attributes('aria-hidden')).toBe('true')
    expect(row).not.toContain('box-shadow')
    expect(row).toContain('border-bottom: 1px solid var(--tone-line)')
  })

  it('heads the latest section with a link to everything, on the same line as the heading', () => {
    const home = read('app/pages/tech/index.vue')

    expect(home).toContain('class="home-section__head"')
    expect(home).toMatch(/class="home-section__head"[\s\S]*?to="\/article"[\s\S]*?<HomeLatestList/)
  })
})

describe('first class: the page ends with a search', () => {
  const navigateTo = vi.fn()

  beforeEach(() => {
    navigateTo.mockClear()
    vi.stubGlobal('navigateTo', navigateTo)
  })

  it('sends the typed word to the search page', async () => {
    const wrapper = mount(HomeSearchCta, { global })
    const form = wrapper.find('form')

    expect(form.attributes('role')).toBe('search')
    expect(form.attributes('action')).toBe('/search')
    expect(wrapper.find('input').attributes('name')).toBe('q')
    expect(wrapper.find('label').exists()).toBe(true)

    await wrapper.find('input').setValue('  クラウド ')
    await form.trigger('submit')
    expect(navigateTo).toHaveBeenCalledWith({ path: '/search', query: { q: 'クラウド' } })
  })

  it('does not search for nothing', async () => {
    const wrapper = mount(HomeSearchCta, { global })

    await wrapper.find('input').setValue('   ')
    await wrapper.find('form').trigger('submit')
    expect(navigateTo).not.toHaveBeenCalled()
  })

  it('closes the home page', () => {
    const home = read('app/pages/tech/index.vue')

    expect(home).toMatch(/<HomeLatestList[\s\S]*<HomeSearchCta/)
    // トップの幅を広げる
    expect(home).toMatch(/\.home-section__inner\s*\{[^}]*max-width: 72rem/)
  })
})

// 連載ページの表紙も、トップのタイルと同じ塗りにそろえる
describe('first class: the series cover matches the tiles', () => {
  it('fills the cover with the series color and writes on it in the ink color', async () => {
    const { default: SeriesCover } = await import('../../app/components/SeriesCover.vue')
    const wrapper = mount(SeriesCover, { props: { segment: 'name-origin', count: 103 }, global })
    const style = wrapper.find('.series-cover').attributes('style') ?? ''
    const source = read('app/components/SeriesCover.vue')

    expect(style).toContain('--series-deep')
    expect(style).toContain('--series-bright')
    expect(style).toContain('--series-ink')
    expect(source).toMatch(/\n\.series-cover\s*\{[^}]*linear-gradient\([^;]*var\(--series-deep\)[^;]*var\(--series-bright\)/)
    expect(source).toMatch(/\n\.series-cover\s*\{[^}]*color: var\(--series-ink\)/)
  })

  it('sets the title and the count large, and keeps the breadcrumb readable on the fill', async () => {
    const { default: SeriesCover } = await import('../../app/components/SeriesCover.vue')
    const wrapper = mount(SeriesCover, {
      props: { segment: 'it-term', count: 100 },
      slots: { default: '<nav class="crumb">x</nav>' },
      global,
    })
    const source = read('app/components/SeriesCover.vue')

    expect(wrapper.find('.series-cover__crumbs .crumb').exists()).toBe(true)
    expect(source).toMatch(/\.series-cover__title\s*\{[^}]*font-size: clamp\([^;]*5\.5rem\)/)
    expect(source).toMatch(/\.series-cover__count b\s*\{[^}]*font-size: clamp\([^;]*4\.5rem\)/)
    // イラストはタイルと同じ白い丸の上
    expect(source).toMatch(/\.series-cover__motif\s*\{[^}]*background: #fff/)
  })
})
