import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { existsSync, readFileSync } from 'node:fs'
import HomeHeroSection from '../../app/components/HomeHeroSection.vue'
import { starterDialogues } from '../../app/utils/starterDialogues'

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to'],
}
const read = (path: string) => readFileSync(path, 'utf8')

// 2026-11-12: ヒーロー下の「用語が流れる帯」をやめた（ユーザーの指示）。
// 代わりに「まずはここから」を、話題を選ぶと記事の導入会話が現れる作りにして、ヒーローの直下に置く。
describe('starter dialogues (data)', () => {
  it('offers three starter articles, each with a short opening conversation', () => {
    expect(starterDialogues.map((d) => d.path)).toEqual([
      '/article/it-term/cloud',
      '/article/it-term/password',
      '/article/it-term/api',
    ])
    for (const dialogue of starterDialogues) {
      expect(dialogue.title, dialogue.path).toBeTruthy()
      expect(dialogue.description, dialogue.path).toBeTruthy()
      expect(dialogue.lines.length, dialogue.path).toBeGreaterThanOrEqual(2)
      expect(dialogue.lines.length, dialogue.path).toBeLessThanOrEqual(4)
      // ユイの疑問から始まり、話し手が交互に替わる
      expect(dialogue.lines[0].who).toBe('yui2')
      dialogue.lines.forEach((line, i) => {
        expect(['yui2', 'mesa']).toContain(line.who)
        if (i > 0) expect(line.who, `${dialogue.path} line ${i}`).not.toBe(dialogue.lines[i - 1].who)
        expect(existsSync(`public/character-icons/${line.who}_${line.emotion}.png`), `${line.who}_${line.emotion}`).toBe(true)
      })
    }
  })

  it('quotes the articles word for word, so the preview never drifts from the real text', () => {
    for (const dialogue of starterDialogues) {
      const article = read(`content${dialogue.path}.md`)
      for (const line of dialogue.lines) {
        expect(article, `${dialogue.path}: ${line.text.slice(0, 20)}…`).toContain(line.text)
      }
    }
  })
})

describe('starter dialogues (home)', () => {
  beforeEach(() => {
    vi.stubGlobal('useProgress', () => ({
      getReadCount: { value: 0 },
      getRecentlyRead: () => [],
    }))
  })

  const mountHero = () =>
    mount(HomeHeroSection, {
      global: { stubs: { NuxtLink: NuxtLinkStub, AboutSectionHeading: true } },
    })

  it('shows three topic buttons and opens the first conversation', () => {
    const wrapper = mountHero()
    const topics = wrapper.findAll('.recommend-section .card')

    expect(topics).toHaveLength(3)
    expect(topics.map((t) => t.element.tagName)).toEqual(['BUTTON', 'BUTTON', 'BUTTON'])
    expect(topics.map((t) => t.attributes('aria-pressed'))).toEqual(['true', 'false', 'false'])

    const lines = wrapper.findAll('.starter-line')
    expect(lines).toHaveLength(starterDialogues[0].lines.length)
    expect(lines[0].find('p').text()).toBe(starterDialogues[0].lines[0].text)
    expect(lines[0].find('img').attributes('alt')).toBe('ユイ')
    expect(lines[1].find('img').attributes('alt')).toBe('メサニア')
    expect(wrapper.find('.starter-chat__cta').attributes('href')).toBe('/article/it-term/cloud')
  })

  it('switches the conversation and the link when another topic is chosen', async () => {
    const wrapper = mountHero()
    const topics = wrapper.findAll('.recommend-section .card')

    await topics[2].trigger('click')

    expect(wrapper.findAll('.recommend-section .card').map((t) => t.attributes('aria-pressed'))).toEqual(['false', 'false', 'true'])
    expect(wrapper.find('.starter-line p').text()).toBe(starterDialogues[2].lines[0].text)
    expect(wrapper.find('.starter-chat__cta').attributes('href')).toBe('/article/it-term/api')
  })

  it('lets the lines appear one after another, replaying when the topic changes', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toMatch(/class="starter-chat__body"[^>]*:key="activeIndex"/)
    expect(hero).toMatch(/@keyframes starter-line-in/)
    expect(hero).toContain("'--i': index")
    expect(hero).toContain("from '~/utils/starterDialogues'")
  })
})

describe('home page without the word marquee', () => {
  it('drops the marquee and its component', () => {
    expect(read('app/pages/tech/index.vue')).not.toContain('TermMarquee')
    expect(read('app/pages/tech/index.vue')).not.toContain('marqueeWords')
    expect(existsSync('app/components/TermMarquee.vue')).toBe(false)
  })

  it('orders the page: hero, starter conversation, then whatever the page slots in (the series)', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toMatch(/role="banner"[\s\S]*<section class="recommend-section[\s\S]*<\/section>\s*<slot \/>/)
  })
})
