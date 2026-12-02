import { describe, it, expect } from 'vitest'
import {
  battleClass,
  damageClass,
  elementAttrClass,
  estimateRate,
  formatNumber,
  formatRespawn,
  isBoss,
  isMvp,
  typeClass,
  typeLabel,
} from '~/utils/monsterDisplay'

describe('formatNumber', () => {
  it('日本語ロケールの桁区切り', () => {
    expect(formatNumber(1234567)).toBe('1,234,567')
  })
})

describe('battleClass', () => {
  it('閾値で段階分け', () => {
    expect(battleClass(95)).toBe('mm-battle-great')
    expect(battleClass(80)).toBe('mm-battle-good')
    expect(battleClass(50)).toBe('mm-battle-mid')
    expect(battleClass(49)).toBe('mm-battle-bad')
  })
})

describe('damageClass', () => {
  it('ダメージ倍率で分類', () => {
    expect(damageClass(150)).toBe('mm-dmg-strong')
    expect(damageClass(120)).toBe('mm-dmg-effective')
    expect(damageClass(100)).toBe('mm-dmg-normal')
    expect(damageClass(50)).toBe('mm-dmg-resist')
    expect(damageClass(0)).toBe('mm-dmg-immune')
    expect(damageClass(-25)).toBe('mm-dmg-heal')
  })

  it('NaN/undefined は空文字（吸収と誤分類しない）', () => {
    expect(damageClass(NaN)).toBe('')
    expect(damageClass(undefined as unknown as number)).toBe('')
  })
})

describe('isMvp / isBoss / typeLabel / typeClass', () => {
  it('MVPドロップがあればMVP', () => {
    const mvp = { mvpDrops: [{ name: 'x', rate: 1 }], type: 'BOSS' } as any
    expect(isMvp(mvp)).toBe(true)
    expect(typeLabel(mvp)).toBe('MVP')
    expect(typeClass(mvp)).toBe('mm-type-mvp')
  })

  it('MVPでなくtypeがBOSSならボス', () => {
    const boss = { mvpDrops: [], type: 'BOSS' } as any
    expect(isMvp(boss)).toBe(false)
    expect(isBoss(boss)).toBe(true)
    expect(typeLabel(boss)).toBe('ボス')
    expect(typeClass(boss)).toBe('mm-type-boss')
  })

  it('一般は種別をそのまま/normalクラス', () => {
    const normal = { mvpDrops: [], type: '一般' } as any
    expect(typeLabel(normal)).toBe('一般')
    expect(typeClass(normal)).toBe('mm-type-normal')
  })
})

describe('elementAttrClass', () => {
  it('属性名から数値を除いてクラス化', () => {
    expect(elementAttrClass('水1')).toBe('attr-水')
    expect(elementAttrClass('不死4')).toBe('attr-不死')
  })
})

describe('estimateRate', () => {
  it('rateクラスから範囲ラベル、範囲外は空文字', () => {
    expect(estimateRate(0)).toBe('0.25%未満')
    expect(estimateRate(10)).toBe('80%以上')
    expect(estimateRate(99)).toBe('')
  })
})

describe('formatRespawn', () => {
  it('秒/分/時間に整形', () => {
    expect(formatRespawn(0)).toBe('-')
    expect(formatRespawn(45)).toBe('45秒')
    expect(formatRespawn(90)).toBe('1分30秒')
    expect(formatRespawn(120)).toBe('2分')
    expect(formatRespawn(3600)).toBe('1時間')
    expect(formatRespawn(3660)).toBe('1時間1分')
  })
})
