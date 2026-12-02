/** ボスデータの型定義 */

export interface BossData {
  /** ボスのフロア/場所 */
  floor: string
  /** ボス名 */
  name: string
  /** 属性 (例: "闇3 / 悪魔 / 大") */
  attr?: string
  /** 属性クラス (例: "闇") */
  attrClass?: string
  /** ルート表示 (表/裏 など) */
  route?: { label: string; class: string }
  /** 必須/推奨耐性タグ */
  resistTags?: Array<{ text: string; critical?: boolean }>
  /** 特徴・スキル説明 (HTML文字列) */
  features?: string[]
  /** 対策リスト (HTML文字列) */
  strategies?: string[]
  /** 対策セクションタイトル (デフォルト: "対策") */
  strategyTitle?: string
  /** ギミック情報 (ベテルギウス用) */
  gimmicks?: Array<{ label: string; desc: string; danger?: boolean }>
  /** 最終ボスフラグ */
  isFinal?: boolean
}

export interface BossSection {
  /** セクション見出し */
  heading?: string
  /** セクション内ボス一覧 */
  bosses: BossData[]
}
