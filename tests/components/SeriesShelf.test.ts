import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import SeriesShelf from '../../app/components/SeriesShelf.vue'
import SeriesCover from '../../app/components/SeriesCover.vue'
import SeriesMotif from '../../app/components/SeriesMotif.vue'
import HomeLatestList from '../../app/components/HomeLatestList.vue'

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to'],
}
const global = { stubs: { NuxtLink: NuxtLinkStub } }
const read = (path: string) => readFileSync(path, 'utf8')
const KANJI_SEALS = /^[帖源簿図記]$/

// 2026-11 改装（第2版）: グラフィカルで、触ると反応して、細かく動くサイトへ。
// 漢字1字の印はやめ、連載ごとの動くイラスト（SeriesMotif）で見分ける。
describe('SeriesMotif', () => {
  it('draws a decorative animated svg for each series', () => {
    const expected: Record<string, string> = {
      'it-term': 'bubbles',
      'name-origin': 'spark',
      'security-incident': 'shield',
      motion: 'shapes',
    }
    for (const [segment, motif] of Object.entries(expected)) {
      const wrapper = mount(SeriesMotif, { props: { segment } })
      const svg = wrapper.find('svg')

      expect(svg.exists(), segment).toBe(true)
      expect(svg.attributes('aria-hidden'), segment).toBe('true')
      expect(wrapper.classes(), segment).toContain(`series-motif--${motif}`)
      expect(wrapper.text(), segment).toBe('')
    }
  })

  it('animates with css keyframes only and uses flat fills', () => {
    const source = read('app/components/SeriesMotif.vue')

    expect((source.match(/@keyframes /g) ?? []).length).toBeGreaterThanOrEqual(6)
    expect(source).toContain('var(--series-pop)')
    expect(source).toContain('var(--series-color)')
    expect(source).not.toMatch(/(?:linear|radial|conic)-gradient/)
    expect(source).not.toContain('<linearGradient')
    expect(source).not.toContain('<radialGradient')
  })
})

describe('SeriesShelf', () => {
  const counts = { 'it-term': 100, 'name-origin': 103, 'security-incident': 1, motion: 300 }

  it('shows all four series as tiles, each linking to its own page', () => {
    const wrapper = mount(SeriesShelf, { props: { counts }, global })
    const books = wrapper.findAll('.series-book')

    expect(books).toHaveLength(4)
    expect(books.map((b) => b.attributes('href'))).toEqual([
      '/article/it-term/',
      '/article/name-origin/',
      '/article/security-incident/',
      '/motion/',
    ])
    expect(books.map((b) => b.find('.series-book__title').text())).toEqual([
      'ITことば帖',
      'IT語源ものがたり',
      'セキュリティ事件簿',
      'CSSアニメ図鑑',
    ])
  })

  it('gives each tile its moving illustration, verb and count, and no kanji seal', () => {
    const wrapper = mount(SeriesShelf, { props: { counts }, global })
    const first = wrapper.findAll('.series-book')[0]
    const last = wrapper.findAll('.series-book')[3]

    expect(first.find('.series-book__motif svg').exists()).toBe(true)
    expect(first.find('.series-book__seal').exists()).toBe(false)
    expect(first.find('.series-book__verb').text()).toBe('調べる')
    expect(first.find('.series-book__count').text()).toBe('100語')
    expect(last.find('.series-book__count').text()).toBe('300本')
    for (const name of ['--series-color', '--series-tint', '--series-pop']) {
      expect(first.attributes('style')).toContain(name)
    }
  })

  it('hides the count while it is unknown instead of showing zero', () => {
    const wrapper = mount(SeriesShelf, { props: { counts: {} }, global })
    expect(wrapper.find('.series-book__count').exists()).toBe(false)
  })

  it('reacts to the pointer: tilt, a spotlight that follows, and a count-up on entry', () => {
    const source = read('app/components/SeriesShelf.vue')

    expect(source).toContain('usePointerTilt(')
    expect(source).toContain('@pointermove')
    expect(source).toContain('@pointerleave')
    expect(source).toContain('var(--tilt-x')
    expect(source).toContain('var(--spot-x')
    expect(source).toContain('countUpValue(')
    expect(source).toContain('data-reveal')
    expect(source).toContain("from '~/utils/courseTitle'")
  })

  it('respects reduced motion', () => {
    const source = read('app/components/SeriesShelf.vue')
    expect(source).toContain('prefers-reduced-motion: reduce')
  })
})

describe('SeriesCover', () => {
  it('opens a series page with its name as the only h1, the illustration and a character greeting', () => {
    const wrapper = mount(SeriesCover, { props: { segment: 'security-incident', count: 1 }, global })

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe('セキュリティ事件簿')
    expect(wrapper.find('.series-cover__motif svg').exists()).toBe(true)
    expect(wrapper.find('.series-cover__seal').exists()).toBe(false)
    expect(wrapper.find('.series-cover__en').text()).toBe('SECURITY CASES')
    expect(wrapper.find('.series-cover__count').text()).toContain('1件')
    expect(wrapper.find('.series-cover__greeting').text()).toBe('怖がるためではなく、備えるために読むのじゃ')
    expect(wrapper.find('.series-cover__speaker').attributes('src')).toBe('/character-icons/mesa_normal.png')
    expect(wrapper.find('.series-cover__speaker').attributes('alt')).toBe('メサニア')
  })

  it('floats decorative shapes behind the title and types the greeting in', () => {
    const wrapper = mount(SeriesCover, { props: { segment: 'it-term', count: 100 }, global })
    const shapes = wrapper.findAll('.series-cover__shape')

    expect(shapes.length).toBeGreaterThanOrEqual(3)
    expect(wrapper.find('.series-cover__shapes').attributes('aria-hidden')).toBe('true')

    const source = read('app/components/SeriesCover.vue')
    expect(source).toMatch(/@keyframes series-cover-type/)
    expect(source).toMatch(/@keyframes series-cover-drift/)
  })

  it('uses flat series colors and no photo hero', () => {
    const source = read('app/components/SeriesCover.vue')
    expect(source).not.toContain('background-image')
    expect(source).toContain('var(--series-tint)')
    expect(source).toContain('var(--series-color)')
    expect(source).toContain('var(--series-pop)')
  })
})

describe('HomeLatestList', () => {
  const articles = [
    { path: '/article/security-incident/order-tampering-stripe', title: 'Stripeの話', created_at: '2026-10-29' },
    { path: '/article/name-origin/adobe', title: 'Adobeの名前', created_at: '2026-07-07' },
  ]

  it('lists the newest articles as rows with a series icon instead of repeated thumbnails', () => {
    const wrapper = mount(HomeLatestList, { props: { articles }, global })
    const rows = wrapper.findAll('.latest-row')

    expect(rows).toHaveLength(2)
    expect(rows[0].attributes('href')).toBe('/article/security-incident/order-tampering-stripe')
    expect(rows[0].find('.latest-row__icon svg').exists()).toBe(true)
    expect(rows[0].find('.latest-row__seal').exists()).toBe(false)
    expect(rows[0].find('.latest-row__series').text()).toBe('セキュリティ事件簿')
    expect(rows[0].find('.latest-row__title').text()).toBe('Stripeの話')
    expect(rows[0].find('time').attributes('datetime')).toBe('2026-10-29')
    expect(rows[0].find('time').text()).toBe('2026年10月29日')
    expect(wrapper.find('img').exists()).toBe(false)
    // 漢字1字の印を出さない
    for (const el of wrapper.findAll('span')) {
      expect(el.text()).not.toMatch(KANJI_SEALS)
    }
  })

  it('slides in on scroll and nudges an arrow on hover', () => {
    const source = read('app/components/HomeLatestList.vue')

    expect(source).toContain('data-reveal')
    expect(source).toContain('--reveal-delay')
    expect(source).toContain('latest-row__arrow')
  })
})
