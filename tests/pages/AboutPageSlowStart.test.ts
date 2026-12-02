import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import AboutPage from '../../app/pages/about.vue'

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to']
}

const aboutVueSource = readFileSync('app/pages/about.vue', 'utf-8')

const cssBlockFor = (selector: string) => {
  const start = aboutVueSource.indexOf(`${selector} {`)
  const end = aboutVueSource.indexOf('\n}', start)
  return start >= 0 && end >= 0 ? aboutVueSource.slice(start, end + 2) : ''
}

const mountAbout = () => mount(AboutPage, {
  global: {
    stubs: {
      NuxtLink: NuxtLinkStub
    }
  }
})

describe('about page slow-start inspired design', () => {
  it('renders a visual key art hero without the floating section navigation', () => {
    const wrapper = mountAbout()

    expect(wrapper.find('.about-slow-start-page').exists()).toBe(true)
    expect(wrapper.find('.about-kv.about-kv--extended').exists()).toBe(true)
    expect(wrapper.find('.about-kv__visual').attributes('src')).toBe('/about/about-hero-duo-4x5.png')
    expect(wrapper.find('.about-side-nav').exists()).toBe(false)
    expect(wrapper.find('.about-kv__slogan').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('しあわせは、ゆっくりはじまる。')
  })

  it('keeps the first view focused on key art and moves link cards into the information band', () => {
    const wrapper = mountAbout()

    expect(wrapper.find('.about-kv .about-kv-card').exists()).toBe(false)
    expect(wrapper.find('#about-news .about-information-links').exists()).toBe(true)
    expect(wrapper.findAll('#about-news .about-kv-card')).toHaveLength(3)
  })

  it('frames the portrait hero art from the top so the characters stay visible', () => {
    const visualBlock = cssBlockFor('.about-kv__visual')
    const logoBlock = cssBlockFor('.about-kv__logo')

    expect(visualBlock).toContain('object-fit: cover')
    expect(visualBlock).toContain('object-position: center top')
    expect(logoBlock).toContain('top: 52svh')
  })

  it('keeps the reference-site section rhythm without replacing this blog identity', () => {
    const wrapper = mountAbout()

    expect(wrapper.find('#about-news').exists()).toBe(true)
    expect(wrapper.find('#about-story').exists()).toBe(true)
    expect(wrapper.find('#about-characters').exists()).toBe(true)
    expect(wrapper.find('#about-courses').exists()).toBe(true)
    expect(wrapper.findAll('.about-section-title').map((heading) => heading.text())).toEqual([
      expect.stringContaining('News'),
      expect.stringContaining('Features'),
      expect.stringContaining('How to Read'),
      expect.stringContaining('Character'),
      expect.stringContaining('Topics'),
      expect.stringContaining('Roadmap'),
      expect.stringContaining('About')
    ])
  })

  it('preserves the original about-page information set', () => {
    const text = mountAbout().text()

    // 統計数字ブロック（公開記事数など）はユーザー要望で削除済み
    expect(text).not.toContain('公開記事')
    expect(text).toContain('キャラクターの対話形式')
    expect(text).toContain('日常で出会うIT用語')
    expect(text).toContain('セキュリティの用語')
    expect(text).toContain('プログラミング用語')
    expect(text).toContain('比較で理解するIT用語')
    expect(text).toContain('テーマ別に探す')
    expect(text).toContain('運営・制作について')
  })

  it('keeps the operator profile content in the About Us section', () => {
    const profile = mountAbout().find('#about-profile .about-profile-card')

    expect(profile.find('.about-profile-avatar img').attributes('src')).toBe('/special_f-mesa.png')
    expect(profile.text()).toContain('メサニア')
    expect(profile.text()).toContain('学びはマラソンではなく、散歩でもいい')
    expect(profile.text()).toContain('伴走者でありたい')
    expect(profile.find('.about-footer-link-list').exists()).toBe(false)
    expect(profile.text()).not.toContain('トップページ')
    expect(profile.text()).not.toContain('利用規約とプライバシー')
  })

  it('renders news as compact official-style rows with category labels', () => {
    const wrapper = mountAbout()
    const firstNews = wrapper.find('#about-news .about-news-card')

    expect(firstNews.find('.about-news-card__thumb').exists()).toBe(true)
    expect(firstNews.find('.about-news-card__category').text()).toBe('Update')
    expect(wrapper.findAll('#about-news .about-news-card')).toHaveLength(3)
  })

  it('shows characters as a simple official-style introduction list', () => {
    const wrapper = mountAbout()

    expect(wrapper.find('#about-characters .about-character-list').exists()).toBe(true)
    expect(wrapper.findAll('#about-characters .about-character-tile')).toHaveLength(2)
    expect(wrapper.findAll('#about-characters .about-character-roster-card')).toHaveLength(0)
    expect(wrapper.find('#about-characters .about-character-keyvisual').exists()).toBe(false)
    expect(wrapper.findAll('#about-characters .about-character-card')).toHaveLength(0)
    expect(wrapper.findAll('#about-characters .about-character-points')).toHaveLength(0)
  })

  it('introduces the characters without repeating role descriptions', () => {
    const characterText = mountAbout().find('#about-characters').text()

    expect(characterText).toContain('ふたりの会話で、IT用語を身近な例に置きかえます。')
    expect(characterText).toContain('むずかしい言葉を、やさしい説明に直す案内役です。')
    expect(characterText).toContain('読者の代わりに「それって何？」と聞いてくれる学び役です。')
    expect(characterText).not.toContain('メサニアは言葉をほどく案内役。ユイは読者の代わりに「それって何？」と聞いてくれる学び役。')
    expect(characterText).not.toContain('メサニアは説明する人。ユイは質問する人。')
    expect(characterText).not.toContain('読者と同じ目線で質問します')
    expect(characterText).not.toContain('学びの道筋を照らしてくれる')
  })

  it('keeps the story section concise without extra step UI', () => {
    const wrapper = mountAbout()

    expect(wrapper.find('#about-story .about-story-episode-list').exists()).toBe(false)
    expect(wrapper.find('#about-story .about-story-step-pager').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('STEP.01')
    expect(wrapper.text()).not.toContain('読み方の流れ')
    expect(wrapper.find('#about-story .about-story-step-mark').exists()).toBe(false)
  })

  it('explains the article reading flow in plain reader-facing words', () => {
    const storyCopy = mountAbout().find('#about-story .about-story-copy').text()

    expect(storyCopy).toContain('1記事は、こんな流れで読めます')
    expect(storyCopy).toContain('まずは、その言葉を見かける場面から始めます。')
    expect(storyCopy).toContain('メサニアとユイの会話で意味をゆっくり確認。')
    expect(storyCopy).toContain('「つまりこういうことか」と思い出せる形にします。')
    expect(storyCopy).not.toContain('1記事のなかで進む、3つのステップ')
    expect(storyCopy).not.toContain('同じリズムで進みます')
    expect(storyCopy).not.toContain('自然と腑に落ちる')
  })

  it('keeps the story band focused without extra guide cards', () => {
    const wrapper = mountAbout()

    expect(wrapper.find('#about-story .about-story-ghost').exists()).toBe(false)
    expect(wrapper.find('#about-story .about-story-guide-strip').exists()).toBe(false)
    expect(wrapper.findAll('#about-story .about-story-guide-link')).toHaveLength(0)
    expect(wrapper.find('#about-story').text()).not.toContain('サイトの特徴')
    expect(wrapper.find('#about-story').text()).not.toContain('読みやすさのこだわり')
    expect(wrapper.find('#about-story').text()).not.toContain('案内役')
    expect(wrapper.find('#about-story').text()).not.toContain('テーマ別に探す')
  })

  it('does not show Slow Start wording in the about page copy', () => {
    const text = mountAbout().text()

    expect(text).not.toMatch(/Slow Start|SLOW LEARNING START|スロウスタート/)
    expect(text).toContain('よく聞くIT用語を、会話と身近な例で。')
    expect(text).toContain('Clear Words')
    expect(text).not.toContain('IT WORDS GUIDE')
  })

  it('does not include floating section navigation styles', () => {
    expect(aboutVueSource).not.toContain('about-side-nav')
    expect(aboutVueSource).not.toContain('is-side-nav-visible')
    expect(aboutVueSource).not.toContain('sideNavVisible')
  })

  it('adds reference-style wavy underlines to section headings', () => {
    expect(cssBlockFor('.about-section-title h2::after')).toContain('repeating-radial-gradient')
    expect(cssBlockFor('.about-section-title--light h2::after')).toContain('rgba(255, 255, 255')
  })

  it('uses simple dot and gradient backgrounds for decorative section bands', () => {
    const decorativeBackgroundBlocks = [
      '.about-section--story',
      '.about-section--roadmap',
      '.about-finale'
    ].map(cssBlockFor)

    expect(decorativeBackgroundBlocks.every((block) => block.includes('radial-gradient') || block.includes('linear-gradient'))).toBe(true)
    expect(decorativeBackgroundBlocks.join('\n')).not.toContain('url("/about/')
  })

  it('keeps the finale call to action compact and readable', () => {
    expect(cssBlockFor('.about-finale__inner')).toContain('display: grid')
    expect(cssBlockFor('.about-finale span')).toContain('font-size: clamp(0.78rem, 1.2vw, 0.95rem)')
    expect(cssBlockFor('.about-finale span')).toContain('letter-spacing: 0.16em')
    expect(cssBlockFor('.about-finale h2')).toContain('max-width: 18em')
    expect(cssBlockFor('.about-finale h2')).toContain('-webkit-text-stroke: 0')
  })
})
