import { describe, expect, it } from 'vitest'
import {
  MAX_BOOKMARK_IMPORT_BYTES,
  validateBookmarkImport,
} from '../../app/utils/bookmarkImportValidation'

const validBookmark = {
  slug: 'lesson-01',
  title: 'HTML入門',
  category: 'html',
  addedAt: '2026-07-12T00:00:00.000Z',
  tags: ['入門'],
  priority: 'medium',
}

describe('bookmark import validation', () => {
  it('accepts an exported bookmark document', () => {
    expect(validateBookmarkImport({ bookmarks: [validBookmark], customCategories: [] })).toBe(true)
  })

  it('rejects malformed bookmark fields and categories', () => {
    expect(validateBookmarkImport({ bookmarks: [{ ...validBookmark, tags: '入門' }] })).toBe(false)
    expect(validateBookmarkImport({ bookmarks: [validBookmark], customCategories: [{}] })).toBe(false)
  })

  it('rejects excessively large collections', () => {
    expect(validateBookmarkImport({ bookmarks: Array.from({ length: 1001 }, () => validBookmark) })).toBe(false)
    expect(MAX_BOOKMARK_IMPORT_BYTES).toBe(1_000_000)
  })
})
