import type { EnchantSlot } from '~/data/enchant/types'

/** 装備ビルダーの表示用に NPC 情報を付与したエンチャント枠 */
export type BuilderEnchantSlot = EnchantSlot & {
  npcName?: string
  catalyst?: string
  canFail?: boolean
  noFail?: boolean
  simulationOnly?: boolean
}

/** グループ内の1条件（枠＋超越段階などの付帯条件・ビルダー表示用） */
export type BuilderEnchantSlotCondition = BuilderEnchantSlot & {
  key: string
  requiredTranscendStage: number
}

/** 同一ラベル・精錬条件でまとめたエンチャント枠グループ（ビルダー表示用） */
export type BuilderEnchantSlotGroup = {
  key: string
  label: string
  refineRequired: number
  conditions: BuilderEnchantSlotCondition[]
}

/** 検索リンク先（path＋query）を組み立てる。slotFilter があれば slot クエリを付与 */
export function buildSearchTo(baseTo: string, slotFilter: string) {
  const [path, queryString = ''] = baseTo.split('?')
  const query = Object.fromEntries(new URLSearchParams(queryString).entries())
  if (slotFilter) query.slot = slotFilter
  return {
    path: path || '/ro/tool/enchant',
    query,
  }
}

/** エンチャント手段ラベル（NPC名＋安全/消滅） */
export function conditionMethodLabel(slot: { npcName?: string; canFail?: boolean; noFail?: boolean; simulationOnly?: boolean }) {
  const parts = [slot.npcName].filter(Boolean)
  if (slot.simulationOnly) parts.push('再現用')
  if (slot.noFail) parts.push('安全')
  else if (slot.canFail) parts.push('消滅')
  return parts.join(' / ')
}

/** ラベル＋精錬条件が同じエンチャント枠をグループ化する（ビルダー表示用・NPC/触媒もキーに含む） */
export function builderGroupedEnchantSlots(slots: BuilderEnchantSlot[]): BuilderEnchantSlotGroup[] {
  const groups = new Map<string, BuilderEnchantSlotGroup>()
  for (const slot of slots) {
    const refineRequired = slot.refineRequired || 0
    const groupKey = `${slot.label}\t${refineRequired}`
    const group = groups.get(groupKey) ?? {
      key: groupKey,
      label: slot.label,
      refineRequired,
      conditions: [],
    }
    const requiredTranscendStage = slot.requiredTranscendStage || 0
    group.conditions.push({
      ...slot,
      key: `${groupKey}\t${requiredTranscendStage}\t${slot.failureType || ''}\t${slot.npcName || ''}\t${slot.catalyst || ''}\t${slot.simulationOnly ? 'simulation' : ''}`,
      requiredTranscendStage,
    })
    groups.set(groupKey, group)
  }

  return [...groups.values()]
}
