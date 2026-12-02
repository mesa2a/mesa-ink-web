import type { EnchantNpc, EnchantSlot } from '~/data/enchant/types'
import type { EquipSlotMetaSource, SlotKey } from '~/utils/equipSlotInference'
import {
  EQUIP_SLOTS,
  HEAD_POSITION_FILTER,
  getSlotCandidatesForEquipInfo,
  inferEquipSlotMeta,
  isTwoHandWeapon,
  matchesEquipSlot,
} from '~/utils/equipSlotInference'
import type { EquipEnchantSlot, EquipInfo } from '~/utils/equipInfo'
import { buildEquipInfo, equipInfoKey, mergeEquipInfo } from '~/utils/equipInfo'
import { itemBaseName } from '~/utils/enchantText'


function groupedEnchantSlots(slots: EnchantSlot[]) {
  const groups = new Map<string, EnchantSlot[]>()
  for (const slot of slots) {
    const key = `${slot.label}\t${slot.refineRequired || 0}`
    groups.set(key, [...(groups.get(key) ?? []), slot])
  }
  return [...groups.values()]
}

function canSelectEnchantInGroup(group: EnchantSlot[], effect: string, transcendStage: number) {
  return group.some(slot =>
    (slot.requiredTranscendStage || 0) <= transcendStage && slot.effects.includes(effect)
  )
}

function simulationSlotKey(slot: EquipEnchantSlot) {
  return [
    slot.label,
    slot.refineRequired || 0,
    slot.requiredTranscendStage || 0,
  ].join('\t')
}

function isCardSlotEnchant(slot: EquipEnchantSlot) {
  const text = `${slot.label} ${slot.effects.join(' ')}`
  return text.includes('スロットエンチャント') || text.includes('カードスロット')
}

function isSameEquipVariant(target: EquipInfo, source: EquipInfo) {
  return target.equipName !== source.equipName
    && itemBaseName(target.equipName) === itemBaseName(source.equipName)
    && target.equipSlot === source.equipSlot
    && target.equipPosition === source.equipPosition
    && target.equipJob === source.equipJob
}

function mergeSimulationSlots(target: EquipInfo, source: EquipInfo) {
  for (const sourceSlot of source.slots) {
    if (isCardSlotEnchant(sourceSlot)) continue

    const key = simulationSlotKey(sourceSlot)
    const existing = target.slots.find(slot => simulationSlotKey(slot) === key)
    if (existing) {
      existing.effects = [...new Set([...existing.effects, ...sourceSlot.effects])]
      continue
    }

    target.slots.push({
      ...sourceSlot,
      effects: [...sourceSlot.effects],
      simulationOnly: true,
    })
  }
}

/** ビルドの1スロット分 */
export interface BuildSlot {
  equipName: string
  npcName: string
  enchants: string[]
  cards?: string[]
  transcendStage?: number
}

/** ビルド全体 */
export interface Build {
  name: string
  /** ROラトリオ連携で使うジョブID（mig.job.dat.js準拠）。未設定なら連携側のデフォルトを使う。 */
  jobId?: number
  slots: Record<SlotKey, BuildSlot | null>
}

const STORAGE_KEY = 'ro-equip-build'
const BUILDS_STORAGE_KEY = 'ro-equip-builds'

function createEmptyBuild(name = 'ビルド1'): Build {
  const slots = {} as Record<SlotKey, BuildSlot | null>
  for (const s of EQUIP_SLOTS) slots[s.key] = null
  return { name, slots }
}

function cloneBuild(build: Build): Build {
  return JSON.parse(JSON.stringify(build))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string')
}

function isValidBuildSlot(value: unknown): value is BuildSlot {
  if (!isRecord(value)) return false
  return typeof value.equipName === 'string'
    && typeof value.npcName === 'string'
    && isStringArray(value.enchants)
    && (value.cards === undefined || isStringArray(value.cards))
    && (value.transcendStage === undefined || typeof value.transcendStage === 'number')
}

function isValidBuild(value: unknown): value is Build {
  if (!isRecord(value) || typeof value.name !== 'string') return false
  if (value.jobId !== undefined && typeof value.jobId !== 'number') return false
  if (!isRecord(value.slots)) return false
  const slots = value.slots

  return EQUIP_SLOTS.every((slot) => {
    const storedSlot = slots[slot.key]
    return storedSlot === null || isValidBuildSlot(storedSlot)
  })
}

/**
 * 保存後に EQUIP_SLOTS へ部位キーが追加された場合に備え、欠けているキーを null で補完する。
 * 補完しないと旧データが検証に落ち、保存済みビルドが黙って消えてしまう。
 */
function fillMissingSlotKeys(value: unknown): unknown {
  if (!isRecord(value) || !isRecord(value.slots)) return value
  const slots = { ...value.slots }
  for (const s of EQUIP_SLOTS) {
    if (!(s.key in slots)) slots[s.key] = null
  }
  return { ...value, slots }
}

/** 保存ビルド一覧を部分回復する。壊れた要素だけを除き、健全なビルドは残す。 */
export function sanitizeBuildList(value: unknown): Build[] {
  if (!Array.isArray(value)) return []
  return value.map(fillMissingSlotKeys).filter(isValidBuild)
}

/** 単体ビルドを検証し、壊れていれば空ビルドへフォールバック */
export function sanitizeBuild(value: unknown): Build {
  const filled = fillMissingSlotKeys(value)
  return isValidBuild(filled) ? filled : createEmptyBuild()
}

/** localStorage 保存データの現行スキーマバージョン */
const BUILD_SCHEMA_VERSION = 1

function ensureBuildSlotArrays(slot: BuildSlot) {
  if (!Array.isArray(slot.enchants)) slot.enchants = []
  if (slot.cards !== undefined && !Array.isArray(slot.cards)) slot.cards = []
}

function pairedAccessorySlot(slotKey: SlotKey): SlotKey | null {
  if (slotKey === 'accessory1') return 'accessory2'
  if (slotKey === 'accessory2') return 'accessory1'
  return null
}

export const useEquipBuilder = (enchantData: Ref<EnchantNpc[]> | ComputedRef<EnchantNpc[]>) => {
  const data = computed(() => toValue(enchantData))
  // 永続化・自動保存は useLocalStorage に委譲（deep watch で data 変更を保存）
  const { data: build, loadFromStorage: loadBuild } = useLocalStorage<Build>(
    STORAGE_KEY,
    createEmptyBuild(),
    { sanitize: sanitizeBuild, version: BUILD_SCHEMA_VERSION, debounce: 300, syncAcrossTabs: true }
  )
  /** 名前付きで保存されたビルド一覧（1件壊れても健全なビルドは残す） */
  const { data: savedBuilds, loadFromStorage: loadSavedBuilds } = useLocalStorage<Build[]>(
    BUILDS_STORAGE_KEY,
    [],
    { sanitize: sanitizeBuildList, version: BUILD_SCHEMA_VERSION, debounce: 300, syncAcrossTabs: true }
  )

  // localStorageから復元
  onMounted(() => {
    loadBuild()
    loadSavedBuilds()
  })

  /** 重複しないビルド名を生成 */
  function nextBuildName() {
    const names = new Set(savedBuilds.value.map(b => b.name))
    let index = savedBuilds.value.length + 1
    let name = `ビルド${index}`
    while (names.has(name)) {
      index += 1
      name = `ビルド${index}`
    }
    return name
  }

  /** 編集中ビルドを指定名で保存（同名は上書き） */
  function saveCurrentBuildAs(name: string) {
    const trimmed = name.trim()
    if (!trimmed) return false
    build.value.name = trimmed
    const copy = cloneBuild(build.value)
    const index = savedBuilds.value.findIndex(b => b.name === trimmed)
    if (index >= 0) savedBuilds.value.splice(index, 1, copy)
    else savedBuilds.value.push(copy)
    return true
  }

  /** 保存済みビルドを編集中ビルドに読み込む */
  function loadSavedBuild(name: string) {
    const target = savedBuilds.value.find(b => b.name === name)
    if (!target) return false
    build.value = cloneBuild(target)
    return true
  }

  /** 保存済みビルドを削除 */
  function deleteSavedBuild(name: string) {
    const index = savedBuilds.value.findIndex(b => b.name === name)
    if (index >= 0) savedBuilds.value.splice(index, 1)
  }

  /** 新規ビルドを開始（編集中ビルドを空にする） */
  function newBuild() {
    build.value = createEmptyBuild(nextBuildName())
  }

  /** 装備データのキャッシュ */
  const equipCache = new Map<string, EquipInfo>()

  watch(data, () => {
    equipCache.clear()
  })

  /** 装備名からEquipInfoを検索 */
  function findEquipInfo(equipName: string, npcName: string): EquipInfo | undefined {
    const key = equipName
    if (equipCache.has(key)) return equipCache.get(key)

    let result: EquipInfo | undefined
    for (const npc of data.value) {
      for (const pkg of npc.packages) {
        for (const equip of pkg.equipments) {
          if (equip.equipName !== equipName) continue
          const info = buildEquipInfo({ npcName: npc.name, packageDescription: pkg.description, equip })
          if (result) mergeEquipInfo(result, info)
          else result = info
        }
      }
    }
    if (result) {
      const baseName = itemBaseName(equipName)
      for (const npc of data.value) {
        for (const pkg of npc.packages) {
          for (const equip of pkg.equipments) {
            if (equip.equipName === equipName || itemBaseName(equip.equipName) !== baseName) continue
            const info = buildEquipInfo({ npcName: npc.name, packageDescription: pkg.description, equip })
            if (isSameEquipVariant(result, info)) mergeSimulationSlots(result, info)
          }
        }
      }
      equipCache.set(key, result)
    }
    return result
  }

  const equipmentsBySlot = computed(() => {
    const slotResults = new Map<SlotKey, Map<string, EquipInfo>>()
    for (const slot of EQUIP_SLOTS) slotResults.set(slot.key, new Map())
    
    for (const npc of data.value) {
      for (const pkg of npc.packages) {
        for (const equip of pkg.equipments) {
          const meta = inferEquipSlotMeta(equip as EquipSlotMetaSource)
          const { equipSlot: eqSlot, equipPosition: eqPos } = meta

          for (const slot of EQUIP_SLOTS) {
            const posFilter = HEAD_POSITION_FILTER[slot.key]
            if (!matchesEquipSlot(slot.key, eqSlot)) continue
            if (posFilter && eqPos && !posFilter.some(p => eqPos.includes(p))) continue

            // 各スロットマップは独立オブジェクトが必要（後で mergeEquipInfo が破壊的更新するため）
            // だが meta の再計算は共有できる
            const info = buildEquipInfo({ npcName: npc.name, packageDescription: pkg.description, equip, meta })
            const key = equipInfoKey(info)
            const results = slotResults.get(slot.key)!
            const existing = results.get(key)
            if (existing) mergeEquipInfo(existing, info)
            else results.set(key, info)
          }
        }
      }
    }

    return new Map([...slotResults.entries()].map(([slotKey, results]) => [slotKey, [...results.values()]]))
  })

  /** 指定スロットに装備可能なアイテム一覧（位置フィルタ付き） */
  function getEquipmentsForSlot(slotKey: SlotKey): EquipInfo[] {
    return equipmentsBySlot.value.get(slotKey) ?? []
  }

  function getSlotCandidatesForEquip(equip: EquipSlotMetaSource): SlotKey[] {
    return getSlotCandidatesForEquipInfo(equip)
  }

  /** スロットに装備をセット（占有制約を自動適用） */
  function setEquip(slotKey: SlotKey, equipName: string, npcName: string) {
    build.value.slots[slotKey] = {
      equipName,
      npcName,
      enchants: [],
      cards: [],
      transcendStage: 0,
    }

    const pairedSlotKey = pairedAccessorySlot(slotKey)
    const pairedSlot = pairedSlotKey ? build.value.slots[pairedSlotKey] : null
    if (pairedSlot && pairedSlot.equipName === equipName) {
      build.value.slots[pairedSlotKey!] = null
    }

    const info = findEquipInfo(equipName, npcName)
    if (!info) return

    const skip = (key: SlotKey) => {
      build.value.slots[key] = { equipName: '（使用しない）', npcName: '', enchants: [], cards: [], transcendStage: 0 }
    }

    // 兜の占有制約
    const pos = info.equipPosition
    if (slotKey === 'headTop' && pos) {
      if (pos.includes('上中段') || pos.includes('上中下段')) skip('headMid')
      if (pos.includes('上中下段')) skip('headLow')
    }
    if (slotKey === 'headMid' && pos) {
      if (pos.includes('中下段')) skip('headLow')
    }

    // 両手武器 → 盾を使用不可
    if (slotKey === 'weapon') {
      if (isTwoHandWeapon(info)) skip('shield')
    }
  }

  /** スロットの装備を外す（制約で使用不可にしたスロットも解放） */
  function clearSlot(slotKey: SlotKey) {
    const oldInfo = build.value.slots[slotKey]
      ? findEquipInfo(build.value.slots[slotKey]!.equipName, build.value.slots[slotKey]!.npcName)
      : null

    build.value.slots[slotKey] = null

    // 制約で使用不可にしたスロットを解放
    if (oldInfo) {
      const pos = oldInfo.equipPosition
      if (slotKey === 'headTop' && pos) {
        if (pos.includes('上中段') || pos.includes('上中下段')) {
          if (build.value.slots.headMid?.equipName === '（使用しない）') build.value.slots.headMid = null
        }
        if (pos.includes('上中下段')) {
          if (build.value.slots.headLow?.equipName === '（使用しない）') build.value.slots.headLow = null
        }
      }
      if (slotKey === 'headMid' && pos?.includes('中下段')) {
        if (build.value.slots.headLow?.equipName === '（使用しない）') build.value.slots.headLow = null
      }
      if (slotKey === 'weapon') {
        if (isTwoHandWeapon(oldInfo) && build.value.slots.shield?.equipName === '（使用しない）') {
          build.value.slots.shield = null
        }
      }
    }
  }

  /** スロットを使用しないとマーク */
  function skipSlot(slotKey: SlotKey) {
    build.value.slots[slotKey] = {
      equipName: '（使用しない）',
      npcName: '',
      enchants: [],
      cards: [],
      transcendStage: 0,
    }
  }

  /** エンチャント効果を選択/解除（各エンチャントスロットにつき1つ） */
  function toggleEnchant(slotKey: SlotKey, slotIndex: number, effect: string) {
    const slot = build.value.slots[slotKey]
    if (!slot) return
    ensureBuildSlotArrays(slot)
    while (slot.enchants.length <= slotIndex) slot.enchants.push('')
    slot.enchants[slotIndex] = slot.enchants[slotIndex] === effect ? '' : effect
  }

  /** カードを選択/解除（装備のカードスロットごとに1枚） */
  function setCard(slotKey: SlotKey, cardIndex: number, cardName: string) {
    const slot = build.value.slots[slotKey]
    if (!slot || slot.equipName === '（使用しない）') return
    ensureBuildSlotArrays(slot)
    if (!slot.cards) slot.cards = []
    while (slot.cards.length <= cardIndex) slot.cards.push('')
    slot.cards[cardIndex] = slot.cards[cardIndex] === cardName ? '' : cardName
  }

  /** 装備の超越段階を設定 */
  function setTranscendStage(slotKey: SlotKey, stage: number) {
    const slot = build.value.slots[slotKey]
    if (!slot || slot.equipName === '（使用しない）') return
    ensureBuildSlotArrays(slot)
    const nextStage = Math.max(0, Math.floor(stage))
    slot.transcendStage = nextStage

    const info = findEquipInfo(slot.equipName, slot.npcName)
    if (!info) return

    groupedEnchantSlots(info.slots).forEach((group, index) => {
      const effect = slot.enchants[index]
      if (effect && !canSelectEnchantInGroup(group, effect, nextStage)) slot.enchants[index] = ''
    })
  }

  /** ビルドをリセット */
  function resetBuild() {
    build.value = createEmptyBuild(build.value.name)
  }

  /** 全選択エンチャント一覧 */
  const allSelectedEnchants = computed(() => {
    const list: { slotLabel: string; equipName: string; enchantLabel: string; effect: string }[] = []
    for (const s of EQUIP_SLOTS) {
      const slot = build.value.slots[s.key]
      if (!slot || slot.equipName === '（使用しない）') continue
      const equip = findEquipInfo(slot.equipName, slot.npcName)
      const enchantGroups = equip ? groupedEnchantSlots(equip.slots) : []
      slot.enchants.forEach((ench, i) => {
        if (!ench) return
        const enchantLabel = enchantGroups[i]?.[0]?.label || `スロット${i + 1}`
        list.push({ slotLabel: s.label, equipName: slot.equipName, enchantLabel, effect: ench })
      })
    }
    return list
  })

  return {
    build,
    savedBuilds,
    getEquipmentsForSlot,
    getSlotCandidatesForEquip,
    findEquipInfo,
    setEquip,
    clearSlot,
    skipSlot,
    toggleEnchant,
    setCard,
    setTranscendStage,
    resetBuild,
    saveCurrentBuildAs,
    loadSavedBuild,
    deleteSavedBuild,
    newBuild,
    allSelectedEnchants,
  }
}
