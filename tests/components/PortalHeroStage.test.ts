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

describe('PortalHeroStage (viewport-locked spatial hub)', () => {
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

  it('renders 01-05 scene navigation, real IT & RO visuals, mood toggle, and slider', () => {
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
    expect(root.attributes('data-mood')).toBe('day')

    const html = wrapper.html()
    expect(html).toContain('/hero.webp')
    expect(html).toContain('/top-hero-desk.mp4')
    expect(html).toContain('/top-hero-desk-poster.webp')

    expect(wrapper.findAll('[data-scene-nav]').length).toBe(5)
    expect(wrapper.find('[data-mood-toggle]').exists()).toBe(true)
    expect(wrapper.find('[data-baton-swap]').exists()).toBe(true)

    const slider = wrapper.find('[role="slider"]')
    expect(slider.exists()).toBe(true)
    expect(slider.attributes('aria-valuemin')).toBe('0')
    expect(slider.attributes('aria-valuemax')).toBe('100')
  })

  it('transitions seamlessly across 01-05 scenes, baton swap, motion cube unfold, and Day/Dusk mood', async () => {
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

    // 02 IT / Tech
    await wrapper.find('[data-scene-nav="tech"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('tech')
    expect(root.attributes('data-focus')).toBe('tech')
    expect(wrapper.html()).toContain('/character-icons/mesa_')
    expect(wrapper.findAll('a').map(a => a.attributes('href'))).toContain('/tech')
    expect(wrapper.findAll('a').map(a => a.attributes('href'))).toContain('/article/it-term/dns')

    // バトンタッチで RO へ
    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-scene')).toBe('ro')
    expect(root.attributes('data-focus')).toBe('ro')
    expect(wrapper.html()).toContain('/chara-icon/sticker-bust-display/cd_')
    const roLinks = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(roLinks).toContain('/ro')
    expect(roLinks).toContain('/ro/tool/enchant')
    expect(roLinks).toContain('/ro/blog/2026-06-08')

    // 03 Motion: キューブをクリックして展開図へ変形
    await wrapper.find('[data-scene-nav="motion"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('motion')
    const cube = wrapper.find('[data-motion-cube]')
    expect(cube.exists()).toBe(true)
    expect(cube.attributes('data-cube-unfolded')).toBe('false')
    await cube.trigger('click')
    expect(cube.attributes('data-cube-unfolded')).toBe('true')
    expect(wrapper.findAll('a').map(a => a.attributes('href'))).toContain('/motion/')

    // 05 About
    await wrapper.find('[data-scene-nav="about"]').trigger('click')
    expect(root.attributes('data-scene')).toBe('about')
    expect(wrapper.findAll('a').map(a => a.attributes('href'))).toContain('/about')

    // Day <-> Dusk 環境光切替
    await wrapper.find('[data-mood-toggle]').trigger('click')
    expect(root.attributes('data-mood')).toBe('dusk')
    await wrapper.find('[data-mood-toggle]').trigger('click')
    expect(root.attributes('data-mood')).toBe('day')

    // スライダーのキーボード操作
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
})
