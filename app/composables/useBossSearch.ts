import type { Ref } from 'vue'
import type { BossSection } from '~/data/bosses/types'

/**
 * ボス名検索・フィルター機能を提供するcomposable
 */
export const useBossSearch = (sections: BossSection[], externalQuery?: Ref<string>) => {
  const searchQuery = externalQuery ?? ref('')

  const filteredSections = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    if (!q) return sections

    return sections
      .map(section => ({
        ...section,
        bosses: section.bosses.filter(boss =>
          boss.name.toLowerCase().includes(q) ||
          boss.floor.toLowerCase().includes(q) ||
          boss.attr?.toLowerCase().includes(q) ||
          boss.resistTags?.some(tag => tag.text.toLowerCase().includes(q))
        ),
      }))
      .filter(section => section.bosses.length > 0)
  })

  const hasResults = computed(() => filteredSections.value.length > 0)
  const isSearching = computed(() => searchQuery.value.trim().length > 0)

  return {
    searchQuery,
    filteredSections,
    hasResults,
    isSearching,
  }
}
