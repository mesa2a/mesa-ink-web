import { describe, it, expect } from 'vitest'
import type { EnchantSlot } from '~/data/enchant/types'
import {
  buildEffectSlotGroups,
  equipSlotsMatchEffects,
  matchEffectTermsAnd,
  matchEffectTermsOr,
} from '~/utils/enchantMatch'

function slot(label: string, effects: string[], refineRequired = 0): EnchantSlot {
  return { label, refineRequired, effects }
}

function terms(...values: string[]) {
  return values.map(v => ({ raw: v, norm: v.toLowerCase().trim() }))
}

describe('buildEffectSlotGroups', () => {
  it('同一ラベルのスロットは効果を合算し、精錬条件が小さい方を代表にする', () => {
    const groups = buildEffectSlotGroups([
      slot('第1スロット', ['ATK+5'], 7),
      slot('第1スロット', ['MATK+5'], 4),
    ])
    expect(groups).toHaveLength(1)
    expect(groups[0].effects.sort()).toEqual(['ATK+5', 'MATK+5'])
    expect(groups[0].rep.refineRequired).toBe(4)
    expect(groups[0].capacity).toBe(1)
  })

  it('「最大N個」ラベルは容量Nになる', () => {
    const groups = buildEffectSlotGroups([slot('最大2個', ['ATK+5', 'MATK+5'])])
    expect(groups[0].capacity).toBe(2)
  })
})

describe('matchEffectTermsAnd', () => {
  it('別々のスロットに全効果を載せられれば成立する', () => {
    const groups = buildEffectSlotGroups([
      slot('第1スロット', ['ATK+5']),
      slot('第2スロット', ['MATK+5']),
    ])
    expect(matchEffectTermsAnd(terms('atk', 'matk'), groups)).not.toBeNull()
  })

  it('1スロットしか満たせない2効果は不成立（同時装着不可）', () => {
    const groups = buildEffectSlotGroups([slot('第1スロット', ['ATK+5', 'MATK+5'])])
    expect(matchEffectTermsAnd(terms('atk', 'matk'), groups)).toBeNull()
  })

  it('「最大2個」スロットなら2効果を同時に載せられる', () => {
    const groups = buildEffectSlotGroups([slot('最大2個', ['ATK+5', 'MATK+5'])])
    expect(matchEffectTermsAnd(terms('atk', 'matk'), groups)).not.toBeNull()
  })
})

describe('matchEffectTermsOr', () => {
  it('いずれかの効果に一致するスロットを返す', () => {
    const groups = buildEffectSlotGroups([
      slot('第1スロット', ['ATK+5']),
      slot('第2スロット', ['HP+100']),
    ])
    const matched = matchEffectTermsOr(terms('atk', 'matk'), groups)
    expect(matched).toHaveLength(1)
    expect(matched?.[0].label).toBe('第1スロット')
  })

  it('一致なしならnull', () => {
    const groups = buildEffectSlotGroups([slot('第1スロット', ['ATK+5'])])
    expect(matchEffectTermsOr(terms('matk'), groups)).toBeNull()
  })
})

describe('equipSlotsMatchEffects', () => {
  const slots = [
    slot('第1スロット', ['大鷲の眼光', '鋭い狙撃']),
    slot('第2スロット', ['MATK+5']),
  ]

  it('効果語が空なら常にtrue（絞り込みなし）', () => {
    expect(equipSlotsMatchEffects(slots, terms(), 'and')).toBe(true)
    expect(equipSlotsMatchEffects(slots, terms(), 'or')).toBe(true)
  })

  it('OR: いずれかの効果を持てばtrue', () => {
    expect(equipSlotsMatchEffects(slots, terms('大鷲', 'なし効果'), 'or')).toBe(true)
    expect(equipSlotsMatchEffects(slots, terms('なし効果'), 'or')).toBe(false)
  })

  it('AND: 別々のスロットに全効果を載せられればtrue', () => {
    expect(equipSlotsMatchEffects(slots, terms('大鷲', 'matk'), 'and')).toBe(true)
  })

  it('AND: 同一スロットにしか無い2効果は同時に載らずfalse', () => {
    expect(equipSlotsMatchEffects(slots, terms('大鷲', '鋭い'), 'and')).toBe(false)
  })
})
