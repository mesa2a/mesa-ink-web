import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createSSRApp, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import RoArticleNotebook from '~/components/ro/RoArticleNotebook.vue'

const key = 'ro-paper-condition'
enableAutoUnmount(afterEach)
afterEach(() => {
  vi.restoreAllMocks()
  localStorage.removeItem(key)
})

describe('RO記事のルーズリーフの状態', () => {
  it('既存の使い込みを初期値とし、3つのラベルから紙だけを切り替えられる', async () => {
    const wrapper = mount(RoArticleNotebook, { slots: { default: '<p>冒険の記録</p>' } })
    const radios = wrapper.findAll<HTMLInputElement>('input[type="radio"]')
    expect(wrapper.findAll('label').map(label => label.text())).toEqual(['新品', '使い込み', '涙の跡'])
    expect(radios.map(r => r.element.checked)).toEqual([false, true, false])
    expect(new Set(radios.map(r => r.element.name)).size).toBe(1)
    expect(radios[0].element.name).toBeTruthy()
    const text = wrapper.get('.article-notebook p').element
    for (const value of ['tears', 'fresh', 'worn']) {
      await wrapper.get('input[value="' + value + '"]').setValue(true)
      expect(wrapper.get('.article-notebook').attributes('data-paper')).toBe(value)
      expect(wrapper.get('.article-notebook p').element).toBe(text)
      expect(localStorage.getItem(key)).toBe(JSON.stringify(value))
    }
  })

  it('サーバーでは保存済みの状態を参照せず、表示後に前の記事で選んだ状態を復元する', async () => {
    localStorage.setItem(key, '"tears"')
    expect(await renderToString(createSSRApp(RoArticleNotebook))).toContain('data-paper="worn"')
    const wrapper = mount(RoArticleNotebook)
    await nextTick()
    expect(wrapper.get('.article-notebook').attributes('data-paper')).toBe('tears')
    expect(wrapper.get<HTMLInputElement>('input[value="tears"]').element.checked).toBe(true)
  })

  it.each(['"old"', 'invalid', 'null'])('保存値 %s を使えないときは使い込みを表示する', async value => {
    localStorage.setItem(key, value)
    const wrapper = mount(RoArticleNotebook)
    await nextTick()
    expect(wrapper.get('.article-notebook').attributes('data-paper')).toBe('worn')
  })

  it('ブラウザが保存を拒否してもその場で変更できる', async () => {
    const deny = () => { throw new Error('blocked') }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(deny)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(deny)
    const wrapper = mount(RoArticleNotebook)
    await wrapper.get('input[value="tears"]').setValue(true)
    expect(wrapper.get('.article-notebook').attributes('data-paper')).toBe('tears')
  })
})
