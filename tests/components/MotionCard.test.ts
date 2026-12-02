import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import MotionCard from '../../app/components/motion/MotionCard.vue'

// ギャラリーの 1 カード。番号・題名・英名・タグ・新しめの機能の注記・デモ・説明・コード表示。
const card = {
  id: 'reveal',
  no: 12,
  accent: 'sky',
  tone: 'cute',
  title: 'マスクで現れる見出し',
  en: 'Text Reveal',
  tags: ['overflow: hidden', 'translate', '行ごとに遅延'],
  desc: '各行を <code>overflow: hidden</code> の窓で包み、中の文字を下から上へ。',
  stage: '<div class="stage stage-reveal" aria-hidden="true"><h2 class="fx-reveal"><span><i>ふわっと</i></span></h2></div>',
  css: '.fx-reveal span { display: block; overflow: hidden; }\n.stage.play .fx-reveal i { animation: reveal-up .6s both; }',
  features: [{ name: '@property', note: '登録カスタムプロパティ。Chrome 85+ / Safari 16.4+ / Firefox 128+' }],
}

const MotionStageStub = { template: '<div class="mg-stage-stub" v-html="stage"></div>', props: ['id', 'stage', 'tone'] }

describe('MotionCard', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const mountCard = () => mount(MotionCard, { props: { card }, global: { stubs: { MotionStage: MotionStageStub } } })

  it('shows the catalog number, title, english name, tags and description', () => {
    const wrapper = mountCard()

    expect(wrapper.attributes('id')).toBe('m-reveal')
    expect(wrapper.attributes('data-id')).toBe('reveal')
    expect(wrapper.find('.mg-card-no').text()).toBe('012')
    expect(wrapper.find('h3.mg-card-title').text()).toContain('マスクで現れる見出し')
    expect(wrapper.find('h3.mg-card-title small').text()).toBe('Text Reveal')
    expect(wrapper.findAll('.mg-card-tags li').map((li) => li.text())).toEqual(['overflow: hidden', 'translate', '行ごとに遅延'])
    expect(wrapper.find('.mg-card-desc code').text()).toBe('overflow: hidden')
  })

  it('lists the modern CSS features with browser notes', () => {
    const wrapper = mountCard()
    const li = wrapper.find('.mg-card-support li')

    expect(li.text()).toBe('@property')
    expect(li.attributes('title')).toContain('Chrome 85+')
  })

  it('passes the demo to MotionStage', () => {
    const wrapper = mountCard()

    expect(wrapper.find('.mg-stage-stub .stage-reveal').exists()).toBe(true)
  })

  it('hides the HTML and CSS until the code button is pressed', async () => {
    const wrapper = mountCard()
    const toggle = wrapper.find('button.mg-code-toggle')

    expect(toggle.text()).toContain('コード')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('.mg-code-panel').exists()).toBe(false)

    await toggle.trigger('click')

    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('pre.mg-code-html').text()).toContain('<div class="stage stage-reveal"')
    expect(wrapper.find('pre.mg-code-css').text()).toContain('.stage.play .fx-reveal i')
    expect(wrapper.findAll('button.mg-copy')).toHaveLength(2)
  })

  it('copies the code with the clipboard API', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const wrapper = mountCard()

    await wrapper.find('button.mg-code-toggle').trigger('click')
    await wrapper.findAll('button.mg-copy')[1].trigger('click')

    expect(writeText).toHaveBeenCalledWith(card.css)
  })
})
