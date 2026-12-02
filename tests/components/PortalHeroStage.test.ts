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

describe('PortalHeroStage (3D dual-world grimoire, full motion default & procedural audio)', () => {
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

  it('renders 3D closed grimoire in portal, full-motion default, sound/motion toggles, and color logos without imitated chrome', () => {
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
    expect(root.attributes('data-reduced-motion')).toBe('false')
    expect(root.attributes('data-mood')).toBeUndefined()

    const grimoire = wrapper.find('[data-grimoire]')
    expect(grimoire.exists()).toBe(true)
    expect(grimoire.attributes('data-book-mode')).toBe('closed')

    expect(wrapper.find('[data-motion-toggle]').exists()).toBe(true)
    const soundToggle = wrapper.find('[data-sound-toggle]')
    expect(soundToggle.exists()).toBe(true)
    expect(soundToggle.attributes('aria-pressed')).toBe('false')

    // 参考サイト由来の記号・旧ファン見本帳・白ロゴを含まないこと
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

  it('opens washi folio and astral grimoire spreads, flips via corner curl, swaps baton, and shows 2-page about spread', async () => {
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
    const grimoire = wrapper.find('[data-grimoire]')

    // 朱の頁をひらく → 和綴じ和紙書見台（tech）
    await wrapper.find('[data-world-card="tech"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-focus')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')
    expect(grimoire.attributes('data-book-mode')).toBe('tech')
    expect(wrapper.html()).toContain('/character-icons/mesa_')

    const motionPreview = wrapper.find('[data-motion-preview]')
    expect(motionPreview.exists()).toBe(true)
    expect(motionPreview.attributes('href')).toBe('/motion/')

    const techLinks = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(techLinks).toContain('/tech')
    expect(techLinks).toContain('/article/it-term/dns')

    // 和綴じ本右下のページめくり角をクリック → 星屑の魔導書（ro）へバトン交代
    const pageFlip = wrapper.find('[data-page-flip]')
    expect(pageFlip.exists()).toBe(true)
    await pageFlip.trigger('click')
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-focus')).toBe('ro')
    expect(root.attributes('data-transition')).toBe('from-left')
    expect(grimoire.attributes('data-book-mode')).toBe('ro')
    expect(wrapper.html()).toContain('/chara-icon/sticker-bust-display/cd_')
    expect(wrapper.html()).toContain('/logo2.webp')
    expect(wrapper.text()).toContain('装備とエンチャント検索')

    const roLinks = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(roLinks).toContain('/ro')
    expect(roLinks).toContain('/ro/tool/enchant')
    expect(roLinks).toContain('/ro/blog/2026-06-08')

    // バトン交代ボタンで和綴じ本（tech）へ戻る
    const glyph = wrapper.find('[data-baton-glyph]')
    expect(glyph.exists()).toBe(true)
    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')
    expect(grimoire.attributes('data-book-mode')).toBe('tech')
    expect(glyph.attributes('style')).toContain('rotate(180deg)')

    // 案内 → 中央2ページ見開き奥付
    await wrapper.find('[data-scene-nav="about"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('about')
    expect(root.attributes('data-transition')).toBe('bloom')
    expect(grimoire.attributes('data-book-mode')).toBe('about')
    expect(wrapper.findAll('a').map(a => a.attributes('href'))).toContain('/about')
  })

  it('syncs 3D grimoire spread and scene transitions on slider keys, pointer drag, and wheel scroll', async () => {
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
    const grimoire = wrapper.find('[data-grimoire]')
    const slider = wrapper.find('[role="slider"]')

    await slider.trigger('keydown', { key: 'ArrowRight' })
    await slider.trigger('keydown', { key: 'ArrowRight' })
    expect(root.attributes('data-focus')).toBe('ro')
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-transition')).toBe('from-left')
    expect(grimoire.attributes('data-book-mode')).toBe('ro')

    await slider.trigger('keydown', { key: 'ArrowLeft' })
    await slider.trigger('keydown', { key: 'ArrowLeft' })
    expect(root.attributes('data-scene')).toBe('portal')
    expect(root.attributes('data-transition')).toBe('bloom')
    expect(grimoire.attributes('data-book-mode')).toBe('closed')

    await slider.trigger('keydown', { key: 'ArrowLeft' })
    await slider.trigger('keydown', { key: 'ArrowLeft' })
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-transition')).toBe('from-right')
    expect(grimoire.attributes('data-book-mode')).toBe('tech')

    // ドラッグ連動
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
    expect(grimoire.attributes('data-book-mode')).toBe('ro')

    await root.trigger('pointermove', { clientX: 850, clientY: 300 })
    expect(root.attributes('data-scene')).toBe('tech')
    expect(grimoire.attributes('data-book-mode')).toBe('tech')

    window.dispatchEvent(new Event('pointerup'))

    // ホイールスクロール連動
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

  it('starts in full-motion mode even if OS prefers-reduced-motion is set, and toggles both reduced-motion and audio states', async () => {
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
    const video = wrapper.find('video')
    expect(root.attributes('data-reduced-motion')).toBe('false')
    expect(video.attributes('autoplay')).toBeDefined()

    // 控えめ演出へ切替
    const motionToggle = wrapper.find('[data-motion-toggle]')
    expect(motionToggle.exists()).toBe(true)
    await motionToggle.trigger('click')
    expect(root.attributes('data-reduced-motion')).toBe('true')
    expect(video.attributes('autoplay')).toBeUndefined()

    // 控えめ演出中でも操作遷移は方向付きアニメーションを維持
    await wrapper.find('[data-scene-nav="tech"]').trigger('click')
    expect(root.attributes('data-transition')).toBe('from-right')

    // フル演出に戻す
    await motionToggle.trigger('click')
    expect(root.attributes('data-reduced-motion')).toBe('false')
    expect(video.attributes('autoplay')).toBeDefined()

    // Web Audio 効果音トグル
    const soundToggle = wrapper.find('[data-sound-toggle]')
    expect(soundToggle.attributes('aria-pressed')).toBe('false')
    await soundToggle.trigger('click')
    expect(soundToggle.attributes('aria-pressed')).toBe('true')
    await soundToggle.trigger('click')
    expect(soundToggle.attributes('aria-pressed')).toBe('false')
  })

  it('reacts live to character pokes, card hovers, stage ripples, and sound toggles', async () => {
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

    // 玄関（portal）にメサニアとカーディナルのライブキャストが待機し、つつくと反応が段階的に変化する
    const mesaStageActor = wrapper.find('[data-portal-actor="mesa"]')
    const cdStageActor = wrapper.find('[data-portal-actor="cd"]')
    expect(mesaStageActor.exists()).toBe(true)
    expect(cdStageActor.exists()).toBe(true)

    const mesaTrigger = mesaStageActor.find('[data-actor-trigger]')
    await mesaTrigger.trigger('click')
    expect(wrapper.find('[data-portal-actor="mesa"]').attributes('data-emotion')).toBe('happy')
    await mesaTrigger.trigger('click')
    await mesaTrigger.trigger('click')
    expect(wrapper.find('[data-portal-actor="mesa"]').attributes('data-emotion')).toBe('panic')

    // IT解説（tech）シーン：セキュリティ事件簿にホバーするとユイが慌てて登場し、CSSアニメ図鑑ではメサニアが盛り上がる
    await wrapper.find('[data-scene-nav="tech"]').trigger('click')
    expect(wrapper.find('[data-portal-actor="mesa"]').exists()).toBe(true)

    const securityCard = wrapper.find('[data-reaction-card="security-incident"]')
    expect(securityCard.exists()).toBe(true)
    await securityCard.trigger('pointerenter')
    expect(wrapper.find('[data-portal-actor="yui"]').exists()).toBe(true)
    expect(wrapper.find('[data-portal-actor="yui"]').attributes('data-emotion')).toBe('panic')

    const motionCard = wrapper.find('[data-reaction-card="motion"]')
    await motionCard.trigger('pointerenter')
    expect(wrapper.find('[data-portal-actor="mesa"]').exists()).toBe(true)
    expect(wrapper.find('[data-portal-actor="mesa"]').attributes('data-emotion')).toBe('excited')

    // らぐなろく（ro）シーン：公開ツールカードにホバーするとカーディナルがツール名に触れて反応する
    await wrapper.find('[data-scene-nav="ro"]').trigger('click')
    const roToolCard = wrapper.find('[data-reaction-card="ro-tool"]')
    expect(roToolCard.exists()).toBe(true)
    await roToolCard.trigger('pointerenter')
    const cdActor = wrapper.find('[data-portal-actor="cd"]')
    expect(cdActor.exists()).toBe(true)
    expect(cdActor.text()).toContain('エンチャント支援')

    // 音ONトグルでもキャラクターがリアクションする
    await wrapper.find('[data-sound-toggle]').trigger('click')
    expect(wrapper.find('[data-portal-actor="cd"]').attributes('data-emotion')).toBe('happy')
  })
})
