import type { SlotKey } from '~/utils/equipSlotInference'
import { compressMigText, encodeUnit } from '~/utils/ratorioMig'
import { normalizeAmpersand } from '~/utils/htmlEntities'

export type RatorioIdMap = {
  generatedAt: string
  source: string
  items: Record<string, number>
  cards: Record<string, number>
  enchants: Record<string, number>
}

export type RatorioBuildSlotInput = {
  slotKey: SlotKey
  slotLabel: string
  equipName: string
  cards: string[]
  enchants: string[]
  transcendStage: number
}

export type RatorioExportResult = {
  url: string
  reflectedCount: number
  unmappedItems: string[]
  unmappedCards: string[]
  unmappedEnchants: string[]
}

export type RatorioExportOptions = {
  /** ROラトリオのジョブID（mig.job.dat.js準拠）。未指定ならDEFAULT_JOB_ID。 */
  jobId?: number
}

const RATORIO_CALC_URL = 'https://roratorio-hub.github.io/ratorio/ro4/m/calcx.html'
const REFINE_FIXED_VALUE = 10
const DEFAULT_JOB_ID = 66 // Dragon Knight. Keeps high-level general equipment loadable until users pick their job.
const DEFAULT_BASE_LEVEL = 275
const DEFAULT_JOB_LEVEL = 60

/** ROラトリオのジョブ選択肢（mig.job.dat.js のジョブIDに対応）。3次職・4次職のみ掲載。 */
export const RATORIO_JOB_GROUPS: Array<{ label: string; jobs: Array<{ id: number; label: string }> }> = [
  {
    label: '4次職',
    jobs: [
      { id: 66, label: 'ドラゴンナイト' },
      { id: 71, label: 'マイスター' },
      { id: 72, label: 'インペリアルガード' },
      { id: 67, label: 'シャドウクロス' },
      { id: 73, label: 'アビスチェイサー' },
      { id: 68, label: 'カーディナル' },
      { id: 74, label: 'インクイジター' },
      { id: 69, label: 'ウィンドホーク' },
      { id: 83, label: 'ナイトウォッチ' },
      { id: 70, label: 'アークメイジ' },
      { id: 77, label: 'エレメンタルマスター' },
      { id: 78, label: 'バイオロ' },
      { id: 75, label: 'トルバドゥール' },
      { id: 76, label: 'トルヴェール' },
      { id: 79, label: '天帝' },
      { id: 80, label: 'ソウルアセティック' },
      { id: 81, label: '蜃気楼' },
      { id: 82, label: '不知火' },
      { id: 84, label: 'ハイパーノービス' },
      { id: 85, label: 'スピリットハンドラー' },
      { id: 86, label: 'ドルイド' },
      { id: 87, label: 'カルノス' },
      { id: 88, label: 'アリテア' },
    ],
  },
  {
    label: '3次職',
    jobs: [
      { id: 46, label: 'ルーンナイト' },
      { id: 52, label: 'ロイヤルガード' },
      { id: 51, label: 'メカニック' },
      { id: 58, label: 'ジェネティック' },
      { id: 47, label: 'ギロチンクロス' },
      { id: 53, label: 'シャドウチェイサー' },
      { id: 48, label: 'アークビショップ' },
      { id: 54, label: '修羅' },
      { id: 49, label: 'レンジャー' },
      { id: 55, label: 'ミンストレル' },
      { id: 56, label: 'ワンダラー' },
      { id: 50, label: 'ウォーロック' },
      { id: 57, label: 'ソーサラー' },
      { id: 59, label: '影狼' },
      { id: 60, label: '朧' },
      { id: 62, label: 'リベリオン' },
      { id: 63, label: 'サモナー' },
      { id: 64, label: '星帝' },
      { id: 65, label: 'ソウルリーパー' },
      { id: 61, label: 'スーパーノービス' },
    ],
  },
]

export const RATORIO_DEFAULT_JOB_ID = DEFAULT_JOB_ID

const SLOT_TO_REGION_ID: Partial<Record<SlotKey, number>> = {
  weapon: 0,
  headTop: 2,
  headMid: 3,
  headLow: 4,
  shield: 5,
  armor: 6,
  garment: 7,
  shoes: 8,
  accessory1: 9,
  accessory2: 10,
}

const REFINABLE_SLOTS = new Set<SlotKey>(['weapon', 'headTop', 'shield', 'armor', 'garment', 'shoes'])
const IGNORED_ENCHANT_NAMES = new Set(['付与なし'])

const EQUIP_REGION_PROP_ORDER = [
  0, // right hand
  1, // left hand
  5, // shield
  2, // head top
  3, // head mid
  4, // head under
  6, // body
  7, // shoulder
  8, // foot
  9, // accessory 1
  10, // accessory 2
  11, // arrow
]

function encodeVersionUnit() {
  return encodeUnit([
    [801, 12],
    [1, 6],
  ])
}

function encodeCharaUnit(jobId: number) {
  return encodeUnit([
    [802, 12],
    [1, 6],
    [1, 1],
    [0, 1],
    [jobId, 7],
    [DEFAULT_BASE_LEVEL, 9],
    [DEFAULT_JOB_LEVEL, 7],
    [1, 8],
    [1, 8],
    [1, 8],
    [1, 8],
    [1, 8],
    [1, 8],
    [0, 7],
    [0, 7],
    [0, 7],
    [0, 7],
    [0, 7],
    [0, 7],
  ])
}

function encodeEquipRegionUnit(regionIds: number[]) {
  const selectedRegions = new Set(regionIds)
  let ctrlFlag = 0
  const values: Array<[number, number]> = []

  EQUIP_REGION_PROP_ORDER.forEach((regionId, index) => {
    if (!selectedRegions.has(regionId)) return
    ctrlFlag |= (1 << index)
    values.push([regionId + 1, 6])
  })

  return encodeUnit([
    [804, 12],
    [1, 6],
    [1, 2],
    [ctrlFlag, 12],
    ...values,
  ])
}

function encodeEquipableUnit(params: {
  regionId: number
  itemId: number
  refine: number
  cardIds: number[]
  transcendStage: number
}) {
  const propValues: Array<[number, number]> = [
    [params.itemId, 14],
    [params.refine, 4],
    [0, 10],
    [params.cardIds[0] || 0, 16],
    [0, 10],
    [params.cardIds[1] || 0, 16],
    [0, 10],
    [params.cardIds[2] || 0, 16],
    [0, 10],
    [params.cardIds[3] || 0, 16],
    [0, 9],
    [0, 9],
    [0, 9],
    [0, 9],
    [0, 9],
    [0, 9],
    [0, 9],
    [0, 9],
    [0, 9],
    [0, 9],
    [Math.min(Math.max(params.transcendStage, 0), 7), 3],
  ]

  let ctrlFlag = 0
  const compacted: Array<[number, number]> = []
  propValues.forEach(([value, length], index) => {
    if (value <= 0) return
    ctrlFlag |= (1 << index)
    compacted.push([value, length])
  })

  return encodeUnit([
    [803, 12],
    [3, 6],
    [params.regionId + 1, 6],
    [0, 6],
    [ctrlFlag, 21],
    ...compacted,
  ])
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean))]
}

function normalizeRatorioLookupName(name = '') {
  return normalizeAmpersand(name)
}

function lookupId(map: Record<string, number>, name = '') {
  const normalized = normalizeRatorioLookupName(name)
  return map[name] || map[normalized] || map[normalized.replace(/&/g, '＆')] || 0
}

export function createRatorioUrl(
  slots: RatorioBuildSlotInput[],
  idMap: RatorioIdMap | null,
  options: RatorioExportOptions = {},
): RatorioExportResult {
  const jobId = Number.isFinite(options.jobId) ? Number(options.jobId) : DEFAULT_JOB_ID
  const unmappedItems: string[] = []
  const unmappedCards: string[] = []
  const unmappedEnchants: string[] = []
  const equipUnits: string[] = []
  const regionIds: number[] = []

  if (!idMap) {
    return { url: '', reflectedCount: 0, unmappedItems: [], unmappedCards: [], unmappedEnchants: [] }
  }

  for (const slot of slots) {
    const regionId = SLOT_TO_REGION_ID[slot.slotKey]
    if (regionId === undefined) continue

    const itemId = lookupId(idMap.items, slot.equipName)
    if (!itemId) {
      unmappedItems.push(`${slot.slotLabel}: ${slot.equipName}`)
      continue
    }

    const cardIds: number[] = []
    for (const cardName of slot.cards.filter(Boolean)) {
      const cardId = lookupId(idMap.cards, cardName) || lookupId(idMap.cards, cardName.replace(/カード$/, ''))
      if (cardId && cardIds.length < 4) cardIds.push(cardId)
      else if (cardId) unmappedCards.push(`${slot.slotLabel}: ${cardName}（ラトリオの4枠上限を超過）`)
      else unmappedCards.push(`${slot.slotLabel}: ${cardName}`)
    }
    for (const enchantName of slot.enchants.filter(Boolean)) {
      if (IGNORED_ENCHANT_NAMES.has(enchantName)) continue
      const enchantId = lookupId(idMap.enchants, enchantName) || lookupId(idMap.cards, enchantName)
      if (enchantId && cardIds.length < 4) cardIds.push(enchantId)
      else if (enchantId) unmappedEnchants.push(`${slot.slotLabel}: ${enchantName}（ラトリオの4枠上限を超過）`)
      else unmappedEnchants.push(`${slot.slotLabel}: ${enchantName}`)
    }

    regionIds.push(regionId)
    equipUnits.push(encodeEquipableUnit({
      regionId,
      itemId,
      refine: REFINABLE_SLOTS.has(slot.slotKey) ? REFINE_FIXED_VALUE : 0,
      cardIds,
      transcendStage: slot.transcendStage || 0,
    }))
  }

  if (equipUnits.length === 0) {
    return {
      url: '',
      reflectedCount: 0,
      unmappedItems: unique(unmappedItems),
      unmappedCards: unique(unmappedCards),
      unmappedEnchants: unique(unmappedEnchants),
    }
  }

  const dataText = [
    encodeVersionUnit(),
    encodeCharaUnit(jobId),
    encodeEquipRegionUnit(regionIds),
    ...equipUnits,
  ].join('')

  return {
    url: `${RATORIO_CALC_URL}?${compressMigText(dataText)}`,
    reflectedCount: equipUnits.length,
    unmappedItems: unique(unmappedItems),
    unmappedCards: unique(unmappedCards),
    unmappedEnchants: unique(unmappedEnchants),
  }
}
