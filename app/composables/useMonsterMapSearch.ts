import type { MonsterEntry } from '~/data/monster-map/types'
import type { ComputedRef, Ref } from 'vue'
import { computed, getCurrentScope, onScopeDispose, ref, toValue, watch } from 'vue'
import type { SortKey, SortOrder } from '~/utils/monsterFilter'
import { filterMonsters, findMonsterDrop, sortMonsters } from '~/utils/monsterFilter'
import { normalizeSearchText } from '~/utils/searchText'
import { debounce } from '~/utils/debounce'

// テキスト入力の重い再計算（全件フィルタ＋ソート）を間引くための遅延（ms）
const SEARCH_DEBOUNCE_MS = 200

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'jname', label: '名前' },
  { key: 'level', label: 'Lv' },
  { key: 'hp', label: 'HP' },
  { key: 'atk', label: 'Atk' },
  { key: 'matk', label: 'Matk' },
  { key: 'def', label: 'Def' },
  { key: 'mdef', label: 'Mdef' },
  { key: 'baseExp', label: 'BaseExp' },
  { key: 'jobExp', label: 'JobExp' },
  { key: 'flee95', label: '95%Flee' },
  { key: 'hit100', label: '100%Hit' },
]

export const useMonsterMapSearch = (data: Ref<MonsterEntry[]> | ComputedRef<MonsterEntry[]>) => {
  const searchQuery = ref('')
  const dropSearch = ref('')
  const dropExact = ref(false)
  const mapFilter = ref('')
  const elementFilter = ref('')
  const raceFilter = ref('')
  const sizeFilter = ref('')
  const typeFilter = ref('')
  const sortKey = ref<SortKey>('jname')
  const sortOrder = ref<SortOrder>('asc')

  // テキスト入力は即時に v-model へ反映しつつ、フィルタ計算に使う値は遅延させる。
  // （入力の引っかかりを防ぎつつ、全 3000 件超の再計算を打鍵ごとに走らせない）
  const debouncedQuery = ref('')
  const debouncedDrop = ref('')
  const debouncedMap = ref('')
  const syncQuery = debounce((v: string) => { debouncedQuery.value = v }, SEARCH_DEBOUNCE_MS)
  const syncDrop = debounce((v: string) => { debouncedDrop.value = v }, SEARCH_DEBOUNCE_MS)
  const syncMap = debounce((v: string) => { debouncedMap.value = v }, SEARCH_DEBOUNCE_MS)
  watch(searchQuery, v => syncQuery(v))
  watch(dropSearch, v => syncDrop(v))
  watch(mapFilter, v => syncMap(v))
  if (getCurrentScope()) {
    onScopeDispose(() => {
      syncQuery.cancel()
      syncDrop.cancel()
      syncMap.cancel()
    })
  }

  const dataRef = computed(() => toValue(data))

  // データから選択肢を生成
  const availableElements = computed(() => {
    const set = new Set<string>()
    for (const m of dataRef.value) {
      if (m.element) set.add(m.element.replace(/[0-9]/g, ''))
    }
    return [...set].sort()
  })

  const availableRaces = computed(() => {
    const set = new Set<string>()
    for (const m of dataRef.value) {
      if (m.race) set.add(m.race)
    }
    return [...set].sort()
  })

  const availableSizes = ['小', '中', '大']
  const availableTypes = computed(() => {
    const set = new Set<string>()
    for (const m of dataRef.value) {
      if (m.type) set.add(m.type)
    }
    return [...set].sort()
  })

  const filteredMonsters = computed(() => sortMonsters(
    filterMonsters(dataRef.value, {
      query: debouncedQuery.value,
      drop: debouncedDrop.value,
      dropExact: dropExact.value,
      map: debouncedMap.value,
      element: elementFilter.value,
      race: raceFilter.value,
      size: sizeFilter.value,
      type: typeFilter.value,
    }),
    sortKey.value,
    sortOrder.value,
  ))

  /** ドロップ検索中のアイテムのドロップ率情報をモンスター名→rate/nameでマッピング */
  const dropMatchInfo = computed(() => {
    const map = new Map<string, { name: string; rate: number }>()
    if (!normalizeSearchText(debouncedDrop.value)) return map

    for (const m of filteredMonsters.value) {
      const found = findMonsterDrop(m, debouncedDrop.value, dropExact.value)
      if (found) map.set(m.name, { name: found.name, rate: found.rate })
    }
    return map
  })

  const hasResults = computed(() => filteredMonsters.value.length > 0)
  const isSearching = computed(() =>
    searchQuery.value.trim().length > 0 ||
    dropSearch.value.trim().length > 0 ||
    mapFilter.value.trim().length > 0 ||
    elementFilter.value !== '' ||
    raceFilter.value !== '' ||
    sizeFilter.value !== '' ||
    typeFilter.value !== ''
  )

  const toggleSort = (key: SortKey) => {
    if (sortKey.value === key) {
      sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortKey.value = key
      sortOrder.value = key === 'jname' ? 'asc' : 'desc'
    }
  }

  const resetFilters = () => {
    searchQuery.value = ''
    dropSearch.value = ''
    dropExact.value = false
    mapFilter.value = ''
    elementFilter.value = ''
    raceFilter.value = ''
    sizeFilter.value = ''
    typeFilter.value = ''
    sortKey.value = 'jname'
    sortOrder.value = 'asc'
    // 遅延反映のフィルタ値も即座にクリア（リセットの体感を損なわないため）
    debouncedQuery.value = ''
    debouncedDrop.value = ''
    debouncedMap.value = ''
  }

  return {
    searchQuery,
    dropSearch,
    dropExact,
    dropMatchInfo,
    mapFilter,
    elementFilter,
    raceFilter,
    sizeFilter,
    typeFilter,
    sortKey,
    sortOrder,
    availableElements,
    availableRaces,
    availableSizes,
    availableTypes,
    filteredMonsters,
    hasResults,
    isSearching,
    resetFilters,
    toggleSort,
  }
}
