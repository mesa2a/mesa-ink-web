import type { ComputedRef, Ref } from 'vue'
import { computed } from 'vue'
import type { EnchantCardItem, EnchantRelatedItem } from '~/data/enchant/types'
import type { Build } from '~/composables/useEquipBuilder'
import type { EquipInfo } from '~/utils/equipInfo'
import { EQUIP_SLOTS } from '~/utils/equipSlotInference'
import {
  addSetNameAliases,
  cleanSetEffectText,
  extractConditionNames,
  normalizeSetName,
  setNameAliases,
  splitDescriptionSections,
  type BuildPiece,
  type SetEffectCandidate,
} from '~/utils/equipSetEffects'

interface SetEffectCalculationDeps {
  build: Ref<Build>
  findEquipInfo: (equipName: string, npcName: string) => EquipInfo | undefined
  effectDetailData: Ref<Record<string, EnchantRelatedItem>> | ComputedRef<Record<string, EnchantRelatedItem>>
  cardDetailData: Ref<Record<string, EnchantCardItem>> | ComputedRef<Record<string, EnchantCardItem>>
}

/**
 * 装備ビルドのセット効果計算ロジック（旧 EquipBuilderPanel.vue から抽出）。
 * 選択中の装備・エンチャント・カードを「ピース」として正規化し、
 * 成立済み／あと少しのセット効果と、対象トークン集合を算出する。
 */
export const useSetEffectCalculation = (deps: SetEffectCalculationDeps) => {
  const { build, findEquipInfo, effectDetailData, cardDetailData } = deps

  /** 選択中の全ピース（装備・エンチャント・カード）を正規化して列挙 */
  const selectedBuildPieces = computed<BuildPiece[]>(() => {
    const pieces: BuildPiece[] = []

    for (const s of EQUIP_SLOTS) {
      const slot = build.value.slots[s.key]
      if (!slot || slot.equipName === '（使用しない）') continue

      const equip = findEquipInfo(slot.equipName, slot.npcName)
      pieces.push({
        type: 'equip',
        name: slot.equipName,
        normalized: normalizeSetName(slot.equipName),
        slotKey: s.key,
        slotLabel: s.label,
        description: equip?.itemDescription || '',
      })

      for (const enchant of slot.enchants) {
        if (!enchant) continue
        pieces.push({
          type: 'enchant',
          name: enchant,
          normalized: normalizeSetName(enchant),
          slotKey: s.key,
          slotLabel: s.label,
          description: effectDetailData.value?.[enchant]?.itemDescription || '',
        })
      }

      for (const card of slot.cards || []) {
        if (!card) continue
        pieces.push({
          type: 'card',
          name: card,
          normalized: normalizeSetName(card),
          slotKey: s.key,
          slotLabel: s.label,
          description: cardDetailData.value?.[card]?.itemDescription || '',
        })
      }
    }

    return pieces
  })

  /** 選択中ピースから派生する全セット名エイリアス */
  const selectedSetNames = computed(() => {
    const set = new Set<string>()
    for (const piece of selectedBuildPieces.value) addSetNameAliases(set, piece.name)
    return set
  })

  function hasSelectedSetName(name: string) {
    return setNameAliases(name).some(alias => selectedSetNames.value.has(alias))
  }

  /** ピースの説明文から抽出したセット効果候補（成立条件・不足条件付き） */
  const setEffectCandidates = computed<SetEffectCandidate[]>(() => {
    const candidates = new Map<string, SetEffectCandidate>()

    for (const piece of selectedBuildPieces.value) {
      if (!piece.description) continue

      const sections = splitDescriptionSections(piece.description)

      for (const section of sections) {
        const conditionNames = extractConditionNames(section)
        if (conditionNames.length === 0) continue

        const requirementNames = [...new Set([piece.name, ...conditionNames])]
        const normalizedRequirements = [...new Set(requirementNames.map(normalizeSetName).filter(Boolean))]
        if (normalizedRequirements.length < 2) continue

        const requires = normalizedRequirements.map((normalized) => {
          const name = requirementNames.find(req => normalizeSetName(req) === normalized) || normalized
          return {
            name,
            normalized,
            met: hasSelectedSetName(name),
          }
        })
        const missing = requires.filter(req => !req.met)
        const effectText = cleanSetEffectText(section, requirementNames)
        const id = `${normalizedRequirements.slice().sort().join('__')}__${normalizeSetName(effectText).slice(0, 80)}`

        if (!candidates.has(id)) {
          candidates.set(id, {
            id,
            sourceName: piece.name,
            sourceType: piece.type,
            sourceSlotLabel: piece.slotLabel,
            requires,
            missing,
            effectText,
          })
        }
      }
    }

    return [...candidates.values()].sort((a, b) => a.missing.length - b.missing.length || a.sourceName.localeCompare(b.sourceName, 'ja'))
  })

  /** すべての条件を満たして成立しているセット効果 */
  const activeSetEffects = computed(() => setEffectCandidates.value.filter(effect => effect.missing.length === 0))
  /** あと1〜2個で成立するセット効果（上位12件） */
  const nearSetEffects = computed(() => setEffectCandidates.value.filter(effect => effect.missing.length > 0 && effect.missing.length <= 2).slice(0, 12))

  /** 成立セット効果に寄与する全トークン名 */
  const activeSetTokenNames = computed(() => {
    const set = new Set<string>()
    for (const effect of activeSetEffects.value) {
      for (const req of effect.requires) addSetNameAliases(set, req.name)
    }
    return set
  })

  /** あと少しのセット効果のうち、既に満たしている要件のトークン名 */
  const nearSetTokenNames = computed(() => {
    const set = new Set<string>()
    for (const effect of nearSetEffects.value) {
      for (const req of effect.requires) {
        if (req.met) addSetNameAliases(set, req.name)
      }
    }
    return set
  })

  return {
    selectedBuildPieces,
    selectedSetNames,
    setEffectCandidates,
    activeSetEffects,
    nearSetEffects,
    activeSetTokenNames,
    nearSetTokenNames,
  }
}
