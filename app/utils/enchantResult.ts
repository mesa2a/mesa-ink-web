import type { EnchantEquipment, EnchantNpc, EnchantSlot } from '~/data/enchant/types'
import type { FailureType } from '~/utils/enchantSlot'
import { extractCatalyst, extractRequiredTranscendStage } from '~/utils/enchantDescription'
import { formatEquipPart, summarizeFailure } from '~/utils/enchantSlot'

// 後方互換: 以前はここで導出していた型を data/enchant/types から再エクスポート
export type { EnchantEquipment } from '~/data/enchant/types'

/** 同一アイテムをエンチャントできるNPC1件分の内訳 */
export type ResultSource = {
  npcName: string
  packageName: string
  catalyst: string
  canFail: boolean
  noFail: boolean
  failureType: FailureType
  failureLabel: string
  failureNote: string
  /** このNPCで付けられる全スロット（詳細・カード表示用） */
  slots: EnchantSlot[]
  /** 検索条件に一致したスロット（逆引き用） */
  matchedSlots: EnchantSlot[]
}

/** NPCをまたいで1アイテムにまとめた検索結果 */
export type MergedEquipResult = {
  itemKey: string
  npcName: string
  packageName: string
  equipName: string
  equipSlot: string
  equipPosition: string
  equipPartLabel: string
  equipJob: string
  itemUrl?: string
  itemIcon?: string
  itemDescription?: string
  catalyst: string
  slotLabel: string
  refineRequired: number
  matchedSlots: EnchantSlot[]
  failureType: FailureType
  failureLabel: string
  failureNote: string
  canFail: boolean
  noFail: boolean
  sources: ResultSource[]
}

function cloneSlotWithStage(slot: EnchantSlot, requiredTranscendStage: number): EnchantSlot {
  return {
    ...slot,
    requiredTranscendStage: slot.requiredTranscendStage || requiredTranscendStage,
    effects: [...slot.effects],
  }
}

/** アイテムの同一性キー（NPCをまたいで同じアイテムとみなす） */
export function itemIdentityKey(equip: EnchantEquipment) {
  return [
    equip.equipName,
    equip.equipSlot || '',
    equip.equipPosition || '',
    equip.equipJob || '',
  ].join('\t')
}

function buildResultSource(npc: EnchantNpc, pkg: EnchantNpc['packages'][number], equip: EnchantEquipment, matchedSlots: EnchantSlot[]): ResultSource {
  const stage = extractRequiredTranscendStage(pkg.description)
  const failure = summarizeFailure(matchedSlots.length ? matchedSlots : equip.slots, equip)
  return {
    npcName: npc.name,
    packageName: pkg.name,
    catalyst: extractCatalyst(pkg.description),
    canFail: equip.canFail,
    noFail: equip.noFail,
    ...failure,
    slots: equip.slots.map(slot => cloneSlotWithStage(slot, stage)),
    matchedSlots: matchedSlots.map(slot => cloneSlotWithStage(slot, stage)),
  }
}

/** 同一アイテムを1件にまとめつつ、NPC別の内訳（source）を積む */
export function upsertMergedResult(map: Map<string, MergedEquipResult>, npc: EnchantNpc, pkg: EnchantNpc['packages'][number], equip: EnchantEquipment, matchedSlots: EnchantSlot[]) {
  const itemKey = itemIdentityKey(equip)
  const source = buildResultSource(npc, pkg, equip, matchedSlots)
  const existing = map.get(itemKey)
  if (existing) {
    existing.sources.push(source)
    return
  }
  map.set(itemKey, {
    itemKey,
    npcName: '',
    packageName: '',
    equipName: equip.equipName,
    equipSlot: equip.equipSlot || '',
    equipPosition: equip.equipPosition || '',
    equipPartLabel: formatEquipPart(equip),
    equipJob: equip.equipJob || '',
    itemUrl: equip.itemUrl || '',
    itemIcon: equip.itemIcon || '',
    itemDescription: equip.itemDescription || '',
    catalyst: '',
    slotLabel: '',
    refineRequired: 0,
    matchedSlots: [],
    failureType: 'unknown',
    failureLabel: '',
    failureNote: '',
    canFail: false,
    noFail: false,
    sources: [source],
  })
}

function joinUnique(values: string[]) {
  return [...new Set(values.map(v => v.trim()).filter(Boolean))].join(' / ')
}

/** 集約後にトップレベルの表示用サマリ（NPC一覧・触媒・精錬・失敗時など）を確定 */
export function finalizeMergedResults(map: Map<string, MergedEquipResult>): MergedEquipResult[] {
  const results: MergedEquipResult[] = []
  for (const result of map.values()) {
    const allMatched = result.sources.flatMap(s => s.matchedSlots)
    const failureBasis = allMatched.length ? allMatched : result.sources.flatMap(s => s.slots)

    result.npcName = joinUnique(result.sources.map(s => s.npcName))
    result.packageName = joinUnique(result.sources.map(s => s.packageName))
    result.catalyst = joinUnique(result.sources.map(s => s.catalyst))
    result.matchedSlots = allMatched
    result.slotLabel = joinUnique(allMatched.map(s => s.label))
    result.refineRequired = allMatched.length ? Math.min(...allMatched.map(s => s.refineRequired || 0)) : 0
    result.canFail = result.sources.some(s => s.canFail)
    result.noFail = result.sources.length > 0 && result.sources.every(s => s.noFail)
    Object.assign(result, summarizeFailure(failureBasis, { canFail: result.canFail, noFail: result.noFail }))
    results.push(result)
  }
  return results
}
