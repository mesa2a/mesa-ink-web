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

describe('PortalHeroStage (minimal high-interaction dual-world banter portal)', () => {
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

  it('renders a clean minimal portal with 2 worlds, direct character speech bubbles (no duplicate icon avatars), 1-click CTAs, and minimal corner toggles', () => {
    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: sampleTechArticles,
        latestRoArticles: sampleRoArticles,
        publicTools: [],
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const root = wrapper.find('[data-portal-stage]')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-focus')).toBe('split')
    expect(root.attributes('data-reduced-motion')).toBe('false')

    // 重複していた旧要素（3D本・下部4タブ・小アイコンチャット・プレビューカード・交代ピル）が撤去されていること
    expect(wrapper.find('[data-grimoire]').exists()).toBe(false)
    expect(wrapper.find('[data-dock-slider]').exists()).toBe(false)
    expect(wrapper.findAll('[data-scene-nav]')).toHaveLength(0)
    expect(wrapper.find('[data-baton-swap]').exists()).toBe(false)
    expect(wrapper.find('[data-world-card]').exists()).toBe(false)
    expect(wrapper.find('.portal-actor__avatar').exists()).toBe(false)

    // 2世界ビジュアルとカラーロゴが揃っていること
    const html = wrapper.html()
    expect(html).toContain('/logo.webp')
    expect(html).toContain('/hero.webp')
    expect(html).toContain('/top-hero-desk.mp4')
    expect(html).toContain('/top-hero-desk-poster.webp')

    // 最小限のコントロール（音・演出トグル＋中央境界スライダー）
    expect(wrapper.find('[data-motion-toggle]').exists()).toBe(true)
    const soundToggle = wrapper.find('[data-sound-toggle]')
    expect(soundToggle.exists()).toBe(true)
    expect(soundToggle.attributes('aria-pressed')).toBe('false')

    const slider = wrapper.find('[role="slider"]')
    expect(slider.exists()).toBe(true)
    expect(slider.attributes('aria-valuemin')).toBe('0')
    expect(slider.attributes('aria-valuemax')).toBe('100')

    // 左右1クリック直通リンク
    const techEnter = wrapper.find('[data-portal-enter="tech"]')
    const roEnter = wrapper.find('[data-portal-enter="ro"]')
    expect(techEnter.exists()).toBe(true)
    expect(techEnter.attributes('href')).toBe('/tech')
    expect(techEnter.text()).toContain('ITブログ')

    expect(roEnter.exists()).toBe(true)
    expect(roEnter.attributes('href')).toBe('/ro')
    expect(roEnter.text()).toContain('ROサイト')
    expect(roEnter.text()).not.toContain('ツール')
    expect(roEnter.text()).toContain('攻略メモ')

    // 背景本人から直接出る左右の吹き出しがあること
    expect(wrapper.find('[data-portal-speech="mesa"]').exists()).toBe(true)
    expect(wrapper.find('[data-portal-speech="cd"]').exists()).toBe(true)

    wrapper.unmount()
  })

  it('triggers live two-character banter on CTA hover, direct character pokes, boundary drag tug-of-war, and idle guidance', async () => {
    vi.useFakeTimers()

    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: sampleTechArticles,
        latestRoArticles: sampleRoArticles,
        publicTools: [],
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const root = wrapper.find('[data-portal-stage]')
    const mesaSpeech = () => wrapper.find('[data-portal-speech="mesa"]')
    const cdSpeech = () => wrapper.find('[data-portal-speech="cd"]')

    // 左（IT）CTAにホバー → メサニアが前のめり、カーディナルが引き止め
    await wrapper.find('[data-portal-enter="tech"]').trigger('pointerenter')
    expect(mesaSpeech().attributes('data-emotion')).toBe('excited')
    expect(cdSpeech().attributes('data-emotion')).toBe('panic')
    expect(cdSpeech().text()).not.toContain('ツール')

    // 右（RO）CTAにホバー → カーディナルが案内、メサニアが驚く
    await wrapper.find('[data-portal-enter="ro"]').trigger('pointerenter')
    expect(cdSpeech().attributes('data-emotion')).toBe('happy')
    expect(mesaSpeech().attributes('data-emotion')).toBe('surprised')
    expect(cdSpeech().text()).not.toContain('ツール')

    // メサニアの吹き出し／エリアを直接クリックしてつつくと、カーディナルもツッコむ
    const cdBeforePoke = cdSpeech().text()
    await mesaSpeech().trigger('click')
    expect(mesaSpeech().attributes('data-emotion')).toBe('happy')
    expect(cdSpeech().text()).not.toBe(cdBeforePoke)

    // 3連打でメサニアが慌てる
    await mesaSpeech().trigger('click')
    await mesaSpeech().trigger('click')
    expect(mesaSpeech().attributes('data-emotion')).toBe('panic')

    // 中央境界ドラッグで陣取り合戦掛け合い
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

    const slider = wrapper.find('[role="slider"]')
    await slider.trigger('pointerdown', { pointerId: 1 })
    await root.trigger('pointermove', { clientX: 250, clientY: 300 })
    expect(cdSpeech().attributes('data-emotion')).toBe('happy')
    expect(mesaSpeech().attributes('data-emotion')).toBe('angry')

    vi.advanceTimersByTime(900)
    await root.trigger('pointermove', { clientX: 780, clientY: 300 })
    expect(mesaSpeech().attributes('data-emotion')).toBe('excited')
    expect(cdSpeech().attributes('data-emotion')).toBe('panic')
    window.dispatchEvent(new Event('pointerup'))

    // アイドル状態が続くと2人が自然に背中を押してくれる
    const mesaBeforeIdle = mesaSpeech().text()
    await vi.advanceTimersByTimeAsync(6500)
    expect(mesaSpeech().text()).not.toBe(mesaBeforeIdle)

    wrapper.unmount()
  })

  it('toggles reduced-motion and audio states cleanly and reflects publicTools visibility in RO copy', async () => {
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
    const video = wrapper.find('video')
    expect(root.attributes('data-reduced-motion')).toBe('false')
    expect(video.attributes('autoplay')).toBeDefined()
    expect(wrapper.find('[data-portal-enter="ro"]').text()).toContain('エンチャント支援')

    const motionToggle = wrapper.find('[data-motion-toggle]')
    await motionToggle.trigger('click')
    expect(root.attributes('data-reduced-motion')).toBe('true')
    expect(video.attributes('autoplay')).toBeUndefined()

    await motionToggle.trigger('click')
    expect(root.attributes('data-reduced-motion')).toBe('false')
    expect(video.attributes('autoplay')).toBeDefined()

    const soundToggle = wrapper.find('[data-sound-toggle]')
    await soundToggle.trigger('click')
    expect(soundToggle.attributes('aria-pressed')).toBe('true')
    await soundToggle.trigger('click')
    expect(soundToggle.attributes('aria-pressed')).toBe('false')

    wrapper.unmount()
  })
})
