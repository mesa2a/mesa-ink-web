import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import ArticleNextReads from '../../app/components/ArticleNextReads.vue'
import ArticleShare from '../../app/components/ArticleShare.vue'

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to'],
}
const global = { stubs: { NuxtLink: NuxtLinkStub } }
const read = (path: string) => readFileSync(path, 'utf8')

// 2026-11-12: 100万PVを目指す設計。
// 検索から来た人が1記事で帰らないよう、記事の終わりに「次に読む」とシェアを置く。
describe('ArticleNextReads', () => {
  const articles = ['wifi', 'router', 'password', 'cookie', 'two-factor'].map((slug) => ({
    path: `/article/it-term/${slug}`,
    title: `${slug} の記事`,
    blog_tags: ['IT用語'],
  }))

  it('recommends three more articles from the same series, never the current one', () => {
    const wrapper = mount(ArticleNextReads, {
      props: { currentPath: '/article/it-term/wifi', articles },
      global,
    })
    const cards = wrapper.findAll('.next-read')

    expect(wrapper.find('h2').text()).toBe('次に読む')
    expect(cards).toHaveLength(3)
    expect(cards.map((c) => c.attributes('href'))).toEqual([
      '/article/it-term/router',
      '/article/it-term/password',
      '/article/it-term/cookie',
    ])
    expect(cards[0].find('.next-read__title').text()).toBe('router の記事')
    expect(cards[0].find('.next-read__number').text()).toBe('01')
  })

  it('offers the way back to the whole series, in the series color', () => {
    const wrapper = mount(ArticleNextReads, {
      props: { currentPath: '/article/it-term/wifi', articles },
      global,
    })
    const more = wrapper.find('.next-reads__more')

    expect(more.attributes('href')).toBe('/article/it-term/')
    expect(more.text()).toContain('ITことば帖')
    expect(more.text()).toContain('5語')
    expect(wrapper.attributes('style')).toContain('--series-color')
  })

  it('renders nothing when there is nothing else to read', () => {
    const wrapper = mount(ArticleNextReads, {
      props: { currentPath: '/article/it-term/wifi', articles: [articles[0]] },
      global,
    })

    expect(wrapper.find('.next-read').exists()).toBe(false)
    expect(wrapper.find('h2').exists()).toBe(false)
  })

  it('reveals on scroll and lifts on hover', () => {
    const source = read('app/components/ArticleNextReads.vue')

    expect(source).toContain('pickRelatedArticles(')
    expect(source).toContain('data-reveal')
    expect(source).toContain('useReveal(')
    expect(source).toContain('box-shadow: var(--shadow-lift)')
  })
})

describe('ArticleShare', () => {
  const props = { title: 'APIって何？', url: 'https://mesa.ink/article/it-term/api' }

  it('shares to X and LINE with the title and url encoded, in a new tab', () => {
    const wrapper = mount(ArticleShare, { props })
    const x = wrapper.find('.article-share__link--x')
    const line = wrapper.find('.article-share__link--line')

    expect(x.attributes('href')).toBe(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent('APIって何？ | めされよ！')}&url=${encodeURIComponent(props.url)}`
    )
    expect(line.attributes('href')).toBe(
      `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(props.url)}`
    )
    for (const link of [x, line]) {
      expect(link.attributes('target')).toBe('_blank')
      expect(link.attributes('rel')).toBe('noopener noreferrer')
      expect(link.attributes('aria-label')).toBeTruthy()
    }
  })

  it('has a copy button that reports back to screen readers', () => {
    const wrapper = mount(ArticleShare, { props })
    const copy = wrapper.find('.article-share__link--copy')

    expect(copy.element.tagName).toBe('BUTTON')
    expect(copy.attributes('aria-label')).toBe('この記事のURLをコピー')
    expect(wrapper.find('[role="status"]').exists()).toBe(true)
  })
})

describe('article page: built to keep readers reading', () => {
  const page = read('app/pages/[type]/[category]/[slug].vue')

  it('opens with a summary of what the article answers', () => {
    expect(page).toContain('class="article-lead"')
    expect(page).toContain('この記事でわかること')
    expect(page).toContain('{{ articleData.description }}')
    expect(page).toMatch(/<div v-if="articleData\.description" class="article-lead"/)
  })

  it('ends with share buttons and the next reads, before the prev/next pager', () => {
    const share = page.indexOf('<ArticleShare')
    const next = page.indexOf('<LazyArticleNextReads')
    const pager = page.indexOf('<LazyArticlePagination')

    expect(share).toBeGreaterThan(0)
    expect(next).toBeGreaterThan(share)
    expect(pager).toBeGreaterThan(next)
  })

  it('loads the same-series list once per series with only the fields it needs', () => {
    expect(page).toMatch(/`series-list-\$\{type\}-\$\{category\}`/)
    expect(page).toMatch(/\.select\('path', 'title', 'blog_tags', 'created_at'\)/)
    expect(page).toContain(".where('isArchived', '=', false)")
  })
})

describe('first paint and search snippets', () => {
  it('ships the home hero as a real, top-priority image instead of a css background', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toMatch(/<img[^>]*class="hero-bg__img"[^>]*>/)
    const img = hero.match(/<img[^>]*class="hero-bg__img"[^>]*>/)?.[0] ?? ''
    expect(img).toContain('src="/hero.webp"')
    expect(img).toContain('fetchpriority="high"')
    expect(img).toContain('alt=""')
    expect(img).toMatch(/width="\d+"/)
    expect(img).toMatch(/height="\d+"/)
    expect(hero).not.toContain("background-image: url('/hero.webp')")
    expect(hero).toContain('object-fit: cover')
  })

  it('does not download a font family nothing uses', () => {
    expect(read('nuxt.config.ts')).not.toContain('Caveat')
  })

  it('uses the real share image and real descriptions, not placeholders', () => {
    const home = read('app/pages/tech/index.vue')
    const category = read('app/pages/[type]/[category]/index.vue')

    expect(home).not.toContain('blog/test/')
    expect(home).toContain('https://mesa.ink/ogp.webp')
    expect(category).toContain('descriptionMap')
    expect(category).not.toContain('に関する記事一覧ページです')
  })
})
