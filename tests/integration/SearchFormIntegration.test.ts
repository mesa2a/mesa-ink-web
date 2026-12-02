import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SearchForm from '~/components/SearchForm.vue'
import SearchSuggestions from '~/components/SearchSuggestions.vue'

const mocks = vi.hoisted(() => ({
  navigateTo: vi.fn(),
  getSuggestions: vi.fn(),
  getSearchHistory: vi.fn(),
}))

vi.mock('#app', () => ({ navigateTo: mocks.navigateTo }))
vi.mock('~/composables/useAdvancedSearch', () => ({
  useAdvancedSearch: () => ({
    getSuggestions: mocks.getSuggestions,
    getSearchHistory: mocks.getSearchHistory,
  }),
}))

describe('検索フォームと候補の統合', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getSuggestions.mockReturnValue({
      keywords: ['JavaScript', 'Vue.js'],
      tags: ['基礎'],
    })
    mocks.getSearchHistory.mockReturnValue([])
  })

  it('検索語を正規URLへ送信する', async () => {
    const wrapper = mount(SearchForm)
    await wrapper.get('input').setValue(' JavaScript基礎 ')
    await wrapper.get('form').trigger('submit')

    expect(mocks.navigateTo).toHaveBeenCalledWith('/search?q=JavaScript%E5%9F%BA%E7%A4%8E')
  })

  it('空白だけの検索は送信しない', async () => {
    const wrapper = mount(SearchForm)
    await wrapper.get('input').setValue('   ')
    await wrapper.get('form').trigger('submit')

    expect(mocks.navigateTo).not.toHaveBeenCalled()
  })

  it('入力に対応する候補を表示する', async () => {
    const wrapper = mount(SearchSuggestions, {
      props: { modelValue: 'java', visible: true, debounceTime: 0 },
    })
    await new Promise(resolve => setTimeout(resolve, 0))
    await flushPromises()

    expect(wrapper.findAll('[data-testid="keyword-suggestion"]')).toHaveLength(2)
    expect(wrapper.findAll('[data-testid="tag-suggestion"]')).toHaveLength(1)
  })

  it('矢印キーで選んだ候補をEnterで確定する', async () => {
    const wrapper = mount(SearchSuggestions, {
      props: { modelValue: 'java', visible: true, debounceTime: 0 },
    })
    await new Promise(resolve => setTimeout(resolve, 0))
    await flushPromises()

    const listbox = wrapper.get('[role="listbox"]')
    await listbox.trigger('keydown', { key: 'ArrowDown' })
    await listbox.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('select-keyword')?.[0]).toEqual(['JavaScript'])
  })

  it('候補を表示しても入力中のフォーカスを奪わない', async () => {
    const input = document.createElement('input')
    document.body.appendChild(input)
    input.focus()

    const wrapper = mount(SearchSuggestions, {
      attachTo: document.body,
      props: { modelValue: 'java', visible: true, debounceTime: 0 },
    })
    await flushPromises()

    expect(document.activeElement).toBe(input)
    wrapper.unmount()
    input.remove()
  })
})
