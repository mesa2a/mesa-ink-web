import { describe, it, expect } from 'vitest'
import { calcFleeRate, calcHitRate, calcMaxMobs95 } from '~/utils/battleCalc'

describe('calcHitRate', () => {
  it('HITがhit100ちょうどなら100%', () => {
    expect(calcHitRate(200, 200)).toBe(100)
  })

  it('不足分だけ命中率が下がる', () => {
    expect(calcHitRate(190, 200)).toBe(90)
  })

  it('上限100%・下限5%でクランプ', () => {
    expect(calcHitRate(300, 200)).toBe(100)
    expect(calcHitRate(1, 200)).toBe(5)
  })

  it('いずれかが0なら0', () => {
    expect(calcHitRate(0, 200)).toBe(0)
    expect(calcHitRate(200, 0)).toBe(0)
  })
})

describe('calcFleeRate', () => {
  it('FLEEがflee95ちょうどなら95%', () => {
    expect(calcFleeRate(300, 300)).toBe(95)
  })

  it('不足分だけ回避率が下がる', () => {
    expect(calcFleeRate(290, 300)).toBe(85)
  })

  it('上限95%・下限5%でクランプ', () => {
    expect(calcFleeRate(400, 300)).toBe(95)
    expect(calcFleeRate(1, 300)).toBe(5)
  })

  it('いずれかが0なら0', () => {
    expect(calcFleeRate(0, 300)).toBe(0)
    expect(calcFleeRate(300, 0)).toBe(0)
  })
})

describe('calcMaxMobs95', () => {
  it('1体でも95%回避できない（FLEE不足）なら0', () => {
    expect(calcMaxMobs95(200, 300)).toBe(0)
  })

  it('ちょうど維持できるときは2体', () => {
    expect(calcMaxMobs95(300, 300)).toBe(2)
  })

  it('FLEEに余裕があると接敵数が増える', () => {
    // 実効FLEE = 600 × (1 - (n-2)×0.1) >= 300 → n <= 7
    expect(calcMaxMobs95(600, 300)).toBe(7)
  })

  it('いずれかが0なら0', () => {
    expect(calcMaxMobs95(0, 300)).toBe(0)
    expect(calcMaxMobs95(300, 0)).toBe(0)
  })
})
