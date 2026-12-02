import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import ArticleList from '../../app/components/ArticleList.vue'
import SearchOverlay from '../../app/components/SearchOverlay.vue'
import { useArticleViewTransition } from '../../app/composables/useArticleViewTransition'

vi.mock('#app', () => ({
  navigateTo: vi.fn()
}))

const NuxtLinkStub = {
  template: '<a href="#" @click.prevent="$emit(\'click\', $event)"><slot /></a>',
  props: ['to', 'prefetch'],
  emits: ['click']
}

const NuxtImgStub = {
  template: '<img :src="src" :alt="alt" />',
  props: ['src', 'alt', 'loading', 'decoding']
}

const NuxtPictureStub = {
  template: '<img :src="src" :alt="imgAttrs?.alt" :class="imgAttrs?.class" />',
  props: ['src', 'imgAttrs', 'width', 'height', 'sizes', 'format', 'loading', 'decoding']
}

vi.mock('../../app/utils/difficulty', () => ({
  getDifficultyLevel: () => 'Lv.1',
  getDifficultyLabel: () => 'beginner'
}))

describe('design refresh hooks', () => {
  beforeEach(() => {
    useArticleViewTransition().clearArticleTransition()
  })

  it('ArticleList exposes stable learning shell hooks', async () => {
    const wrapper = mount(ArticleList, {
      props: {
        presetArticles: [
          {
            path: '/article/it-term/cloud',
            title: 'Cloud',
            blog_tags: ['IT'],
            eyecatch: '/cloud.png',
            created_at: '2026-01-01',
            difficulty: 'beginner',
            estimatedReadTime: 5
          }
        ]
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
          'nuxt-picture': NuxtPictureStub,
          ReadBadge: true
        }
      }
    })

    await nextTick()

    expect(wrapper.find('.article-list-shell').exists()).toBe(true)
    expect(wrapper.find('.article-list-surface').exists()).toBe(true)
    expect(wrapper.find('.article-card-link').exists()).toBe(true)
    expect(wrapper.find('.vt-hero').attributes('style')).toContain('view-transition-name: none')

    useArticleViewTransition().markArticleTransitionFromClick('/article/it-term/cloud')
    await nextTick()

    expect(wrapper.find('.vt-hero').attributes('style')).toContain('view-transition-name: article-image')
    expect(wrapper.find('.article-title').attributes('style')).toContain('view-transition-name: article-title')
  })

  it('SearchOverlay renders as an in-place search surface', async () => {
    const wrapper = mount(SearchOverlay, {
      props: {
        open: true
      },
      global: {
        stubs: {
          Teleport: true,
          SearchSuggestions: {
            template: '<div data-testid="suggestions-dropdown" />',
            props: ['modelValue', 'visible', 'popularTags', 'showHistory', 'isMobile']
          }
        }
      }
    })

    await nextTick()

    expect(wrapper.find('[data-testid="search-overlay"]').exists()).toBe(true)
    expect(wrapper.find('input[type="search"]').exists()).toBe(true)
    expect(wrapper.find('input[type="search"]').attributes('role')).toBe('combobox')
    expect(wrapper.find('input[type="search"]').attributes('aria-controls')).toBe('search-overlay-suggestions-listbox')
    expect(wrapper.find('input[type="search"]').attributes('aria-autocomplete')).toBe('list')
    expect(wrapper.find('[data-testid="suggestions-dropdown"]').exists()).toBe(true)
  })
})
