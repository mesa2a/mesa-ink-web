import type { EnchantCardItem } from '~/data/enchant/types'
import type { SlotKey } from '~/utils/equipSlotInference'
import { normalizeAmpersand } from '~/utils/htmlEntities'

/** ビルド上の1要素（装備・エンチャント・カード） */
export type BuildPiece = {
  type: 'equip' | 'enchant' | 'card'
  name: string
  normalized: string
  slotKey: SlotKey
  slotLabel: string
  description: string
}

export type SetRequirement = {
  name: string
  normalized: string
  met: boolean
}

export type SetEffectCandidate = {
  id: string
  sourceName: string
  sourceType: 'equip' | 'enchant' | 'card'
  sourceSlotLabel: string
  requires: SetRequirement[]
  missing: SetRequirement[]
  effectText: string
}

export type TranscendEffect = {
  id: string
  equipName: string
  slotKey: SlotKey
  slotLabel: string
  requiredStage: number
  currentStage: number
  met: boolean
  effectText: string
}

/** セット効果の名寄せ用にアイテム名を正規化（記号・空白・スロット表記を吸収） */
export function normalizeSetName(name = '') {
  return normalizeAmpersand(name)
    .replace(/[［]/g, '[')
    .replace(/[］]/g, ']')
    .replace(/\s+/g, '')
    .replace(/\[\d+\]$/g, '')
    .trim()
}

/** 名寄せキーの候補（正規化名＋空白除去版） */
export function setNameAliases(name: string) {
  const normalized = normalizeSetName(name)
  const compact = normalized.replace(/\s+/g, '')
  return [...new Set([normalized, compact].filter(Boolean))]
}

export function addSetNameAliases(set: Set<string>, name: string) {
  for (const alias of setNameAliases(name)) set.add(alias)
}

export function hasAliasInSet(name: string, set: Set<string>) {
  return setNameAliases(name).some(alias => set.has(alias))
}

/** 装備名末尾の [N] からカードスロット数を取得 */
export function equipCardSlotCount(equipName = '') {
  const match = equipName.match(/\[(\d+)\]$/)
  return match?.[1] ? Number.parseInt(match[1], 10) || 0 : 0
}

/** カード適合判定用に装備部位を大分類へ正規化 */
export function normalizeCardEquipSlot(equipSlot = '') {
  equipSlot = equipSlot.replace(/肩にかけるもの/g, '肩にかける物')
  if (!equipSlot) return ''
  if (equipSlot.includes('アクセサリー')) return 'アクセサリー'
  if (equipSlot.includes('兜')) return '兜'
  if (equipSlot.includes('鎧')) return '鎧'
  if (equipSlot.includes('盾')) return '盾'
  if (equipSlot.includes('肩にかける物')) return '肩にかける物'
  if (equipSlot.includes('靴')) return '靴'

  const weaponTerms = ['杖', '剣', '槍', '斧', '鈍器', '弓', '短剣', 'カタール', '本', 'ナックル', '楽器', '鞭', '銃', 'ライフル', 'ショットガン', 'ガトリングガン', 'グレネードガン']
  return weaponTerms.some(term => equipSlot.includes(term)) ? '武器' : equipSlot
}

export function isCardCompatible(card: EnchantCardItem, equip: { equipSlot?: string } | null) {
  const cardSlot = (card.cardSlot || '').replace(/肩にかけるもの/g, '肩にかける物')
  const equipSlot = normalizeCardEquipSlot(equip?.equipSlot || '')
  if (!cardSlot || !equipSlot) return false
  return cardSlot.includes(equipSlot)
}

/** 説明文を区切り線（―――― 等）でセクション分割 */
export function splitDescriptionSections(description = '') {
  return description
    .split(/\n?[―─]{4,}\n?/g)
    .map(section => section.trim())
    .filter(Boolean)
}

function cleanTranscendEffectText(section: string, equipName: string) {
  const normalizedEquipName = normalizeSetName(equipName)
  const lines = section
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .filter((line) => {
      const bracketOnly = line.match(/^\[([^\]\n]{1,80})\](?:の)?$/)
      return !bracketOnly || normalizeSetName(bracketOnly[1]) !== normalizedEquipName
    })
    .filter(line => !/超越段階が\d+以上の時/.test(line))

  return (lines.join('\n') || section.trim()).replace(/\n{3,}/g, '\n\n')
}

/** 説明文から超越段階効果を抽出 */
export function extractTranscendEffects(
  description: string,
  context: { equipName: string; slotKey: SlotKey; slotLabel: string; currentStage: number }
): TranscendEffect[] {
  return splitDescriptionSections(description)
    .map((section, index): TranscendEffect | null => {
      const match = section.match(/超越段階が(\d+)以上の時/)
      if (!match) return null

      const requiredStage = match[1] ? Number.parseInt(match[1], 10) || 1 : 1
      return {
        id: `${context.slotKey}__${normalizeSetName(context.equipName)}__transcend__${index}`,
        equipName: context.equipName,
        slotKey: context.slotKey,
        slotLabel: context.slotLabel,
        requiredStage,
        currentStage: context.currentStage,
        met: context.currentStage >= requiredStage,
        effectText: cleanTranscendEffectText(section, context.equipName),
      }
    })
    .filter((effect): effect is TranscendEffect => !!effect)
}

/** セクションからセット効果の条件アイテム名（[名前]）を抽出 */
export function extractConditionNames(section: string) {
  if (!/(共に装備時|セット効果)/.test(section)) return []

  const markerIndex = section.search(/共に装備時|セット効果/)
  const conditionText = markerIndex >= 0 ? section.slice(0, markerIndex) : section
  // 括弧内に改行が入る名前（例: [潜在解放\n(インクイジターXIV)]）も拾えるよう改行を許容
  const names = [...conditionText.matchAll(/\[([^\]]{1,80})\]/g)]
    .map(match => (match[1] ?? '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  return [...new Set(names)]
}

/** セット効果セクションから効果本文を抽出・整形（条件名の行を除去し長文は省略） */
export function cleanSetEffectText(section: string, requirementNames: string[]) {
  const lines = section
    .split('\n')
    .map(line => line
      .trim()
      .replace(/^.*(?:共に装備時|セット効果)[、:：]?(?:追加で)?/, '')
      .trim()
    )
    .filter(Boolean)
    .filter((line) => {
      return !requirementNames.some(name => line.includes(`[${name}]`))
    })

  const text = (lines.join('\n') || section.trim()).replace(/\n{3,}/g, '\n\n')
  return text.length > 360 ? `${text.slice(0, 360)}...` : text
}
