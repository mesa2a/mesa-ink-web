/** エンチャントスロット */
export interface EnchantSlot {
  label: string
  refineRequired: number
  requiredTranscendStage?: number
  effects: string[]
  failureType?: 'safe' | 'destroy' | 'unknown'
}

/** 装備のエンチャント情報 */
export interface EnchantEquipment {
  equipName: string
  equipSlot?: string
  equipPosition?: string
  equipJob?: string
  itemId?: string
  itemUrl?: string
  itemIcon?: string
  itemDescription?: string
  canFail: boolean
  noFail: boolean
  slots: EnchantSlot[]
}

/** パッケージ（パッケージ/キャンペーン単位） */
export interface EnchantPackage {
  name: string
  description: string
  equipments: EnchantEquipment[]
}

/** NPC */
export interface EnchantNpc {
  id: string
  name: string
  packages: EnchantPackage[]
}

/** 逆引き検索結果 */
export interface EnchantSearchResult {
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
  failureType: 'safe' | 'destroy' | 'mixed' | 'unknown'
  failureLabel: string
  failureNote: string
  canFail: boolean
  noFail: boolean
}

/** 装備説明文内から参照される公式アイテム情報 */
export interface EnchantRelatedItem {
  itemName: string
  itemId: string
  itemUrl: string
  itemIcon?: string
  itemDescription: string
}

/** カード公式アイテム情報 */
export interface EnchantCardItem extends EnchantRelatedItem {
  cardSlot?: string
}

/** スキルの基準値（固定詠唱・クールタイム等の本来値、単位は秒） */
export interface SkillBase {
  /** スキル名（special-enchant.json の効果文中の [スキル名] と一致させる） */
  name: string
  /** 固定詠唱時間（秒） */
  fixedCast?: number
  /** 変動詠唱時間（秒） */
  variableCast?: number
  /** 再使用待機時間（クールタイム・秒） */
  cooldown?: number
  /** スキルディレイ（後ディレイ・秒） */
  afterDelay?: number
}
