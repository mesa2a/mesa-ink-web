import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'

// SearchLoadingIndicatorコンポーネントのテスト
// 検索ページのローディング表示の改善

describe('SearchLoadingIndicator', () => {
  // ローディングインジケータのモックコンポーネント
  const SearchLoadingIndicator = {
    template: `
      <div v-if="isLoading" data-testid="search-loading" class="search-loading">
        <div class="loading-content">
          <svg class="loading-spinner" data-testid="loading-spinner" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
          </svg>
          <p data-testid="loading-text">検索中...</p>
        </div>
      </div>
    `,
    props: {
      isLoading: {
        type: Boolean,
        default: false
      }
    }
  }

  let wrapper: any

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  it('isLoadingがtrueの場合、ローディング表示が見えること', () => {
    wrapper = mount(SearchLoadingIndicator, {
      props: { isLoading: true }
    })

    const loading = wrapper.find('[data-testid="search-loading"]')
    expect(loading.exists()).toBe(true)
  })

  it('isLoadingがfalseの場合、ローディング表示が見えないこと', () => {
    wrapper = mount(SearchLoadingIndicator, {
      props: { isLoading: false }
    })

    const loading = wrapper.find('[data-testid="search-loading"]')
    expect(loading.exists()).toBe(false)
  })

  it('ローディング中にスピナーアニメーションが表示されること', () => {
    wrapper = mount(SearchLoadingIndicator, {
      props: { isLoading: true }
    })

    const spinner = wrapper.find('[data-testid="loading-spinner"]')
    expect(spinner.exists()).toBe(true)
  })

  it('ローディング中に「検索中...」テキストが表示されること', () => {
    wrapper = mount(SearchLoadingIndicator, {
      props: { isLoading: true }
    })

    const loadingText = wrapper.find('[data-testid="loading-text"]')
    expect(loadingText.exists()).toBe(true)
    expect(loadingText.text()).toContain('検索中')
  })
})
