import { describe, it, expect } from 'vitest'
import {
  cleanSetEffectText,
  equipCardSlotCount,
  extractConditionNames,
  extractTranscendEffects,
  hasAliasInSet,
  isCardCompatible,
  normalizeCardEquipSlot,
  normalizeSetName,
  setNameAliases,
  splitDescriptionSections,
} from '~/utils/equipSetEffects'

describe('normalizeSetName / aliases', () => {
  it('全角記号・空白・スロット表記を吸収する', () => {
    expect(normalizeSetName('テスト ＆ 装備[1]')).toBe('テスト&装備')
  })

  it('aliasにヒットするか判定できる', () => {
    const set = new Set(setNameAliases('剛勇の兜[1]'))
    expect(hasAliasInSet('剛勇の兜', set)).toBe(true)
    expect(hasAliasInSet('別の兜', set)).toBe(false)
  })
})

describe('equipCardSlotCount', () => {
  it('末尾[N]からスロット数を返す', () => {
    expect(equipCardSlotCount('テストハット[2]')).toBe(2)
    expect(equipCardSlotCount('スロットなし')).toBe(0)
  })
})

describe('normalizeCardEquipSlot / isCardCompatible', () => {
  it('武器系の部位名は「武器」に正規化する', () => {
    expect(normalizeCardEquipSlot('両手剣')).toBe('武器')
    expect(normalizeCardEquipSlot('兜（上段）')).toBe('兜')
  })

  it('カード部位と装備部位が一致すれば適合', () => {
    expect(isCardCompatible({ cardSlot: '兜' } as any, { equipSlot: '兜（上段）' })).toBe(true)
    expect(isCardCompatible({ cardSlot: '鎧' } as any, { equipSlot: '兜' })).toBe(false)
  })
})

describe('splitDescriptionSections', () => {
  it('区切り線でセクション分割する', () => {
    const desc = 'A効果\n――――――\nB効果'
    expect(splitDescriptionSections(desc)).toEqual(['A効果', 'B効果'])
  })
})

describe('extractConditionNames', () => {
  it('セット効果セクションから条件アイテム名を抽出', () => {
    const section = '[剣A][盾B]と共に装備時、ATK+10'
    expect(extractConditionNames(section)).toEqual(['剣A', '盾B'])
  })

  it('セット効果マーカーが無ければ空配列', () => {
    expect(extractConditionNames('[剣A] ただの説明')).toEqual([])
  })

  it('括弧内に改行を含む条件名も抽出する（潜在解放系）', () => {
    const section = '[潜在解放\n(インクイジターXIV)]と\n共に装備時、追加で\n[烈火気弾]の\n再使用待機時間 - 0.3秒'
    expect(extractConditionNames(section)).toEqual(['潜在解放 (インクイジターXIV)'])
  })
})

describe('cleanSetEffectText', () => {
  it('条件名の行を除去し効果本文だけ残す', () => {
    const section = '[剣A]と共に装備時、ATK+10'
    expect(cleanSetEffectText(section, ['剣A'])).toBe('ATK+10')
  })
})

describe('extractTranscendEffects', () => {
  const ctx = { equipName: '装備X', slotKey: 'armor' as const, slotLabel: '鎧', currentStage: 3 }

  it('超越段階の効果を抽出し達成判定する', () => {
    const desc = '超越段階が2以上の時\nMHP+5%\n――――――\n超越段階が5以上の時\nMHP+10%'
    const effects = extractTranscendEffects(desc, ctx)
    expect(effects).toHaveLength(2)
    expect(effects[0]).toMatchObject({ requiredStage: 2, met: true })
    expect(effects[1]).toMatchObject({ requiredStage: 5, met: false })
  })

  it('超越効果本文の角括弧つきスキル名は残す', () => {
    const desc = '超越段階が1以上の時、\n[装備X]の\n精錬値が10の時、追加で\n移動速度増加\n[ブレッシング]\nLv10使用可能'
    const effects = extractTranscendEffects(desc, { ...ctx, equipName: '装備X[1]' })

    expect(effects[0].effectText).toBe('精錬値が10の時、追加で\n移動速度増加\n[ブレッシング]\nLv10使用可能')
  })

  it('超越条件を含まない説明は空', () => {
    expect(extractTranscendEffects('ただのフレーバー', ctx)).toEqual([])
  })
})
