import type { EnchantNpc, EnchantSlot } from '~/data/enchant/types'
import type { EnchantEquipment } from '~/utils/enchantResult'
import { normalizeSearchText } from '~/utils/searchText'

export type EffectTerm = { raw: string; norm: string }
export type EffectSlotGroup = { rep: EnchantSlot; effects: string[]; capacity: number }
export type CrossInstance = { npc: EnchantNpc; pkg: EnchantNpc['packages'][number]; equip: EnchantEquipment }

/** 同一スロット（label）の精錬条件違いをまとめ、効果を合算したスロット単位を作る */
export function buildEffectSlotGroups(slots: EnchantSlot[]): EffectSlotGroup[] {
  const groups = new Map<string, EffectSlotGroup>()
  for (const slot of slots) {
    const existing = groups.get(slot.label)
    if (existing) {
      existing.effects = [...new Set([...existing.effects, ...slot.effects])]
      if ((slot.refineRequired || 0) < (existing.rep.refineRequired || 0)) existing.rep = slot
      continue
    }
    // 「最大N個」スロットは同時にN個の効果を載せられる
    const capacityMatch = slot.label.match(/最大\s*(\d+)\s*個/)
    groups.set(slot.label, {
      rep: slot,
      effects: [...slot.effects],
      capacity: capacityMatch ? Math.max(1, Number(capacityMatch[1])) : 1,
    })
  }
  return [...groups.values()]
}

function slotGroupHasTerm(group: EffectSlotGroup, term: EffectTerm) {
  return group.effects.some(e => normalizeSearchText(e).includes(term.norm))
}

/**
 * AND: 指定した全効果を「別々のスロットに同時に」載せられるかを二部マッチングで判定。
 * 成立すれば使用したスロット代表を返し、不成立なら null。
 */
export function matchEffectTermsAnd(terms: EffectTerm[], groups: EffectSlotGroup[]): EnchantSlot[] | null {
  // 容量（最大N個）ぶんスロットを複製してマッチング単位にする
  const units: { groupIndex: number; group: EffectSlotGroup }[] = []
  groups.forEach((group, groupIndex) => {
    for (let c = 0; c < group.capacity; c++) units.push({ groupIndex, group })
  })
  const canUse = terms.map(term => units.map(unit => slotGroupHasTerm(unit.group, term)))
  const unitToTerm = new Array<number>(units.length).fill(-1)

  const assignTerm = (termIndex: number, seen: boolean[]): boolean => {
    for (let j = 0; j < units.length; j++) {
      if (!canUse[termIndex]?.[j] || seen[j]) continue
      seen[j] = true
      const currentTerm = unitToTerm[j] ?? -1
      if (currentTerm < 0 || assignTerm(currentTerm, seen)) {
        unitToTerm[j] = termIndex
        return true
      }
    }
    return false
  }

  for (let i = 0; i < terms.length; i++) {
    if (!assignTerm(i, new Array<boolean>(units.length).fill(false))) return null
  }

  const usedGroups = new Set<number>()
  unitToTerm.forEach((termIndex, j) => {
    const unit = units[j]
    if (termIndex >= 0 && unit) usedGroups.add(unit.groupIndex)
  })
  return [...usedGroups].flatMap((groupIndex) => {
    const group = groups[groupIndex]
    return group ? [group.rep] : []
  })
}

/** OR: いずれかの効果に一致するスロット代表を返す */
export function matchEffectTermsOr(terms: EffectTerm[], groups: EffectSlotGroup[]): EnchantSlot[] | null {
  const matched = groups.filter(group => terms.some(term => slotGroupHasTerm(group, term)))
  return matched.length ? matched.map(group => group.rep) : null
}

/**
 * 1装備のエンチャント枠が、指定した効果語（AND/OR）を満たせるか判定。
 * スロット直結のその場検索で、部位候補を効果で絞り込むのに使う。
 * terms が空なら常に true（絞り込みなし）。
 */
export function equipSlotsMatchEffects(
  slots: EnchantSlot[],
  terms: EffectTerm[],
  mode: 'and' | 'or'
): boolean {
  if (terms.length === 0) return true
  const groups = buildEffectSlotGroups(slots)
  const matched = mode === 'or'
    ? matchEffectTermsOr(terms, groups)
    : matchEffectTermsAnd(terms, groups)
  return matched !== null
}

/** ラベルから物理スロットを同定（NPC跨ぎで同じスロットを突き合わせる） */
function physicalSlotKey(label: string) {
  const enchantOrdinal = label.match(/第\s*(\d+)\s*エンチャント/)
  if (enchantOrdinal) return `e${enchantOrdinal[1]}`
  const slotOrdinal = label.match(/第\s*(\d+)\s*スロット/)
  if (slotOrdinal) return `s${slotOrdinal[1]}`
  return `l:${label.trim()}`
}

/**
 * AND（NPC跨ぎ）: 同一アイテムの全NPCのスロットを物理スロット単位でまとめ、
 * 各効果を別々の物理スロットに割り当てられるか判定。各スロットの効果はどのNPC由来でもよい。
 * 成立すれば「寄与したinstanceのindex → そのNPCで使うスロット」を返す。
 */
export function matchEffectTermsCrossNpc(terms: EffectTerm[], instances: CrossInstance[]): Map<number, EnchantSlot[]> | null {
  type Provider = { instanceIndex: number; slot: EnchantSlot }
  type PhysicalSlot = { capacity: number; effects: string[]; providers: Provider[] }

  const physicalSlots = new Map<string, PhysicalSlot>()
  instances.forEach((instance, instanceIndex) => {
    for (const slot of instance.equip.slots) {
      const key = physicalSlotKey(slot.label)
      const capacityMatch = slot.label.match(/最大\s*(\d+)\s*個/)
      const capacity = capacityMatch ? Math.max(1, Number(capacityMatch[1])) : 1
      const entry = physicalSlots.get(key) ?? { capacity: 1, effects: [], providers: [] }
      entry.capacity = Math.max(entry.capacity, capacity)
      entry.effects = [...new Set([...entry.effects, ...slot.effects])]
      entry.providers.push({ instanceIndex, slot })
      physicalSlots.set(key, entry)
    }
  })

  const slotList = [...physicalSlots.values()]
  const units: PhysicalSlot[] = []
  for (const entry of slotList) {
    for (let c = 0; c < entry.capacity; c++) units.push(entry)
  }

  const canUse = terms.map(term => units.map(unit => unit.effects.some(e => normalizeSearchText(e).includes(term.norm))))
  const unitToTerm = new Array<number>(units.length).fill(-1)
  const assignTerm = (termIndex: number, seen: boolean[]): boolean => {
    for (let j = 0; j < units.length; j++) {
      if (!canUse[termIndex]?.[j] || seen[j]) continue
      seen[j] = true
      const currentTerm = unitToTerm[j] ?? -1
      if (currentTerm < 0 || assignTerm(currentTerm, seen)) {
        unitToTerm[j] = termIndex
        return true
      }
    }
    return false
  }

  for (let i = 0; i < terms.length; i++) {
    if (!assignTerm(i, new Array<boolean>(units.length).fill(false))) return null
  }

  // 各効果が割り当たった物理スロットに対し、その効果を提供できるNPC(instance)を1つ選ぶ
  const matchedByInstance = new Map<number, EnchantSlot[]>()
  unitToTerm.forEach((termIndex, j) => {
    if (termIndex < 0) return
    const term = terms[termIndex]
    const unit = units[j]
    if (!term || !unit) return
    const provider = unit.providers.find(p => p.slot.effects.some(e => normalizeSearchText(e).includes(term.norm)))
    if (!provider) return
    const slots = matchedByInstance.get(provider.instanceIndex) ?? []
    if (!slots.includes(provider.slot)) slots.push(provider.slot)
    matchedByInstance.set(provider.instanceIndex, slots)
  })
  return matchedByInstance
}
