<!-- pages/tool/map-search/index.vue -->
<template>
  <div class="boss-guide-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'ツール一覧', to: '/ro/tool' }, { text: 'マップ検索' }]" />
    </div>
    <div class="boss-guide-header">
      <h1 class="boss-guide-title">マップ検索</h1>
      <p class="boss-guide-desc">エリアから選択、またはマップ名・モンスター名で検索。マップ同士の比較も可能</p>
      <div class="mm-data-notice">
        <p class="mm-data-date" v-if="metaData">データ更新日: {{ metaData.updatedAt }}</p>
        <p class="mm-data-source">
          本ツールのデータは<a href="https://rotool.gungho.jp/" target="_blank" rel="noopener">RO公式ツール</a>から取得しています。
          権利者からの要請があった場合は速やかに対応いたします。
        </p>
      </div>
    </div>

    <ToolDataStatus :pending="pending" :error="error" @retry="refresh" />

    <template v-if="mapData && !pending && !error">
      <!-- 検索バー -->
      <BossSearchBar
        v-model="searchQuery"
        placeholder="マップ名・モンスター名で検索…"
      />

      <!-- ソートバー -->
      <div class="mm-filter-bar">
        <div class="mm-sort-row" role="group" aria-label="検索結果の並び替え">
          <span class="mm-sort-label">並び替え:</span>
          <button
            v-for="opt in sortOptions"
            :key="opt.key"
            type="button"
            class="mm-sort-btn"
            :class="{ active: sortKey === opt.key }"
            :aria-pressed="sortKey === opt.key"
            :aria-label="sortButtonLabel(opt)"
            @click="toggleSort(opt.key)"
          >
            {{ opt.label }}
            <span v-if="sortKey === opt.key" class="mm-sort-arrow">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span>
          </button>
        </div>
      </div>

      <!-- 比較パネル -->
      <MapCompare
        :maps="compareMaps"
        @remove="toggleCompare"
        @clear="compareMaps = []"
      />

      <!-- 2カラム: エリアナビ + マップ一覧 -->
      <div class="map-layout">
        <!-- 左: エリアナビ -->
        <aside class="map-layout-nav">
          <MapAreaNav
            :maps="allMaps"
            :selected-group-id="selectedAreaId"
            @select="selectArea"
          />
        </aside>

        <!-- 右: マップ一覧 -->
        <div class="map-layout-main">
          <!-- 結果件数 -->
          <p
            v-if="isSearching || selectedAreaId"
            class="mm-result-count"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {{ currentMaps.length }} 件{{ selectedAreaLabel ? ` — ${selectedAreaLabel}` : '' }}
          </p>

          <div class="map-list-inner">
            <MapCard
              v-for="map in displayedMaps"
              :key="map.mapFile"
              :map="map"
              :comparing="compareSet.has(map.mapFile)"
              @toggle-compare="toggleCompare"
            />

            <button
              v-if="currentMaps.length > displayLimit"
              class="mm-load-more"
              @click="displayLimit += 30"
            >
              もっと見る（残り {{ currentMaps.length - displayLimit }} 件）
            </button>

            <p v-if="(isSearching || selectedAreaId) && currentMaps.length === 0" class="mm-search-empty">
              該当するマップが見つかりませんでした
            </p>

            <p v-if="!isSearching && !selectedAreaId" class="mm-search-empty">
              左のエリアから選択するか、検索してください
            </p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { MapEntry } from '~/data/monster-map/types'
import { areaCategories, getAreaForMap } from '~/data/monster-map/area-groups'
import { MAP_SORT_OPTIONS } from '~/composables/useMapSearch'

definePageMeta({
  layout: 'game',
  viewTransition: 'always'
})

useGameMeta({
  title: 'マップ検索',
  description: 'ラグナロクオンラインのマップを検索し、出現モンスター一覧を確認。マップ同士の比較も可能です。',
  path: '/ro/tool/map-search',
  noindex: true,
})

const { data: mapData, pending, error, refresh } = useFetch<MapEntry[]>('/data/map-monsters.json', {
  lazy: true,
  server: false,
})

const { data: metaData } = useFetch<{ updatedAt: string; source: string }>('/data/monster-map-meta.json', {
  lazy: true,
  server: false,
})

const allMaps = computed(() => mapData.value ?? [])

const {
  searchQuery,
  sortKey,
  sortOrder,
  filteredMaps,
  hasResults,
  isSearching,
  toggleSort,
} = useMapSearch(allMaps)

const sortOptions = MAP_SORT_OPTIONS

function sortButtonLabel(option: { key: string; label: string }) {
  if (sortKey.value !== option.key) return `${option.label}で並び替え`
  return `${option.label}、${sortOrder.value === 'asc' ? '昇順' : '降順'}`
}

// URLクエリパラメータから検索ワードを復元（サニタイズ付き）
const route = useRoute()
if (route.query.q) {
  searchQuery.value = sanitizeQueryParam(route.query.q)
}

// エリア選択
const selectedAreaId = ref<string | null>(null)

const selectedAreaLabel = computed(() => {
  if (!selectedAreaId.value) return ''
  for (const cat of areaCategories) {
    for (const g of cat.groups) {
      if (g.id === selectedAreaId.value) return g.name
    }
  }
  return ''
})

function selectArea(groupId: string) {
  // 同じエリアをクリックで解除
  if (selectedAreaId.value === groupId) {
    selectedAreaId.value = null
  } else {
    selectedAreaId.value = groupId
    searchQuery.value = ''
  }
  displayLimit.value = 30
}

// エリアフィルタ適用後のマップ
const areaFilteredMaps = computed(() => {
  if (!selectedAreaId.value) return []
  const id = selectedAreaId.value
  // エリアに属するパターンを取得
  let patterns: string[] = []
  for (const cat of areaCategories) {
    for (const g of cat.groups) {
      if (g.id === id) { patterns = g.patterns; break }
    }
    if (patterns.length) break
  }
  const regexes = patterns.map(p => new RegExp(p))
  return allMaps.value.filter(m => regexes.some(r => r.test(m.mapFile)))
})

// 検索結果 or エリア選択結果
const currentMaps = computed(() => {
  if (isSearching.value) return filteredMaps.value
  if (selectedAreaId.value) return areaFilteredMaps.value
  return []
})

const displayLimit = ref(30)
const displayedMaps = computed(() => currentMaps.value.slice(0, displayLimit.value))

// 比較機能
const compareMaps = ref<MapEntry[]>([])
const compareSet = computed(() => new Set(compareMaps.value.map(m => m.mapFile)))

function toggleCompare(map: MapEntry) {
  const idx = compareMaps.value.findIndex(m => m.mapFile === map.mapFile)
  if (idx >= 0) {
    compareMaps.value.splice(idx, 1)
  } else {
    compareMaps.value.push(map)
  }
}

watch([searchQuery, sortKey, sortOrder], () => {
  displayLimit.value = 30
  if (searchQuery.value) selectedAreaId.value = null
})
</script>

<style lang="scss">
@use '~/assets/css/boss-guide.scss';
@use '~/assets/css/monster-map.scss';
@use '~/assets/css/map-search.scss';
</style>

<style lang="scss" scoped>
.mm-load-more {
  width: 100%;
  padding: 0.75rem;
  border: 1px dashed var(--color-border, #e5e7eb);
  border-radius: 8px;
  background: #fff;
  color: var(--color-primary, #cb312f);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: var(--color-primary, #cb312f);
    background: rgba(203, 49, 47, 0.03);
  }
}

:deep(.boss-search-bar) {
  max-width: 1280px;
}
</style>
