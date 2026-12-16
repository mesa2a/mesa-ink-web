import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { expect, it } from 'vitest'
import ArticleWriterPreview from '~/components/ro/ArticleWriterPreview.vue'

it('紙のプレビューにはRO記事で使う会話・表・集計の表示部品を渡す', () => {
  const Renderer = defineComponent({
    props: ['components', 'body'],
    render: () => h('div'),
  })
  const tree = { type: 'root', children: [{ tag: 'character-dialog' }] }
  const wrapper = mount(ArticleWriterPreview, {
    props: {
      title: '会話のある記事', body: '::character-dialog\nおはよう\n::', paperCondition: 'tears',
      description: '', formattedCreatedAt: '', parsedTags: [], mobileHidden: false, eyecatch: '', imageLoadFailed: false,
    },
    global: {
      components: {
        MDC: defineComponent({ setup: (_, { slots }) => () => slots.default?.({ body: tree, data: {} }) }),
        MDCRenderer: Renderer,
      },
    },
  })
  const renderer = wrapper.getComponent(Renderer)
  expect(renderer.props('body')).toEqual(tree)
  expect(renderer.props('components')).toMatchObject({
    'character-dialog': expect.anything(),
    'cardinal-survey-dashboard': expect.anything(),
    table: expect.anything(),
  })
  wrapper.unmount()
})
