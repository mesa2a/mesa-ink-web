import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import RoPaperPicker from '~/components/ro/RoPaperPicker.vue'
import ArticleWriterPreview from '~/components/ro/ArticleWriterPreview.vue'

describe('執筆時のルーズリーフ選択', () => {
  it('記事の設定を変えるたびにプレビューの用紙だけを更新する', async () => {
    const wrapper = mount({
      components: { RoPaperPicker, ArticleWriterPreview },
      setup: () => ({ paper: ref('worn') }),
      template: `
        <RoPaperPicker v-model="paper" />
        <ArticleWriterPreview :paper-condition="paper" :mobile-hidden="false" :image-load-failed="false"
          eyecatch="" formatted-created-at="" :parsed-tags="[]" title="冒険の記録" description="" body="" />
      `,
    }, { global: { stubs: { MDC: true } } })
    expect(wrapper.findAll('label').map(l => l.text())).toEqual(['新品', '使い込み', '涙の跡'])
    const radios = wrapper.findAll<HTMLInputElement>('input[type="radio"]')
    expect(radios.map(r => r.element.checked)).toEqual([false, true, false])
    expect(new Set(radios.map(r => r.element.name)).size).toBe(1)
    expect(radios[0].element.name).toBeTruthy()
    const title = wrapper.get('.preview-paper h1').element
    for (const value of ['tears', 'fresh', 'worn']) {
      await wrapper.get('input[value="' + value + '"]').setValue(true)
      expect(wrapper.get('.preview-paper.article-notebook').attributes('data-paper')).toBe(value)
      expect(wrapper.get('.preview-paper h1').element).toBe(title)
    }
    wrapper.unmount()
  })
})
