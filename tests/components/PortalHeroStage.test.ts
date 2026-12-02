import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import PortalHeroStage from '../../app/components/PortalHeroStage.vue'

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to'],
}

const sampleTools = [
  { path: '/ro/tool/enchant', title: 'エンチャント支援', description: '装備とエンチャント検索' },
  { path: '/ro/tool/monster-map', title: 'モンスターMAP検索', description: '狩場検索' },
]

const sampleTechArticles = [
  { path: '/article/it-term/dns', title: 'DNSとは？', created_at: '2026-11-28' },
]

const sampleRoArticles = [
  { path: '/ro/blog/2026-06-08', title: 'エンチャント支援ツールを作りました', created_at: '2026-06-08' },
]

describe('PortalHeroStage (original mesa.ink bookmark dock & fan deck)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }))
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders original Japanese bookmark dock, brand logo, and real IT/RO visuals without imitated UI chrome', () => {
    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: sampleTechArticles,
        latestRoArticles: sampleRoArticles,
        publicTools: sampleTools,
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const root = wrapper.find('[data-portal-stage]')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-scene')).toBe('portal')
    expect(root.attributes('data-focus')).toBe('split')
    expect(root.attributes('data-mood')).toBeUndefined()

    // 参考サイトに似ていた記号（Day/Dusk切替・立体キューブ・ブロックカーソル）が撤去されていること
    expect(wrapper.find('[data-mood-toggle]').exists()).toBe(false)
    expect(wrapper.find('[data-motion-cube]').exists()).toBe(false)

    const html = wrapper.html()
    expect(html).not.toContain('▮')
    expect(html).toContain('/logo_touka.webp')
    expect(html).toContain('/hero.webp')
    expect(html).toContain('/top-hero-desk.mp4')
    expect(html).toContain('/top-hero-desk-poster.webp')

    const navTabs = wrapper.findAll('[data-scene-nav]')
    expect(navTabs.map(t => t.text().trim())).toEqual([
      '玄関',
      'IT解説',
      '動き図鑑',
      'らぐなろく',
      '案内',
    ])

    expect(wrapper.find('[data-baton-swap]').exists()).toBe(true)
    const slider = wrapper.find('[role="slider"]')
    expect(slider.exists()).toBe(true)
    expect(slider.attributes('aria-valuemin')).toBe('0')
    expect(slider.attributes('aria-valuemax')).toBe('100')
  })

  it('switches scenes, unfolds the washi motion fan deck, swaps baton, and handles slider keys', async () => {
    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: sampleTechArticles,
        latestRoArticles: sampleRoArticles,
        publicTools: sampleTools,
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const root = wrapper.find('[data-portal-stage]')

    // IT解説
    await wrapper.find('[data-scene-nav="tech"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-focus')).toBe('tech')
    expect(wrapper.html()).toContain('/character-icons/mesa_')
    const techLinks = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(techLinks).toContain('/tech')
    expect(techLinks).toContain('/article/it-term/dns')

    // バトン交代でらぐなろくへ
    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-focus')).toBe('ro')
    expect(wrapper.html()).toContain('/chara-icon/sticker-bust-display/cd_')
    const roLinks = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(roLinks).toContain('/ro')
    expect(roLinks).toContain('/ro/tool/enchant')
    expect(roLinks).toContain('/ro/blog/2026-06-08')

    // 動き図鑑: 和紙見本帳をクリックして扇状に展開
    await wrapper.find('[data-scene-nav="motion"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('motion')
    const fan = wrapper.find('[data-motion-fan]')
    expect(fan.exists()).toBe(true)
    expect(fan.attributes('data-fan-open')).toBe('false')
    await fan.trigger('click')
    expect(fan.attributes('data-fan-open')).toBe('true')
    expect(wrapper.findAll('a').map(a => a.attributes('href'))).toContain('/motion/')

    // 案内
    await wrapper.find('[data-scene-nav="about"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('about')
    expect(wrapper.findAll('a').map(a => a.attributes('href'))).toContain('/about')

    // スライダーキー操作
    const slider = wrapper.find('[role="slider"]')
    await slider.trigger('keydown', { key: 'ArrowRight' })
    await slider.trigger('keydown', { key: 'ArrowRight' })
    expect(root.attributes('data-focus')).toBe('ro')
  })

  it('respects prefers-reduced-motion and disables video autoplay', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }))
    )

    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: sampleTechArticles,
        latestRoArticles: sampleRoArticles,
        publicTools: sampleTools,
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const root = wrapper.find('[data-portal-stage]')
    expect(root.attributes('data-reduced-motion')).toBe('true')
    const video = wrapper.find('video')
    expect(video.exists()).toBe(true)
    expect(video.attributes('autoplay')).toBeUndefined()
  })

  it('tracks scene transition direction, baton glyph rotation, and bookmark dock slider on interaction', async () => {
    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: sampleTechArticles,
        latestRoArticles: sampleRoArticles,
        publicTools: sampleTools,
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const root = wrapper.find('[data-portal-stage]')
    expect(root.attributes('data-transition')).toBe('instant')
    expect(wrapper.find('[data-dock-slider]').exists()).toBe(true)

    await wrapper.find('[data-scene-nav="tech"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')

    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-transition')).toBe('from-left')
    const glyph = wrapper.find('[data-baton-glyph]')
    expect(glyph.exists()).toBe(true)
    expect(glyph.attributes('style')).toContain('rotate(180deg)')

    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')
    expect(glyph.attributes('style')).toContain('rotate(360deg)')

    await wrapper.find('[data-scene-nav="motion"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('motion')
    expect(root.attributes('data-transition')).toBe('bloom')
  })

  it('keeps both fan cover and spread cards mounted for smooth open and close folding transitions', async () => {
    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: sampleTechArticles,
        latestRoArticles: sampleRoArticles,
        publicTools: sampleTools,
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    await wrapper.find('[data-scene-nav="motion"]').trigger('click')
    const fan = wrapper.find('[data-motion-fan]')
    const cover = fan.find('.fan-cover')
    const spread = fan.find('.fan-spread')
    const cta = fan.find('.fan-card--cta')

    expect(fan.attributes('data-fan-open')).toBe('false')
    expect(cover.exists()).toBe(true)
    expect(spread.exists()).toBe(true)
    expect(cover.attributes('aria-hidden')).toBe('false')
    expect(spread.attributes('aria-hidden')).toBe('true')
    expect(cta.attributes('tabindex')).toBe('-1')

    await fan.trigger('click')
    expect(fan.attributes('data-fan-open')).toBe('true')
    expect(cover.attributes('aria-hidden')).toBe('true')
    expect(spread.attributes('aria-hidden')).toBe('false')
    expect(cta.attributes('tabindex')).toBe('0')

    await fan.find('.fan-close-btn').trigger('click')
    expect(fan.attributes('data-fan-open')).toBe('false')
    expect(cover.attributes('aria-hidden')).toBe('false')
    expect(spread.attributes('aria-hidden')).toBe('true')
    expect(cta.attributes('tabindex')).toBe('-1')
  })

  it('keeps scene transition instant when prefers-reduced-motion is enabled', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }))
    )

    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: sampleTechArticles,
        latestRoArticles: sampleRoArticles,
        publicTools: sampleTools,
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const root = wrapper.find('[data-portal-stage]')
    await wrapper.find('[data-scene-nav="tech"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('instant')
  })
})
