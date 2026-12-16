export const RO_PAPER_CONDITIONS = ['fresh', 'worn', 'tears'] as const
export type RoPaperCondition = typeof RO_PAPER_CONDITIONS[number]
export const DEFAULT_RO_PAPER_CONDITION = 'worn'

export function normalizeRoPaperCondition(value: unknown): RoPaperCondition {
  return RO_PAPER_CONDITIONS.find(condition => condition === value) ?? DEFAULT_RO_PAPER_CONDITION
}
