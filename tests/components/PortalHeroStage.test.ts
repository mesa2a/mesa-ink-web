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

describe('PortalHeroStage', () => {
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

  it('renders full-bleed IT & RO visuals, both characters, and destination links', () => {
    const wrapper = mount(PortalHeroStage, {
      props: {
        techArticleCount: 204,
        publicTools: sampleTools,
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const html = wrapper.html()
    expect(html).toContain('/hero.webp')
    expect(html).toContain('/top-hero-desk.mp4')
    expect(html).toContain('/top-hero-desk-poster.webp')
    expect(html).toContain('/character-icons/mesa_')
    expect(html).toContain('/chara-icon/sticker-bust-display/cd_')

    const links = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(links).toContain('/tech')
    expect(links).toContain('/ro')
    expect(links).toContain('/ro/tool/enchant')
    expect(links).toContain('/ro/tool/monster-map')

    const slider = wrapper.find('[role="slider"]')
    expect(slider.exists()).toBe(true)
    expect(slider.attributes('aria-valuemin')).toBe('0')
    expect(slider.attributes('aria-valuemax')).toBe('100')
    expect(slider.attributes('aria-valuenow')).toBeDefined()
  })

  it('switches focus between tech, split, and ro via baton controls and slider keys', async () => {
    const wrapper = mount(PortalHeroStage, {
      props: {
        publicTools: sampleTools,
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const root = wrapper.find('[data-portal-stage]')
    expect(root.attributes('data-focus')).toBe('split')

    await wrapper.find('[data-focus-target="ro"]').trigger('click')
    expect(root.attributes('data-focus')).toBe('ro')

    await wrapper.find('[data-focus-target="tech"]').trigger('click')
    expect(root.attributes('data-focus')).toBe('tech')

    await wrapper.find('[data-baton-swap]').trigger('click')
    expect(root.attributes('data-focus')).toBe('ro')

    const slider = wrapper.find('[role="slider"]')
    await slider.trigger('keydown', { key: 'ArrowLeft' })
    await slider.trigger('keydown', { key: 'ArrowLeft' })
    await slider.trigger('keydown', { key: 'ArrowLeft' })
    expect(root.attributes('data-focus')).not.toBe('ro')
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
