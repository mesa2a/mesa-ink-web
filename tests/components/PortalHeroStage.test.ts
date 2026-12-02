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

describe('PortalHeroStage (4-scene unified portal & continuous slider/scroll sync)', () => {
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
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('renders 4-scene bookmark dock, world entry cards, brand visuals, and no imitated/floating chrome', () => {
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
    expect(root.attributes('data-transition')).toBe('instant')
    expect(root.attributes('data-mood')).toBeUndefined()

    // 参考サイトに似ていた記号やポータルから浮いていたファン見本帳が撤去されていること
    expect(wrapper.find('[data-mood-toggle]').exists()).toBe(false)
    expect(wrapper.find('[data-motion-cube]').exists()).toBe(false)
    expect(wrapper.find('[data-motion-fan]').exists()).toBe(false)

    const html = wrapper.html()
    expect(html).not.toContain('▮')
    expect(html).toContain('/logo.webp')
    expect(html).not.toContain('/logo_touka.webp')
    expect(html).toContain('/hero.webp')
    expect(html).toContain('/top-hero-desk.mp4')
    expect(html).toContain('/top-hero-desk-poster.webp')

    expect(wrapper.find('[data-motion-toggle]').exists()).toBe(false)

    const navTabs = wrapper.findAll('[data-scene-nav]')
    expect(navTabs.map(t => t.text().trim())).toEqual([
      'IT解説',
      '玄関',
      'らぐなろく',
      '案内',
    ])

    expect(wrapper.find('[data-dock-slider]').exists()).toBe(true)
    expect(wrapper.find('[data-baton-swap]').exists()).toBe(true)
    expect(wrapper.find('[data-world-card="tech"]').exists()).toBe(true)
    expect(wrapper.find('[data-world-card="ro"]').exists()).toBe(true)

    const slider = wrapper.find('[role="slider"]')
    expect(slider.exists()).toBe(true)
    expect(slider.attributes('aria-valuemin')).toBe('0')
    expect(slider.attributes('aria-valuemax')).toBe('100')
  })

  it('switches scenes via world cards, baton swap, integrated motion preview, and RO tool cards', async () => {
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

    // 玄関のIT側カードクリックで IT解説へ
    await wrapper.find('[data-world-card="tech"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-focus')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')
    expect(wrapper.html()).toContain('/character-icons/mesa_')

    // IT解説内にCSSアニメ図鑑プレビューが自然統合されていること
    const motionPreview = wrapper.find('[data-motion-preview]')
    expect(motionPreview.exists()).toBe(true)
    expect(motionPreview.attributes('href')).toBe('/motion/')

    const techLinks = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(techLinks).toContain('/tech')
    expect(techLinks).toContain('/article/it-term/dns')

    // バトン交代でらぐなろくへ
    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-focus')).toBe('ro')
    expect(root.attributes('data-transition')).toBe('from-left')
    const glyph = wrapper.find('[data-baton-glyph]')
    expect(glyph.exists()).toBe(true)
    expect(glyph.attributes('style')).toContain('rotate(180deg)')
    expect(wrapper.html()).toContain('/chara-icon/sticker-bust-display/cd_')
    expect(wrapper.html()).toContain('/logo2.webp')
    expect(wrapper.text()).toContain('装備とエンチャント検索')
    const roLinks = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(roLinks).toContain('/ro')
    expect(roLinks).toContain('/ro/tool/enchant')
    expect(roLinks).toContain('/ro/blog/2026-06-08')

    // もう一度バトン交代で IT解説へ
    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')
    expect(glyph.attributes('style')).toContain('rotate(360deg)')

    // 案内タブ
    await wrapper.find('[data-scene-nav="about"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('about')
    expect(root.attributes('data-transition')).toBe('bloom')
    expect(wrapper.findAll('a').map(a => a.attributes('href'))).toContain('/about')
  })

  it('syncs displayed scene and transition animation on slider keys, pointer drag, and wheel scroll', async () => {
    vi.useFakeTimers()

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
    const slider = wrapper.find('[role="slider"]')

    // スライダーキー操作で表示シーンもアニメーション切替されること
    await slider.trigger('keydown', { key: 'ArrowRight' })
    await slider.trigger('keydown', { key: 'ArrowRight' })
    expect(root.attributes('data-focus')).toBe('ro')
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-transition')).toBe('from-left')

    await slider.trigger('keydown', { key: 'ArrowLeft' })
    await slider.trigger('keydown', { key: 'ArrowLeft' })
    expect(root.attributes('data-scene')).toBe('portal')
    expect(root.attributes('data-transition')).toBe('bloom')

    await slider.trigger('keydown', { key: 'ArrowLeft' })
    await slider.trigger('keydown', { key: 'ArrowLeft' })
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')

    // ポインタードラッグでリアルタイムに表示シーンが切り替わること
    vi.spyOn(root.element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 1000,
      height: 600,
      right: 1000,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    })

    await slider.trigger('pointerdown', { pointerId: 1 })
    await root.trigger('pointermove', { clientX: 150, clientY: 300 })
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-transition')).toBe('from-left')

    await root.trigger('pointermove', { clientX: 850, clientY: 300 })
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')

    window.dispatchEvent(new Event('pointerup'))

    // 玄関へ戻し、マウスホイールスクロールでシーンがアニメーション遷移すること
    await wrapper.find('[data-scene-nav="portal"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('portal')

    await root.trigger('wheel', { deltaY: 120, deltaX: 0 })
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-transition')).toBe('from-left')

    vi.advanceTimersByTime(450)
    await root.trigger('wheel', { deltaY: -120, deltaX: 0 })
    expect(root.attributes('data-scene')).toBe('portal')
    expect(root.attributes('data-transition')).toBe('bloom')

    vi.advanceTimersByTime(450)
    await root.trigger('wheel', { deltaY: -120, deltaX: 0 })
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')
  })

  it('animates user-triggered transitions even under prefers-reduced-motion and provides a full-motion toggle', async () => {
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

    await wrapper.find('[data-scene-nav="tech"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')

    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-transition')).toBe('from-left')
    expect(wrapper.find('[data-baton-glyph]').attributes('style')).toContain('rotate(180deg)')

    const motionToggle = wrapper.find('[data-motion-toggle]')
    expect(motionToggle.exists()).toBe(true)
    await motionToggle.trigger('click')
    expect(root.attributes('data-reduced-motion')).toBe('false')
    await motionToggle.trigger('click')
    expect(root.attributes('data-reduced-motion')).toBe('true')
  })
})
