export interface NotebookDateParts {
  year: string
  month: string
  day: string
}

export function formatNotebookNo(articleNumber?: number | string | null): string {
  if (articleNumber === null || articleNumber === undefined) return ''
  const raw = String(articleNumber).trim()
  if (!raw) return ''
  if (/^\d+$/.test(raw)) {
    return raw.padStart(2, '0')
  }
  return raw
}

export function parseNotebookDate(createdAt?: string | Date | null): NotebookDateParts | null {
  if (!createdAt) return null

  if (createdAt instanceof Date) {
    if (Number.isNaN(createdAt.getTime())) return null
    return {
      year: String(createdAt.getFullYear()).slice(-2),
      month: String(createdAt.getMonth() + 1).padStart(2, '0'),
      day: String(createdAt.getDate()).padStart(2, '0'),
    }
  }

  const trimmed = String(createdAt).trim()
  const match = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
  if (!match) return null

  const [, year, month, day] = match
  if (!year || !month || !day) return null

  return {
    year: year.slice(-2),
    month: month.padStart(2, '0'),
    day: day.padStart(2, '0'),
  }
}
