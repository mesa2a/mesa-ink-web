import { describe, it, expect } from 'vitest'
import { ref } from 'vue'
import { useSetEffectCalculation } from '~/composables/useSetEffectCalculation'
import type { Build } from '~/composables/useEquipBuilder'
import type { EquipInfo } from '~/utils/equipInfo'

function makeBuild(slots: Partial<Build['slots']>): Build {
  return { name: 'test', slots: slots as Build['slots'] }
}

const emptyDetail = ref<Record<string, any>>({})

describe('useSetEffectCalculation', () => {
  it('装備が無ければピースもセット効果も空', () => {
    const build = ref(makeBuild({}))
    const calc = useSetEffectCalculation({
      build,
      findEquipInfo: () => undefined,
      effectDetailData: emptyDetail,
      cardDetailData: emptyDetail,
    })
    expect(calc.selectedBuildPieces.value).toEqual([])
    expect(calc.setEffectCandidates.value).toEqual([])
    expect(calc.activeSetEffects.value).toEqual([])
  })

  it('相互参照するセット装備が揃うと成立セット効果になる', () => {
    const build = ref(
      makeBuild({
        weapon: { equipName: '剣A', npcName: '', enchants: [], cards: [] },
        shield: { equipName: '盾B', npcName: '', enchants: [], cards: [] },
      })
    )
    const descriptions: Record<string, string> = {
      剣A: '[盾B]と共に装備時、ATK+10',
      盾B: '',
    }
    const findEquipInfo = (equipName: string): EquipInfo | undefined =>
      ({ itemDescription: descriptions[equipName] ?? '' } as EquipInfo)

    const calc = useSetEffectCalculation({
      build,
      findEquipInfo,
      effectDetailData: emptyDetail,
      cardDetailData: emptyDetail,
    })

    expect(calc.selectedBuildPieces.value).toHaveLength(2)
    expect(calc.activeSetEffects.value).toHaveLength(1)
    expect(calc.activeSetEffects.value[0].effectText).toContain('ATK+10')
    expect(calc.activeSetEffects.value[0].missing).toHaveLength(0)
  })

  it('片方しか装備していなければ「あと少し」に入る', () => {
    const build = ref(
      makeBuild({
        weapon: { equipName: '剣A', npcName: '', enchants: [], cards: [] },
      })
    )
    const findEquipInfo = (equipName: string): EquipInfo | undefined =>
      ({ itemDescription: equipName === '剣A' ? '[盾B]と共に装備時、ATK+10' : '' } as EquipInfo)

    const calc = useSetEffectCalculation({
      build,
      findEquipInfo,
      effectDetailData: emptyDetail,
      cardDetailData: emptyDetail,
    })

    expect(calc.activeSetEffects.value).toHaveLength(0)
    expect(calc.nearSetEffects.value).toHaveLength(1)
    expect(calc.nearSetEffects.value[0].missing.map(m => m.name)).toContain('盾B')
  })
})
