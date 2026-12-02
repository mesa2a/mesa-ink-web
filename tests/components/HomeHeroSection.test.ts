import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import HomeHeroSection from '../../app/components/HomeHeroSection.vue'

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to']
}

describe('HomeHeroSection', () => {
  beforeEach(() => {
    vi.stubGlobal('useProgress', () => ({
      getReadCount: { value: 0 },
      getRecentlyRead: () => []
    }))
  })

  it('renders a learning-focused hero surface without imitation-only chrome', () => {
    const wrapper = mount(HomeHeroSection, {
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
          AboutSectionHeading: true
        }
      }
    })

    expect(wrapper.find('.hero-learning').exists()).toBe(true)
    expect(wrapper.find('.hero-learning-copy').exists()).toBe(true)
    expect(wrapper.find('.hero-proof-points').exists()).toBe(false)
    expect(wrapper.find('.hero-scroll').exists()).toBe(true)
    expect(wrapper.find('.hero-side-nav').exists()).toBe(false)
    expect(wrapper.find('.hero-date-badge').exists()).toBe(false)
  })
})
