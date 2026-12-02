import type { EnchantSlot } from '~/data/enchant/types'

export type FailureType = 'safe' | 'destroy' | 'mixed' | 'unknown'

export type EnchantSlotCondition = EnchantSlot & {
  key: string
  requiredTranscendStage: number
}

export type EnchantSlotGroup = {
  key: string
  label: string
  refineRequired: number
  conditions: EnchantSlotCondition[]
}

/** 精錬要求値の表示（複数スロットをまとめて「+N以上ほか」形式に） */
export function formatRefineRequirement(row: { matchedSlots?: { refineRequired: number }[]; refineRequired: number }) {
  const values = (row.matchedSlots?.length ? row.matchedSlots : [row])
    .map(slot => slot.refineRequired || 0)
  if (values.includes(0)) return '-'
  const uniqueValues = [...new Set(values)]
  const min = Math.min(...uniqueValues)
  return uniqueValues.length > 1 ? `+${min}以上ほか` : `+${min}以上`
}

export function conditionLabel(slot: { requiredTranscendStage?: number }) {
  return slot.requiredTranscendStage ? `超越${slot.requiredTranscendStage}+` : '制限なし'
}

/** ラベル×精錬要求でスロットをグループ化し、条件を畳み込む */
export function groupedEnchantSlots(slots: EnchantSlot[]): EnchantSlotGroup[] {
  const groups = new Map<string, EnchantSlotGroup>()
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
      key: `${groupKey}\t${requiredTranscendStage}\t${slot.failureType || ''}`,
      requiredTranscendStage,
    })
    groups.set(groupKey, group)
  }

  return [...groups.values()]
}

export function failureClass(type: FailureType) {
  if (type === 'safe') return 'enchant-safe'
  if (type === 'destroy') return 'enchant-danger'
  if (type === 'mixed') return 'enchant-warning'
  return 'enchant-unknown'
}

export function failureLabel(type: Exclude<FailureType, 'mixed'>) {
  if (type === 'safe') return '安全'
  if (type === 'destroy') return '破壊'
  return '不明'
}

export function slotFailureType(slot: { failureType?: string }, equip: { canFail?: boolean; noFail?: boolean }): Exclude<FailureType, 'mixed'> {
  if (slot.failureType === 'safe' || slot.failureType === 'destroy' || slot.failureType === 'unknown') return slot.failureType
  if (equip.noFail) return 'safe'
  if (equip.canFail) return 'destroy'
  return 'unknown'
}

export function slotFailureLabel(slot: { failureType?: string }, equip: { canFail?: boolean; noFail?: boolean }) {
  return failureLabel(slotFailureType(slot, equip))
}

/** 複数スロットの失敗種別をまとめて要約（混在時は mixed） */
export function summarizeFailure(slots: { failureType?: string }[], equip: { canFail?: boolean; noFail?: boolean }) {
  const types = [...new Set(slots.map(slot => slotFailureType(slot, equip)))]
  if (types.length === 0) return { failureType: 'unknown' as const, failureLabel: '不明', failureNote: '' }
  if (types.length > 1) return { failureType: 'mixed' as const, failureLabel: types.map(failureLabel).join(' / '), failureNote: '対象箇所により異なります' }
  const failureType = types[0] ?? 'unknown'
  return { failureType, failureLabel: failureLabel(failureType), failureNote: '' }
}

/** 装備の部位表示（兜は段位を併記） */
export function formatEquipPart(equip: { equipSlot?: string; equipPosition?: string }) {
  const slot = equip.equipSlot || ''
  const position = equip.equipPosition || ''
  return slot === '兜' && position ? `兜（${position}）` : slot
}

const SLOT_FILTER_ORDER = [
  '兜',
  '兜（上段）',
  '兜（中段）',
  '兜（下段）',
  '鎧',
  '盾',
  '肩にかける物',
  '靴',
  'アクセサリー',
  'アクセサリー(1)',
  'アクセサリー(2)',
]

const WEAPON_SLOT_TERMS = [
  '武器',
  '短剣',
  '片手剣',
  '両手剣',
  '片手槍',
  '両手槍',
  '片手斧',
  '両手斧',
  '鈍器',
  '片手杖',
  '両手杖',
  '弓',
  'カタール',
  '本',
  '爪',
  '楽器',
  '鞭',
  'ハンドガン',
  'ライフル',
  'ショットガン',
  'ガトリングガン',
  'グレネードガン',
  '風魔手裏剣',
]

export function isWeaponSlot(slot = '') {
  return WEAPON_SLOT_TERMS.includes(slot)
}

/** 部位フィルタの表示順（既定順→武器→その他を日本語ソート） */
export function compareSlotFilter(a: string, b: string) {
  const rankA = SLOT_FILTER_ORDER.indexOf(a)
  const rankB = SLOT_FILTER_ORDER.indexOf(b)
  const weaponA = isWeaponSlot(a)
  const weaponB = isWeaponSlot(b)

  if (rankA >= 0 || rankB >= 0) {
    return (rankA >= 0 ? rankA : SLOT_FILTER_ORDER.length) - (rankB >= 0 ? rankB : SLOT_FILTER_ORDER.length)
  }
  if (weaponA !== weaponB) return weaponA ? 1 : -1
  return a.localeCompare(b, 'ja')
}

/** 装備が部位フィルタに一致するか（武器・アクセサリーは束ねて判定） */
export function matchesSlotFilter(equip: { equipSlot?: string; equipPosition?: string }, filter: string) {
  if (!filter) return true
  if (filter === '武器') return isWeaponSlot(equip.equipSlot || '')
  if (filter === 'アクセサリー') {
    return ['アクセサリー', 'アクセサリー(1)', 'アクセサリー(2)'].includes(equip.equipSlot || '')
  }
  return equip.equipSlot === filter || formatEquipPart(equip) === filter
}
