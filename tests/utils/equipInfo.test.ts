import { describe, it, expect } from 'vitest'
import type { EnchantSlot } from '~/data/enchant/types'
import { cloneSlots, equipInfoKey, mergeEquipInfo, type EquipInfo } from '~/utils/equipInfo'

function slot(label: string, effects: string[], extra: Partial<EnchantSlot> = {}): EnchantSlot {
  return { label, refineRequired: 0, effects, ...extra }
}

function equipInfo(over: Partial<EquipInfo> = {}): EquipInfo {
  return {
    npcName: '',
    equipName: 'テスト装備',
    equipJob: '',
    equipSlot: '兜',
    equipPosition: '上段',
    slots: [],
    canFail: false,
    noFail: true,
    catalyst: '',
    ...over,
  }
}

describe('cloneSlots', () => {
  it('スロットを複製し、付与元メタと超越段階を載せる', () => {
    const src = [slot('第1', ['ATK+5'])]
    const cloned = cloneSlots(src, 2, { npcName: 'NPC A', canFail: true })
    expect(cloned[0]).toMatchObject({ label: '第1', requiredTranscendStage: 2, npcName: 'NPC A', canFail: true })
    // 元配列を破壊しない
    expect(cloned[0].effects).not.toBe(src[0].effects)
  })
})

describe('equipInfoKey', () => {
  it('名前・部位・位置・職で一意キーを作る', () => {
    expect(equipInfoKey({ equipName: 'A', equipSlot: '兜', equipPosition: '上段', equipJob: '剣士' }))
      .toBe('A\t兜\t上段\t剣士')
  })
})

describe('mergeEquipInfo', () => {
  it('NPC名・触媒を結合し、失敗可否を集約する', () => {
    const base = equipInfo({ npcName: 'NPC A', catalyst: '素材X', canFail: false, noFail: true })
    const incoming = equipInfo({ npcName: 'NPC B', catalyst: '素材Y', canFail: true, noFail: false })
    mergeEquipInfo(base, incoming)
    expect(base.npcName).toBe('NPC A / NPC B')
    expect(base.catalyst).toBe('素材X / 素材Y')
    expect(base.canFail).toBe(true)   // どれかがcanFailなら破壊あり
    expect(base.noFail).toBe(false)   // 全てnoFailのときのみ安全
  })

  it('同一条件のスロットは効果を合算する', () => {
    const base = equipInfo({ slots: cloneSlots([slot('第1', ['ATK+5'])], 0, { npcName: 'A' }) })
    const incoming = equipInfo({ slots: cloneSlots([slot('第1', ['MATK+5'])], 0, { npcName: 'A' }) })
    mergeEquipInfo(base, incoming)
    expect(base.slots).toHaveLength(1)
    expect(base.slots[0].effects.sort()).toEqual(['ATK+5', 'MATK+5'])
  })

  it('付与元が異なるスロットは別枠として保持する', () => {
    const base = equipInfo({ slots: cloneSlots([slot('第1', ['ATK+5'])], 0, { npcName: 'A' }) })
    const incoming = equipInfo({ slots: cloneSlots([slot('第1', ['ATK+5'])], 0, { npcName: 'B' }) })
    mergeEquipInfo(base, incoming)
    expect(base.slots).toHaveLength(2)
  })
})
