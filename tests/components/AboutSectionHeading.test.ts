import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import AboutSectionHeading from '../../app/components/AboutSectionHeading.vue'

describe('AboutSectionHeading', () => {
  let wrapper: any

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  it('日本語タイトルが正しくレンダリングされる', () => {
    wrapper = mount(AboutSectionHeading, {
      props: { jaTitle: 'サイトの特徴', enTitle: 'FEATURES' }
    })
    expect(wrapper.find('h2').text()).toBe('サイトの特徴')
  })

  it('英字サブタイトルが正しくレンダリングされる', () => {
    wrapper = mount(AboutSectionHeading, {
      props: { jaTitle: 'カテゴリー', enTitle: 'COURSES' }
    })
    expect(wrapper.text()).toContain('COURSES')
  })

  it('装飾線（ダイヤモンド + 横線）が存在する', () => {
    wrapper = mount(AboutSectionHeading, {
      props: { jaTitle: 'テスト', enTitle: 'TEST' }
    })
    const headingLine = wrapper.find('.heading-line')
    expect(headingLine.exists()).toBe(true)
  })

  it('異なるpropsで正しく切り替わる', () => {
    wrapper = mount(AboutSectionHeading, {
      props: { jaTitle: '運営者情報', enTitle: 'ABOUT US' }
    })
    expect(wrapper.find('h2').text()).toBe('運営者情報')
    expect(wrapper.text()).toContain('ABOUT US')
  })
})
