import type { EnchantSlot, EnchantEquipment } from '~/data/enchant/types'
import type { EquipSlotMetaSource } from '~/utils/equipSlotInference'
import { extractCatalyst, extractRequiredTranscendStage } from '~/utils/enchantDescription'
import { inferEquipSlotMeta } from '~/utils/equipSlotInference'

/** 装備情報の1スロット（付与元メタ込み） */
export type EquipEnchantSlot = EnchantSlot & {
  npcName?: string
  catalyst?: string
  canFail?: boolean
  noFail?: boolean
  simulationOnly?: boolean
}

/** NPC統合済みの装備情報 */
export interface EquipInfo {
  npcName: string
  equipName: string
  equipJob: string
  equipSlot: string
  equipPosition: string
  itemUrl?: string
  itemIcon?: string
  itemDescription?: string
  slots: EquipEnchantSlot[]
  canFail: boolean
  noFail: boolean
  catalyst: string
}

type EnchantSourceMeta = Pick<EquipEnchantSlot, 'npcName' | 'catalyst' | 'canFail' | 'noFail' | 'simulationOnly'>

function cloneSlot(slot: EnchantSlot, requiredTranscendStage = slot.requiredTranscendStage || 0, sourceMeta: EnchantSourceMeta = {}): EquipEnchantSlot {
  return {
    ...slot,
    ...sourceMeta,
    requiredTranscendStage,
    effects: [...slot.effects],
  }
}

export function cloneSlots(slots: EnchantSlot[], requiredTranscendStage?: number, sourceMeta: EnchantSourceMeta = {}): EquipEnchantSlot[] {
  return slots.map(slot => cloneSlot(slot, requiredTranscendStage, sourceMeta))
}

function slotMergeKey(slot: EquipEnchantSlot) {
  return [
    slot.label,
    slot.refineRequired || 0,
    slot.requiredTranscendStage || 0,
    slot.failureType || '',
    slot.npcName || '',
    slot.catalyst || '',
    slot.canFail ? 'fail' : '',
    slot.noFail ? 'safe' : '',
  ].join('\t')
}

/** 同一スロットは効果を合算しつつ、付与元が異なるものは別枠として保持してマージ */
function mergeSlots(baseSlots: EquipEnchantSlot[], incomingSlots: EquipEnchantSlot[]) {
  const slots = cloneSlots(baseSlots)
  for (const incomingSlot of incomingSlots) {
    const key = slotMergeKey(incomingSlot)
    const existingSlot = slots.find(slot => slotMergeKey(slot) === key)
    if (!existingSlot) {
      slots.push(cloneSlot(incomingSlot))
      continue
    }

    existingSlot.effects = [...new Set([...existingSlot.effects, ...incomingSlot.effects])]
  }
  return slots
}

function mergeJoinedText(base: string, incoming: string) {
  const values = [...new Set([...base.split(' / '), incoming].map(value => value.trim()).filter(Boolean))]
  return values.join(' / ')
}

/**
 * NPC・パッケージ・装備から単一の EquipInfo を構築する。
 * findEquipInfo / getEquipmentsForSlot で共通だった構築ロジックを集約（旧 useEquipBuilder から抽出）。
 */
export function buildEquipInfo(params: {
  npcName: string
  packageDescription: string
  equip: EnchantEquipment
  /** 呼び出し側で inferEquipSlotMeta を既に算出済みなら渡して再計算を省ける */
  meta?: { equipSlot: EquipInfo['equipSlot']; equipPosition: EquipInfo['equipPosition'] }
}): EquipInfo {
  const { npcName, packageDescription, equip } = params
  const catalyst = extractCatalyst(packageDescription || '')
  const requiredTranscendStage = extractRequiredTranscendStage(packageDescription || '')
  const meta = params.meta ?? inferEquipSlotMeta(equip as EquipSlotMetaSource)
  return {
    npcName,
    equipName: equip.equipName,
    equipJob: equip.equipJob || '',
    equipSlot: meta.equipSlot,
    equipPosition: meta.equipPosition,
    itemUrl: equip.itemUrl || '',
    itemIcon: equip.itemIcon || '',
    itemDescription: equip.itemDescription || '',
    slots: cloneSlots(equip.slots, requiredTranscendStage, {
      npcName,
      catalyst,
      canFail: equip.canFail,
      noFail: equip.noFail,
    }),
    canFail: equip.canFail,
    noFail: equip.noFail,
    catalyst,
  }
}

/** 同一アイテムをNPCをまたいで束ねる際の同一性キー */
export function equipInfoKey(equip: Pick<EquipInfo, 'equipName' | 'equipSlot' | 'equipPosition' | 'equipJob'>) {
  return `${equip.equipName}\t${equip.equipSlot}\t${equip.equipPosition}\t${equip.equipJob}`
}

/** 既存のEquipInfoに別NPC由来の情報を統合（破壊的更新） */
export function mergeEquipInfo(existing: EquipInfo, incoming: EquipInfo) {
  existing.npcName = mergeJoinedText(existing.npcName, incoming.npcName)
  existing.itemUrl ||= incoming.itemUrl
  existing.itemIcon ||= incoming.itemIcon
  existing.itemDescription ||= incoming.itemDescription
  existing.canFail = existing.canFail || incoming.canFail
  existing.noFail = existing.noFail && incoming.noFail
  existing.catalyst = mergeJoinedText(existing.catalyst, incoming.catalyst)
  existing.slots = mergeSlots(existing.slots, incoming.slots)
}
