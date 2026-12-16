import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ExistingArticlePaper from '~/components/ro/ExistingArticlePaper.vue'
import RoPaperPicker from '~/components/ro/RoPaperPicker.vue'
import ArticleWriterPreview from '~/components/ro/ArticleWriterPreview.vue'

const articles = [
  { slug: 'hidden', title: '非公開の日記', isArchived: true, createdAt: '2026-06-01', paperCondition: 'fresh' },
  { slug: 'first', title: '最初の日記', isArchived: false, createdAt: '2026-05-09', paperCondition: 'worn' },
]
const detail = (slug: string) => ({
  ...articles.find(a => a.slug === slug), body: 'そのままの本文', description: '', tags: [], eyecatch: '', revision: 'a'.repeat(64),
})
const api = vi.fn()
enableAutoUnmount(afterEach)
beforeEach(() => {
  vi.stubGlobal('$fetch', api)
  api.mockImplementation(async (_url, options) => {
    if (options?.method === 'POST') return { ...detail(options.body.slug), ...options.body, revision: 'b'.repeat(64) }
    return options?.query ? detail(options.query.slug) : articles
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  api.mockReset()
})

async function openEditor() {
  const wrapper = mount(ExistingArticlePaper, {
    global: { components: { RoPaperPicker, ArticleWriterPreview }, stubs: { MDC: true, NuxtLink: true } },
  })
  await flushPromises()
  return wrapper
}

describe('既存記事の用紙編集', () => {
  it('公開・非公開を区別し、現在の紙からプレビューを切り替え、保存時だけ変更を送る', async () => {
    const view = await openEditor()
    expect(view.get('select').text()).toContain('非公開の日記')
    expect(view.get('select').text()).toContain('最初の日記')
    expect(view.get('optgroup[label="非公開"] option').attributes('value')).toBe('hidden')
    expect(view.get('article h1').text()).toBe('最初の日記')
    expect(view.get('button[type="submit"]').attributes('disabled')).toBeDefined()
    await view.get('select').setValue('hidden')
    await flushPromises()
    expect(view.get('article h1').text()).toBe('非公開の日記')
    expect(view.get('article').attributes('data-paper')).toBe('fresh')
    await view.get('input[value="tears"]').setValue(true)
    expect(view.get('article').attributes('data-paper')).toBe('tears')
    expect(api.mock.calls.filter(([, opts]) => opts?.method === 'POST')).toHaveLength(0)
    await view.get('form').trigger('submit')
    await flushPromises()
    expect(api).toHaveBeenLastCalledWith('/api/ro/article-paper', {
      method: 'POST', body: { slug: 'hidden', paperCondition: 'tears', revision: 'a'.repeat(64) },
    })
    expect(view.get('[role="status"]').text()).toContain('保存しました')
    expect(view.get('button[type="submit"]').attributes('disabled')).toBeDefined()
  })

  it('元の設定に戻せて、競合時は上書きせずに再読込できる', async () => {
    const view = await openEditor()
    await view.get('input[value="tears"]').setValue(true)
    await view.get('button[type="reset"]').trigger('click')
    expect(view.get('article').attributes('data-paper')).toBe('worn')
    await view.get('input[value="fresh"]').setValue(true)
    api.mockRejectedValueOnce({ statusCode: 409 })
    await view.get('form').trigger('submit')
    await flushPromises()
    expect(view.get('[role="alert"]').text()).toContain('変更')
    expect(view.get('button[type="submit"]').attributes('disabled')).toBeDefined()
    await view.get('[role="alert"] button').trigger('click')
    await flushPromises()
    expect(view.get('article').attributes('data-paper')).toBe('worn')
    expect(view.find('[role="alert"]').exists()).toBe(false)
  })

  it('記事がないときは保存を提示しない', async () => {
    api.mockResolvedValueOnce([])
    const view = await openEditor()
    expect(view.text()).toContain('記事がありません')
    expect(view.find('button[type="submit"]').exists()).toBe(false)
  })
})
