export const MAX_BOOKMARK_IMPORT_BYTES = 1_000_000
export const MAX_IMPORTED_BOOKMARKS = 1_000
export const MAX_IMPORTED_CATEGORIES = 100

export interface BookmarkImportDocument {
  bookmarks: Array<{
    slug: string
    title: string
    category: string
    addedAt: string
    lastVisited?: string
    memo?: string
    tags: string[]
    customCategory?: string
    priority: 'high' | 'medium' | 'low'
    color?: string
  }>
  customCategories?: Array<{
    id: string
    name: string
    color: string
    icon: string
    description?: string
  }>
}

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null && !Array.isArray(value)
)

const isBoundedString = (value: unknown, maxLength: number, allowEmpty = true): value is string => (
  typeof value === 'string' &&
  value.length <= maxLength &&
  (allowEmpty || value.trim().length > 0)
)

const isOptionalBoundedString = (value: unknown, maxLength: number) => (
  value === undefined || isBoundedString(value, maxLength)
)

const isValidBookmark = (value: unknown) => {
  if (!isRecord(value)) return false
  if (!isBoundedString(value.slug, 300, false)) return false
  if (!isBoundedString(value.title, 500)) return false
  if (!isBoundedString(value.category, 100)) return false
  if (!isBoundedString(value.addedAt, 64, false) || Number.isNaN(Date.parse(value.addedAt))) return false
  if (!isOptionalBoundedString(value.lastVisited, 64)) return false
  if (!isOptionalBoundedString(value.memo, 10_000)) return false
  if (!isOptionalBoundedString(value.customCategory, 100)) return false
  if (!isOptionalBoundedString(value.color, 64)) return false
  if (!['high', 'medium', 'low'].includes(String(value.priority))) return false
  if (!Array.isArray(value.tags) || value.tags.length > 50) return false
  return value.tags.every(tag => isBoundedString(tag, 100, false))
}

const isValidCategory = (value: unknown) => {
  if (!isRecord(value)) return false
  return isBoundedString(value.id, 100, false) &&
    isBoundedString(value.name, 200, false) &&
    isBoundedString(value.color, 64) &&
    isBoundedString(value.icon, 32) &&
    isOptionalBoundedString(value.description, 1_000)
}

export const validateBookmarkImport = (value: unknown): value is BookmarkImportDocument => {
  if (!isRecord(value) || !Array.isArray(value.bookmarks)) return false
  if (value.bookmarks.length > MAX_IMPORTED_BOOKMARKS) return false
  if (!value.bookmarks.every(isValidBookmark)) return false

  if (value.customCategories !== undefined) {
    if (!Array.isArray(value.customCategories)) return false
    if (value.customCategories.length > MAX_IMPORTED_CATEGORIES) return false
    if (!value.customCategories.every(isValidCategory)) return false
  }

  return true
}
