import { describe, expect, it } from 'vitest'

import { cardinalSurvey2026Summer } from '../../data/cardinal-survey-2026-summer'

describe('cardinalSurvey2026Summer', () => {
  it('keeps the headline totals consistent', () => {
    const typeTotal = cardinalSurvey2026Summer.types.reduce((sum, type) => sum + type.count, 0)
    const explicitTotal = cardinalSurvey2026Summer.types.reduce((sum, type) => sum + type.explicit, 0)
    const inferredTotal = cardinalSurvey2026Summer.types.reduce((sum, type) => sum + type.inferred, 0)

    expect(typeTotal).toBe(cardinalSurvey2026Summer.total)
    expect(explicitTotal).toBe(39)
    expect(inferredTotal).toBe(32)
    expect(explicitTotal + inferredTotal).toBe(cardinalSurvey2026Summer.total)
    expect(cardinalSurvey2026Summer.searchedPosts).toBeGreaterThan(cardinalSurvey2026Summer.total)
  })

  it('contains every base and trait status for every build type', () => {
    expect(cardinalSurvey2026Summer.baseLabels).toHaveLength(6)
    expect(cardinalSurvey2026Summer.traitLabels).toHaveLength(6)

    for (const type of cardinalSurvey2026Summer.types) {
      expect(type.baseStatus.map(status => status.label)).toEqual(cardinalSurvey2026Summer.baseLabels)
      expect(type.traitStatus.map(status => status.label)).toEqual(cardinalSurvey2026Summer.traitLabels)

      for (const status of [...type.baseStatus, ...type.traitStatus]) {
        const displayedTotal = status.values.reduce((sum, entry) => sum + entry.count, 0)
        expect(displayedTotal + (status.otherCount ?? 0)).toBe(type.count)
        status.values.forEach(entry => expect(entry.count).toBeGreaterThan(0))
      }
    }
  })

  it('records concrete status values instead of threshold totals', () => {
    const magic = cardinalSurvey2026Summer.types.find(type => type.key === 'magic')
    const support = cardinalSurvey2026Summer.types.find(type => type.key === 'support')
    const physical = cardinalSurvey2026Summer.types.find(type => type.key === 'physical')

    expect(magic?.traitStatus.find(status => status.label === 'SPL')?.values).toContainEqual({ value: 110, count: 25 })
    expect(support?.traitStatus.find(status => status.label === 'STA')?.values).toContainEqual({ value: 100, count: 15 })
    expect(physical?.traitStatus.find(status => status.label === 'POW')?.values).toContainEqual({ value: 110, count: 9 })
  })

  it('provides a visual equipment summary for all nine slots', () => {
    for (const type of cardinalSurvey2026Summer.types) {
      expect(type.equipment).toHaveLength(9)

      for (const slot of type.equipment) {
        expect(slot.slot).not.toBe('')
        expect(slot.icon).not.toBe('')
        expect(slot.entries.length).toBeGreaterThan(0)
      }
    }
  })
})
