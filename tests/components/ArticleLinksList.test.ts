import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ArticleLinksList from '../../app/components/ArticleLinksList.vue'

// 2026-11 改装: 連載一覧（/article）は、ホバーで背景が切り替わる横長カードをやめ、
// トップと同じ本棚（SeriesShelf）を見出し付きで見せるだけのページにした。

// 本物の useSeriesCounts は computed を返すので、モックも ref で返す
vi.mock('~/composables/useSeriesCounts', async () => {
  const { ref } = await import('vue')
  return {
    useSeriesCounts: () =>
      ref({ 'it-term': 100, 'name-origin': 103, 'security-incident': 1, motion: 300 }),
  }
})

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to'],
}

const BreadcrumbStub = {
  template: '<nav class="breadcrumb" />',
}

const AboutSectionHeadingStub = {
  template: '<div class="about-section-heading"><h1>{{ jaTitle }}</h1><span>{{ enTitle }}</span></div>',
  props: ['jaTitle', 'enTitle', 'headingLevel'],
}

describe('ArticleLinksList', () => {
  let wrapper: any

  afterEach(() => {
    if (wrapper) wrapper.unmount()
  })

  const mountComponent = (props = {}) =>
    mount(ArticleLinksList, {
      props: { type: 'article', ...props },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
          Breadcrumb: BreadcrumbStub,
          AboutSectionHeading: AboutSectionHeadingStub,
        },
      },
    })

  it('見出し「連載一覧」とパンくずを出す', () => {
    wrapper = mountComponent()

    expect(wrapper.find('.breadcrumb').exists()).toBe(true)
    expect(wrapper.find('.about-section-heading').text()).toContain('連載一覧')
    expect(wrapper.find('.about-section-heading').text()).toContain('SERIES')
  })

  it('4つの連載すべてにリンクする（ギャラリーだけ /motion/ に住む）', () => {
    wrapper = mountComponent()
    const hrefs = wrapper.findAll('a[href]').map((l: any) => l.attributes('href'))

    expect(hrefs).toEqual([
      '/article/it-term/',
      '/article/name-origin/',
      '/article/security-incident/',
      '/motion/',
    ])
  })

  it('連載の説明文と本数を出す', () => {
    wrapper = mountComponent()
    const text = wrapper.text()

    expect(text).toContain('身近なIT用語やサービス名の由来を')
    expect(text).toContain('100語')
    expect(text).toContain('103話')
    expect(text).toContain('1件')
    expect(text).toContain('300本')
  })

  it('ul > li 構造で、準備中バッジや写真は出さない', () => {
    wrapper = mountComponent()

    expect(wrapper.find('ul').findAll('li')).toHaveLength(4)
    expect(wrapper.text()).not.toContain('準備中')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.topic-preview').exists()).toBe(false)
  })
})
