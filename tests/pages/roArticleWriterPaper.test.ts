import { flushPromises, mount } from '@vue/test-utils'
import { computed, h, onBeforeUnmount, onMounted, ref, Suspense, watch } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLocalStorage } from '~/composables/useLocalStorage'
import ArticleWriter from '~/pages/ro/tool/article-writer/index.vue'

const key = 'ro-mesa-article-draft'

async function openWriter() {
  const wrapper = mount(() => h(Suspense, null, { default: () => h(ArticleWriter) }), {
    global: {
      stubs: { GameBreadcrumb: true, ExistingArticlePaper: { template: '<aside>既存記事の設定</aside>' } },
      components: {
        RoPaperPicker: {
          props: ['modelValue'],
          template: `<button class="picker" @click="$emit('update:modelValue', 'tears')">{{ modelValue }}</button>`,
        },
        ArticleWriterPreview: {
          props: ['paperCondition'],
          template: '<output>{{ paperCondition }}</output>',
        },
      },
    },
  })
  await flushPromises()
  return wrapper
}

describe('記事作成アシスタントのルーズリーフ', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    for (const [name, value] of Object.entries({
      computed, ref, onMounted, onBeforeUnmount, watch, useLocalStorage,
      definePageMeta: vi.fn(), useGameMeta: vi.fn(), useAsyncData: async () => ({ data: ref(null) }),
    })) vi.stubGlobal(name, value)
  })

  afterEach(() => {
    localStorage.removeItem(key)
    vi.unstubAllGlobals()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  it('既存記事へ切り替えても新規記事の下書きと紙を保持する', async () => {
    const writer = await openWriter()
    await writer.get('textarea').setValue('書きかけの冒険の記録')
    await writer.get('.picker').trigger('click')
    const modes = writer.findAll('.writer-modes button')
    await modes[1]!.trigger('click')
    expect(writer.text()).toContain('既存記事の設定')
    expect(writer.find('textarea').exists()).toBe(false)
    await modes[0]!.trigger('click')
    expect(writer.get('textarea').element.value).toBe('書きかけの冒険の記録')
    expect(writer.get('output').text()).toBe('tears')
    writer.unmount()
  })

  it('紙の選択はプレビューに反映され、保存・再読込後にも残り、最初からで元に戻る', async () => {
    const writer = await openWriter()
    expect(writer.get('.meta-panel .picker').text()).toBe('worn')
    await writer.get('.picker').trigger('click')
    expect(writer.get('output').text()).toBe('tears')
    vi.runOnlyPendingTimers()
    writer.unmount()

    const restored = await openWriter()
    expect(restored.get('.picker').text()).toBe('tears')
    expect(restored.get('output').text()).toBe('tears')
    await restored.get('.meta-panel .danger').trigger('click')
    expect(restored.get('output').text()).toBe('worn')
    restored.unmount()
  })

  it.each([undefined, 'unknown', null])('旧下書き・不正な設定 %s でも本文を保持し、使い込みに戻す', async paperCondition => {
    localStorage.setItem(key, JSON.stringify({ __v: 1, data: { body: '書きかけの記録', paperCondition } }))
    const writer = await openWriter()
    expect(writer.get('textarea').element.value).toBe('書きかけの記録')
    expect(writer.get('output').text()).toBe('worn')
    writer.unmount()
  })
})
