/**
 * 装備ビルダーへ追加する装備の最小情報。
 * ビルダー内のセット要件補完（不足装備の追加）などで使う。
 */
export interface BuilderEquipTarget {
  equipName: string
  npcName: string
  equipSlot?: string
  equipPosition?: string
}
