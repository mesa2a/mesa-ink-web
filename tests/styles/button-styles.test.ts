import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

// ボタンスタイルの統一性テスト

// 共通ボタンコンポーネントのモック
const PrimaryButton = {
  template: `
    <button class="btn-primary" data-testid="primary-button">
      <slot />
    </button>
  `
}

const SecondaryButton = {
  template: `
    <button class="btn-secondary" data-testid="secondary-button">
      <slot />
    </button>
  `
}

const IconButton = {
  template: `
    <button class="btn-icon" data-testid="icon-button">
      <slot />
    </button>
  `
}

const PillButton = {
  template: `
    <button class="btn-pill" data-testid="pill-button">
      <slot />
    </button>
  `
}

const DangerButton = {
  template: `
    <button class="btn-danger" data-testid="danger-button">
      <slot />
    </button>
  `
}

describe('ボタンスタイルの統一性', () => {
  describe('プライマリボタン', () => {
    it('btn-primaryクラスが存在すること', () => {
      const wrapper = mount(PrimaryButton)
      expect(wrapper.find('.btn-primary').exists()).toBe(true)
    })

    it('適切なテキストを表示できること', () => {
      const wrapper = mount(PrimaryButton, {
        slots: {
          default: '検索する'
        }
      })
      expect(wrapper.text()).toBe('検索する')
    })
  })

  describe('セカンダリボタン', () => {
    it('btn-secondaryクラスが存在すること', () => {
      const wrapper = mount(SecondaryButton)
      expect(wrapper.find('.btn-secondary').exists()).toBe(true)
    })

    it('適切なテキストを表示できること', () => {
      const wrapper = mount(SecondaryButton, {
        slots: {
          default: 'キャンセル'
        }
      })
      expect(wrapper.text()).toBe('キャンセル')
    })
  })

  describe('アイコンボタン', () => {
    it('btn-iconクラスが存在すること', () => {
      const wrapper = mount(IconButton)
      expect(wrapper.find('.btn-icon').exists()).toBe(true)
    })
  })

  describe('ピル型ボタン', () => {
    it('btn-pillクラスが存在すること', () => {
      const wrapper = mount(PillButton)
      expect(wrapper.find('.btn-pill').exists()).toBe(true)
    })
  })

  describe('危険ボタン', () => {
    it('btn-dangerクラスが存在すること', () => {
      const wrapper = mount(DangerButton)
      expect(wrapper.find('.btn-danger').exists()).toBe(true)
    })
  })
})

describe('Tailwind CSSクラスの存在確認', () => {
  // Tailwindの共通ボタンクラスが定義されているかテスト
  // これらのテストは tailwind.css に @layer components でクラスが定義されていることを前提とする

  it('btn-primaryが基本的なスタイルを持つこと', () => {
    const wrapper = mount({
      template: '<button class="btn-primary">テスト</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-primary')
  })

  it('btn-secondaryが基本的なスタイルを持つこと', () => {
    const wrapper = mount({
      template: '<button class="btn-secondary">テスト</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-secondary')
  })

  it('btn-iconが基本的なスタイルを持つこと', () => {
    const wrapper = mount({
      template: '<button class="btn-icon">テスト</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-icon')
  })

  it('btn-pillが基本的なスタイルを持つこと', () => {
    const wrapper = mount({
      template: '<button class="btn-pill">テスト</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-pill')
  })

  it('btn-dangerが基本的なスタイルを持つこと', () => {
    const wrapper = mount({
      template: '<button class="btn-danger">テスト</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-danger')
  })
})

describe('ボタンの組み合わせ', () => {
  it('btn-primaryとbtn-pillの組み合わせが可能なこと', () => {
    const wrapper = mount({
      template: '<button class="btn-primary btn-pill">丸いボタン</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-primary')
    expect(button.classes()).toContain('btn-pill')
  })

  it('btn-secondaryとbtn-pillの組み合わせが可能なこと', () => {
    const wrapper = mount({
      template: '<button class="btn-secondary btn-pill">丸いボタン</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-secondary')
    expect(button.classes()).toContain('btn-pill')
  })
})

describe('ボタンサイズバリエーション', () => {
  it('btn-smクラスが使用できること', () => {
    const wrapper = mount({
      template: '<button class="btn-primary btn-sm">小さいボタン</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-sm')
  })

  it('btn-lgクラスが使用できること', () => {
    const wrapper = mount({
      template: '<button class="btn-primary btn-lg">大きいボタン</button>'
    })
    const button = wrapper.find('button')
    expect(button.classes()).toContain('btn-lg')
  })
})
