import type { MapEntry } from '~/data/monster-map/types'
import type { ComputedRef, Ref } from 'vue'
import type { MapSortKey, MapSortOrder } from '~/utils/mapFilter'
import { filterMaps, sortMaps } from '~/utils/mapFilter'

export const MAP_SORT_OPTIONS: { key: MapSortKey; label: string }[] = [
  { key: 'mapName', label: 'マップ名' },
  { key: 'monsterCount', label: '種類数' },
  { key: 'totalSpawn', label: '総配置数' },
  { key: 'totalBaseExp', label: '総BaseExp' },
  { key: 'totalJobExp', label: '総JobExp' },
]

export const useMapSearch = (data: Ref<MapEntry[]> | ComputedRef<MapEntry[]>) => {
  const searchQuery = ref('')
  const sortKey = ref<MapSortKey>('mapName')
  const sortOrder = ref<MapSortOrder>('asc')

  const dataRef = computed(() => toValue(data))

  const filteredMaps = computed(() => sortMaps(
    filterMaps(dataRef.value, searchQuery.value),
    sortKey.value,
    sortOrder.value,
  ))

  const hasResults = computed(() => filteredMaps.value.length > 0)
  const isSearching = computed(() => searchQuery.value.trim().length > 0)

  const toggleSort = (key: MapSortKey) => {
    if (sortKey.value === key) {
      sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortKey.value = key
      sortOrder.value = key === 'mapName' ? 'asc' : 'desc'
    }
  }

  const resetFilters = () => {
    searchQuery.value = ''
    sortKey.value = 'mapName'
    sortOrder.value = 'asc'
  }

  return {
    searchQuery,
    sortKey,
    sortOrder,
    filteredMaps,
    hasResults,
    isSearching,
    resetFilters,
    toggleSort,
  }
}
