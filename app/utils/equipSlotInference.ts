/** 装備スロットの種類 */
export const EQUIP_SLOTS = [
  { key: 'headTop', label: '兜（上段）' },
  { key: 'headMid', label: '兜（中段）' },
  { key: 'headLow', label: '兜（下段）' },
  { key: 'armor', label: '鎧' },
  { key: 'weapon', label: '武器' },
  { key: 'shield', label: '盾' },
  { key: 'garment', label: '肩にかける物' },
  { key: 'shoes', label: '靴' },
  { key: 'accessory1', label: 'アクセサリー1' },
  { key: 'accessory2', label: 'アクセサリー2' },
] as const

export type SlotKey = typeof EQUIP_SLOTS[number]['key']

/** スロットごとに公式データの部位名とマッピング */
const SLOT_TO_EQUIP_SLOTS: Record<SlotKey, string[]> = {
  headTop: ['兜'],
  headMid: ['兜'],
  headLow: ['兜'],
  weapon: ['武器', '片手杖', '鈍器', '片手剣', '両手剣', '短剣', '弓', '片手槍', '両手槍', 'カタール', '本', 'ナックル', '楽器', '鞭', '両手杖', '片手斧', '両手斧', '手裏剣', '拳銃', 'ライフル', 'ショットガン', 'ガトリングガン', 'グレネードガン'],
  armor: ['鎧'],
  garment: ['肩にかける物'],
  shoes: ['靴'],
  shield: ['盾'],
  accessory1: ['アクセサリー', 'アクセサリー(1)'],
  accessory2: ['アクセサリー', 'アクセサリー(2)'],
}

/** 兜の位置フィルタ: スロットキーに対して許可する位置 */
export const HEAD_POSITION_FILTER: Record<string, string[]> = {
  headTop: ['上段', '上中段', '上中下段'],
  headMid: ['中段', '上中段', '上中下段', '中下段'],
  headLow: ['下段', '上中下段', '中下段'],
}

/** 両手武器の系列 */
const TWO_HAND_WEAPONS = ['両手剣', '両手槍', '両手杖', '両手斧', 'カタール', '弓', 'ガトリングガン', 'グレネードガン', 'ショットガン', 'ライフル']

export type EquipSlotMetaSource = {
  equipName?: string
  equipSlot?: string
  equipPosition?: string
  itemDescription?: string
}

const DESCRIPTION_FIELD = {
  series: '\u7cfb\u5217',
  position: '\u4f4d\u7f6e',
}

const EQUIP_SLOT_NAME = {
  head: '\u515c',
  armor: '\u93a7',
  weapon: '\u6b66\u5668',
  shield: '\u76fe',
  garment: '\u80a9\u306b\u304b\u3051\u308b\u7269',
  shoes: '\u9774',
  accessory: '\u30a2\u30af\u30bb\u30b5\u30ea\u30fc',
}

const HEAD_POSITION_NAME = {
  top: '\u4e0a\u6bb5',
  mid: '\u4e2d\u6bb5',
  low: '\u4e0b\u6bb5',
}

const HEAD_NAME_TERMS = [
  '\u5e3d\u5b50',
  '\u30ad\u30e3\u30c3\u30d7',
  '\u30af\u30e9\u30a6\u30f3',
  '\u30b5\u30fc\u30af\u30ec\u30c3\u30c8',
  '\u30c6\u30a3\u30a2\u30e9',
  '\u30d8\u30eb\u30e0',
  '\u515c',
  '\u738b\u51a0',
  '\u30ea\u30dc\u30f3',
  '\u30d8\u30a2\u30d0\u30f3\u30c9',
  '\u30d5\u30a7\u30b6\u30fc',
  '\u4eee\u9762',
  '\u30de\u30b9\u30af',
  '\u30b0\u30e9\u30b9',
  '\u773c\u93e1',
  '\u30b4\u30fc\u30b0\u30eb',
  '\u8033',
  '\u53e3',
  '\u30cd\u30b3\u30df\u30df',
  '\u30f4\u30a7\u30fc\u30eb',
  '\u30d5\u30fc\u30c9',
]

const HEAD_MID_NAME_TERMS = [
  '\u4e2d\u6bb5',
  '\u30b0\u30e9\u30b9',
  '\u773c\u93e1',
  '\u30b4\u30fc\u30b0\u30eb',
  '\u8033',
  '\u4eee\u9762',
  '\u30de\u30b9\u30af',
]

const HEAD_LOW_NAME_TERMS = ['\u4e0b\u6bb5', '\u304f\u308f\u3048', '\u53e3']

const ARMOR_NAME_TERMS = [
  '\u93a7',
  '\u30a2\u30fc\u30de\u30fc',
  '\u30e1\u30a4\u30eb',
  '\u30b9\u30fc\u30c4',
  '\u30ed\u30fc\u30d6',
  '\u5236\u670d',
  '\u30b3\u30fc\u30c8',
  '\u30d7\u30ec\u30fc\u30c8',
  '\u30c9\u30ec\u30b9',
]

const GARMENT_NAME_TERMS = [
  '\u80a9',
  '\u30de\u30f3\u30c8',
  '\u30de\u30d5\u30e9\u30fc',
  '\u30b1\u30fc\u30d7',
  '\u30a6\u30a3\u30f3\u30b0',
  '\u30dd\u30fc\u30eb\u30c9\u30ed\u30f3',
  '\u30b7\u30e7\u30fc\u30eb',
  '\u30b9\u30ab\u30fc\u30d5',
]

const SHOES_NAME_TERMS = [
  '\u9774',
  '\u30d6\u30fc\u30c4',
  '\u30b7\u30e5\u30fc\u30ba',
  '\u30ec\u30c3\u30b0',
  '\u30b5\u30f3\u30c0\u30eb',
]

const SHIELD_NAME_TERMS = ['\u76fe', '\u30b7\u30fc\u30eb\u30c9', '\u30ac\u30fc\u30c9', '\u30d0\u30c3\u30af\u30e9\u30fc']

const ACCESSORY_NAME_TERMS = [
  '\u30ea\u30f3\u30b0',
  '\u6307\u8f2a',
  '\u30cd\u30c3\u30af\u30ec\u30b9',
  '\u30da\u30f3\u30c0\u30f3\u30c8',
  '\u30a4\u30e4\u30ea\u30f3\u30b0',
  '\u30d6\u30ed\u30fc\u30c1',
  '\u30c1\u30c3\u30d7',
  '\u30d0\u30c3\u30b8',
  '\u30d9\u30eb\u30c8',
  '\u8155\u8f2a',
  '\u30a2\u30df\u30e5\u30ec\u30c3\u30c8',
]

const WEAPON_NAME_TERMS = [
  '\u30bd\u30fc\u30c9',
  '\u5263',
  '\u6756',
  '\u5f13',
  '\u30ab\u30bf\u30fc\u30eb',
  '\u65a7',
  '\u69cd',
  '\u920d\u5668',
  '\u30ca\u30c3\u30af\u30eb',
  '\u697d\u5668',
  '\u97ad',
  '\u672c',
  '\u77ed\u5263',
  '\u30e9\u30a4\u30d5\u30eb',
  '\u30b7\u30e7\u30c3\u30c8\u30ac\u30f3',
  '\u30ac\u30c8\u30ea\u30f3\u30b0',
  '\u30b0\u30ec\u30cd\u30fc\u30c9',
]

function includesAny(text: string, terms: string[]) {
  return terms.some(term => text.includes(term))
}

function getDescriptionField(description = '', label: string) {
  const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return description.match(new RegExp(`^\\s*${escapedLabel}\\s*[:\uff1a]\\s*(.+)$`, 'm'))?.[1]?.trim() || ''
}

function inferHeadPosition(equipName = '') {
  if (includesAny(equipName, HEAD_LOW_NAME_TERMS)) return HEAD_POSITION_NAME.low
  if (includesAny(equipName, HEAD_MID_NAME_TERMS)) return HEAD_POSITION_NAME.mid
  return HEAD_POSITION_NAME.top
}

export function inferEquipSlotMeta(equip: EquipSlotMetaSource) {
  const equipName = equip.equipName || ''
  const itemDescription = equip.itemDescription || ''
  let equipSlot = equip.equipSlot || getDescriptionField(itemDescription, DESCRIPTION_FIELD.series)
  let equipPosition = equip.equipPosition || getDescriptionField(itemDescription, DESCRIPTION_FIELD.position)

  if (!equipSlot) {
    if (includesAny(equipName, HEAD_NAME_TERMS)) {
      equipSlot = EQUIP_SLOT_NAME.head
      equipPosition ||= inferHeadPosition(equipName)
    } else if (includesAny(equipName, ARMOR_NAME_TERMS)) {
      equipSlot = EQUIP_SLOT_NAME.armor
    } else if (includesAny(equipName, GARMENT_NAME_TERMS)) {
      equipSlot = EQUIP_SLOT_NAME.garment
    } else if (includesAny(equipName, SHOES_NAME_TERMS)) {
      equipSlot = EQUIP_SLOT_NAME.shoes
    } else if (includesAny(equipName, SHIELD_NAME_TERMS)) {
      equipSlot = EQUIP_SLOT_NAME.shield
    } else if (includesAny(equipName, WEAPON_NAME_TERMS)) {
      equipSlot = EQUIP_SLOT_NAME.weapon
    } else if (includesAny(equipName, ACCESSORY_NAME_TERMS)) {
      equipSlot = EQUIP_SLOT_NAME.accessory
    }
  }

  if (equipSlot.includes(EQUIP_SLOT_NAME.head) && !equipPosition) {
    equipPosition = inferHeadPosition(equipName)
  }

  return { equipSlot, equipPosition }
}

function getItemSeries(description = '') {
  return getDescriptionField(description, DESCRIPTION_FIELD.series)
}

export function isTwoHandWeapon(equip: { equipSlot?: string; itemDescription?: string }) {
  const series = getItemSeries(equip.itemDescription || '')
  return TWO_HAND_WEAPONS.some(weaponType =>
    (equip.equipSlot || '').includes(weaponType) || series.includes(weaponType)
  )
}

export function matchesEquipSlot(slotKey: SlotKey, equipSlot = '') {
  if (slotKey === 'accessory1') {
    return equipSlot === 'アクセサリー' || equipSlot === 'アクセサリー(1)'
  }
  if (slotKey === 'accessory2') {
    return equipSlot === 'アクセサリー' || equipSlot === 'アクセサリー(2)'
  }

  return SLOT_TO_EQUIP_SLOTS[slotKey].some(slotName => equipSlot.includes(slotName))
}

export function getSlotCandidatesForEquipInfo(equip: EquipSlotMetaSource): SlotKey[] {
  const { equipSlot: eqSlot, equipPosition: eqPos } = inferEquipSlotMeta(equip)

  return EQUIP_SLOTS
    .map(slot => slot.key)
    .filter((slotKey) => {
      if (!matchesEquipSlot(slotKey, eqSlot)) return false

      const posFilter = HEAD_POSITION_FILTER[slotKey]
      return !(posFilter && eqPos && !posFilter.some(p => eqPos.includes(p)))
    })
}
