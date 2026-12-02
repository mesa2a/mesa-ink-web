import { describe, it, expect } from 'vitest'
import {
  isItemOutOfView,
  calculateCenteredScrollTop,
  TOC_SCROLL_ANIMATION_DELAY_MS,
} from '~/utils/tocScroll'

describe('isItemOutOfView', () => {
  const container = { top: 100, bottom: 300 }

  it('範囲内なら false', () => {
    expect(isItemOutOfView({ top: 150, bottom: 200 }, container)).toBe(false)
  })

  it('上にはみ出すと true', () => {
    expect(isItemOutOfView({ top: 80, bottom: 120 }, container)).toBe(true)
  })

  it('下にはみ出すと true', () => {
    expect(isItemOutOfView({ top: 250, bottom: 350 }, container)).toBe(true)
  })
})

describe('calculateCenteredScrollTop', () => {
  it('アイテムをコンテナ中央に置く位置を返す', () => {
    // centerOffset = 200/2 - 20/2 = 90, target = 500 - 90 = 410
    expect(
      calculateCenteredScrollTop({ itemOffsetTop: 500, containerHeight: 200, itemHeight: 20 })
    ).toBe(410)
  })

  it('負にならず 0 でクランプされる', () => {
    expect(
      calculateCenteredScrollTop({ itemOffsetTop: 10, containerHeight: 200, itemHeight: 20 })
    ).toBe(0)
  })
})

describe('TOC_SCROLL_ANIMATION_DELAY_MS', () => {
  it('定数が定義されている', () => {
    expect(TOC_SCROLL_ANIMATION_DELAY_MS).toBe(100)
  })
})
