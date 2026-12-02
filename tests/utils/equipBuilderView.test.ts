import { describe, it, expect } from 'vitest'
import {
  buildSearchTo,
  conditionMethodLabel,
  builderGroupedEnchantSlots,
  type BuilderEnchantSlot,
} from '~/utils/equipBuilderView'
import { conditionLabel } from '~/utils/enchantSlot'

describe('buildSearchTo', () => {
  it('クエリ無しのパスに slot を付与する', () => {
    expect(buildSearchTo('/ro/tool/enchant', '鎧')).toEqual({
      path: '/ro/tool/enchant',
      query: { slot: '鎧' },
    })
  })

  it('既存クエリを保持しつつ slot を加える', () => {
    expect(buildSearchTo('/ro/tool/enchant?mode=effect', '武器')).toEqual({
      path: '/ro/tool/enchant',
      query: { mode: 'effect', slot: '武器' },
    })
  })

  it('slotFilter が空なら slot を付けない', () => {
    expect(buildSearchTo('/ro/tool/enchant', '')).toEqual({
      path: '/ro/tool/enchant',
      query: {},
    })
  })

  it('パスが空でも既定パスにフォールバックする', () => {
    expect(buildSearchTo('', '盾').path).toBe('/ro/tool/enchant')
  })
})

describe('conditionLabel', () => {
  it('超越段階があれば「超越N+」', () => {
    expect(conditionLabel({ requiredTranscendStage: 3 })).toBe('超越3+')
  })
  it('無ければ「制限なし」', () => {
    expect(conditionLabel({})).toBe('制限なし')
    expect(conditionLabel({ requiredTranscendStage: 0 })).toBe('制限なし')
  })
})

describe('conditionMethodLabel', () => {
  it('NPC名＋安全', () => {
    expect(conditionMethodLabel({ npcName: 'マイケル', noFail: true })).toBe('マイケル / 安全')
  })
  it('NPC名＋消滅', () => {
    expect(conditionMethodLabel({ npcName: 'マイケル', canFail: true })).toBe('マイケル / 消滅')
  })
  it('noFail が canFail より優先される', () => {
    expect(conditionMethodLabel({ npcName: 'X', canFail: true, noFail: true })).toBe('X / 安全')
  })
  it('NPC名のみ', () => {
    expect(conditionMethodLabel({ npcName: 'X' })).toBe('X')
  })
})

describe('groupedEnchantSlots', () => {
  const slot = (over: Partial<BuilderEnchantSlot>): BuilderEnchantSlot => ({
    label: '第1エンチャント',
    refineRequired: 0,
    effects: [],
    ...over,
  })

  it('同じラベル＋精錬条件をまとめ、別NPCを条件として積む', () => {
    const groups = builderGroupedEnchantSlots([
      slot({ npcName: 'A', effects: ['効果A'] }),
      slot({ npcName: 'B', effects: ['効果B'] }),
    ])
    expect(groups).toHaveLength(1)
    expect(groups[0].conditions).toHaveLength(2)
    expect(groups[0].conditions.map(c => c.npcName)).toEqual(['A', 'B'])
  })

  it('精錬条件が違えば別グループになる', () => {
    const groups = builderGroupedEnchantSlots([
      slot({ refineRequired: 0 }),
      slot({ refineRequired: 7 }),
    ])
    expect(groups).toHaveLength(2)
    expect(groups.map(g => g.refineRequired).sort()).toEqual([0, 7])
  })

  it('各条件キーが一意になる', () => {
    const groups = builderGroupedEnchantSlots([
      slot({ npcName: 'A', requiredTranscendStage: 1 }),
      slot({ npcName: 'A', requiredTranscendStage: 2 }),
    ])
    const keys = groups[0].conditions.map(c => c.key)
    expect(new Set(keys).size).toBe(keys.length)
  })
})
