<!-- pages/tool/monster-map/index.vue -->
<template>
  <div class="boss-guide-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'ツール一覧', to: '/ro/tool' }, { text: 'モンスター検索' }]" />
    </div>
    <div class="boss-guide-header">
      <h1 class="boss-guide-title">モンスター検索</h1>
      <p class="boss-guide-desc">モンスター名から出現マップ・配置数・ドロップを検索</p>
      <div class="mm-data-notice">
        <p class="mm-data-date" v-if="metaData">データ更新日: {{ metaData.updatedAt }}</p>
        <p class="mm-data-source">
          本ツールのデータは<a href="https://rotool.gungho.jp/" target="_blank" rel="noopener">RO公式ツール</a>から取得しています。
          権利者からの要請があった場合は速やかに対応いたします。
        </p>
        <p class="mm-data-caution">
          データは参考情報としてご利用ください。本ツールの表示とゲーム内表示が異なる場合は、ゲーム内表示を優先してください。
        </p>
        <p class="mm-data-caution">
          ドロップ率の%表記は、公式ツールの色分け（rateクラス）から推定した範囲であり、公式に公開された数値ではありません。
          推定の根拠は<NuxtLink to="/ro/blog/2026-04-03">ドロップ率の色分けの考察記事</NuxtLink>をご覧ください。
        </p>
      </div>
    </div>

    <!-- ローディング / エラー -->
    <ToolDataStatus :pending="pending" :error="error" @retry="refresh" />

    <template v-if="monsterData && !pending && !error">
      <section class="mm-search-controls" aria-label="検索条件">
      <!-- お気に入り・履歴 -->
      <div v-if="favorites.length > 0 || history.length > 0" class="mm-quick-access">
        <!-- お気に入り -->
        <div v-if="favorites.length > 0" class="mm-quick-section">
          <span class="mm-quick-label">&#9733; お気に入り</span>
          <button
            v-for="fav in favorites.filter(f => f.type === 'monster')"
            :key="fav.name"
            class="mm-quick-btn mm-quick-fav"
            @click="searchQuery = fav.name"
          >{{ fav.name }}</button>
        </div>
        <!-- 履歴 -->
        <div v-if="monsterHistory.length > 0" class="mm-quick-section">
          <span class="mm-quick-label">履歴</span>
          <button
            v-for="h in monsterHistory"
            :key="h.name"
            class="mm-quick-btn"
            @click="searchQuery = h.name"
          >{{ h.name }}</button>
          <button class="mm-quick-clear" @click="clearHistory">クリア</button>
        </div>
      </div>

      <!-- 検索バー -->
      <div class="mm-search-row">
        <BossSearchBar
          v-model="searchQuery"
          placeholder="モンスター名で検索…"
        />
        <div class="mm-drop-search-wrap">
          <BossSearchBar
            v-model="dropSearch"
            placeholder="ドロップアイテムで検索…"
          />
          <button
            v-if="dropSearch"
            type="button"
            class="mm-match-toggle"
            :class="{ active: dropExact }"
            :aria-pressed="dropExact"
            @click="dropExact = !dropExact"
          >
            {{ dropExact ? '完全一致' : '部分一致' }}
          </button>
        </div>
        <BossSearchBar
          v-model="mapFilter"
          placeholder="出現マップで絞り込み…"
        />
      </div>

      <!-- フィルタ・ソートバー -->
      <div class="mm-settings-row">
      <MonsterMapFilterBar
        v-model:element-filter="elementFilter"
        v-model:race-filter="raceFilter"
        v-model:size-filter="sizeFilter"
        v-model:type-filter="typeFilter"
        :available-elements="availableElements"
        :available-races="availableRaces"
        :available-sizes="availableSizes"
        :available-types="availableTypes"
        @reset="resetFilters"
      />

      <!-- HIT/FLEE入力 -->
      <div class="mm-battle-calc">
        <label class="mm-battle-input">
          <span class="mm-battle-label">自分のHIT</span>
          <input v-model.number="playerHit" type="number" inputmode="numeric" class="mm-battle-field" placeholder="0" min="0" max="9999">
        </label>
        <label class="mm-battle-input">
          <span class="mm-battle-label">自分のFLEE</span>
          <input v-model.number="playerFlee" type="number" inputmode="numeric" class="mm-battle-field" placeholder="0" min="0" max="9999">
        </label>
        <span v-if="playerHit || playerFlee" class="mm-battle-hint">命中率・回避率がテーブルとカードに表示されます</span>
      </div>

      <!-- 結果件数 + ビュー切替 -->
      <div class="mm-toolbar">
        <p v-if="isSearching" class="mm-result-count" role="status" aria-live="polite" aria-atomic="true">
          {{ filteredMonsters.length }} 件ヒット
          <button v-if="isSearching" class="mm-share-btn" @click="copyShareUrl">
            {{ shareFailed ? 'コピーできませんでした' : (shareCopied ? 'コピー済み' : 'URL共有') }}
          </button>
          <span class="mm-sr-only" aria-live="polite">{{ shareStatus }}</span>
        </p>
        <div class="mm-view-toggle" role="group" aria-label="検索結果の表示形式">
          <button
            type="button"
            class="mm-view-btn"
            :class="{ active: viewMode === 'card' }"
            aria-label="カード表示"
            :aria-pressed="viewMode === 'card'"
            @click="viewMode = 'card'"
          >
            <LayoutList :size="16" />
          </button>
          <button
            type="button"
            class="mm-view-btn"
            :class="{ active: viewMode === 'table' }"
            aria-label="テーブル表示"
            :aria-pressed="viewMode === 'table'"
            @click="viewMode = 'table'"
          >
            <Table :size="16" />
          </button>
        </div>
      </div>
      </div>
      </section>

      <!-- カード表示 -->
      <div v-if="viewMode === 'card'" class="mm-list">
        <MonsterMapCard
          v-for="monster in displayedMonsters"
          :key="monster.name"
          :monster="monster"
          :is-fav="isFavorite(monster.jname, 'monster')"
          :hit-rate="playerHit ? calcHitRate(monster.hit100) : 0"
          :flee-rate="playerFlee ? calcFleeRate(monster.flee95) : 0"
          :max-mobs95="playerFlee ? calcMaxMobs95(monster.flee95) : 0"
          @toggle-favorite="toggleFavorite($event, 'monster')"
          @filter-by-map="mapFilter = $event"
        />

        <button
          v-if="filteredMonsters.length > displayLimit"
          class="mm-load-more"
          @click="displayLimit += 30"
        >
          もっと見る（残り {{ filteredMonsters.length - displayLimit }} 件）
        </button>

        <p v-if="isSearching && !hasResults" class="mm-search-empty">
          該当するモンスターが見つかりませんでした
        </p>

        <p v-if="!isSearching" class="mm-search-empty">
          モンスター名を入力するか、フィルタで絞り込んでください
        </p>
      </div>

      <!-- テーブル表示 -->
      <div v-else class="mm-table-view">
        <MonsterMapTable
          :monsters="displayedMonsters"
          :sort-key="sortKey"
          :sort-order="sortOrder"
          :selected-name="selectedMonster?.name ?? null"
          :calc-hit-rate="playerHit ? (v: number) => calcHitRate(v) : undefined"
          :calc-flee-rate="playerFlee ? (v: number) => calcFleeRate(v) : undefined"
          :calc-max-mobs95="playerFlee ? (v: number) => calcMaxMobs95(v) : undefined"
          :drop-match-info="dropMatchInfo"
          @sort="toggleSort"
          @select="selectMonster"
        />

        <button
          v-if="filteredMonsters.length > displayLimit"
          class="mm-load-more"
          @click="displayLimit += 30"
        >
          もっと見る（残り {{ filteredMonsters.length - displayLimit }} 件）
        </button>

        <p v-if="isSearching && !hasResults" class="mm-search-empty">
          該当するモンスターが見つかりませんでした
        </p>

        <p v-if="!isSearching" class="mm-search-empty">
          モンスター名を入力するか、フィルタで絞り込んでください
        </p>

        <!-- フローティングカード -->
        <MonsterMapFloating
          :monster="selectedMonster"
          :is-fav="selectedMonster ? isFavorite(selectedMonster.jname, 'monster') : false"
          :hit-rate="selectedMonster && playerHit ? calcHitRate(selectedMonster.hit100) : 0"
          :flee-rate="selectedMonster && playerFlee ? calcFleeRate(selectedMonster.flee95) : 0"
          :max-mobs95="selectedMonster && playerFlee ? calcMaxMobs95(selectedMonster.flee95) : 0"
          @close="selectedMonster = null"
          @toggle-favorite="toggleFavorite($event, 'monster')"
          @filter-by-map="mapFilter = $event"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { MonsterEntry } from '~/data/monster-map/types'
import { LayoutList, Table } from 'lucide-vue-next'
import { debounce } from '~/utils/debounce'

definePageMeta({
  layout: 'game',
  viewTransition: 'always'
})

useGameMeta({
  title: 'モンスター検索',
  description: 'ラグナロクオンラインのモンスターを名前で検索し、出現マップ・配置数・ドロップアイテムを確認できるツールです。',
  path: '/ro/tool/monster-map',
})

// JSONを非同期で読み込み（JSバンドルに含めない）
const { data: monsterData, pending, error, refresh } = useFetch<MonsterEntry[]>('/data/monster-map.json', {
  lazy: true,
  server: false,
  deep: false,
})

// メタデータ（更新日）
const { data: metaData } = useFetch<{ updatedAt: string; source: string }>('/data/monster-map-meta.json', {
  lazy: true,
  server: false,
})

const {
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
} = useMonsterMapSearch(computed(() => monsterData.value ?? []))

const route = useRoute()
const hasExplicitViewMode = route.query.view === 'card' || route.query.view === 'table'
const defaultViewMode = ref<'card' | 'table'>('table')
const viewMode = ref<'card' | 'table'>(hasExplicitViewMode ? route.query.view as 'card' | 'table' : defaultViewMode.value)

// 命中・回避計算
const { playerHit, playerFlee, calcHitRate, calcFleeRate, calcMaxMobs95 } = useBattleCalc()

// URLクエリパラメータから検索ワードを復元（サニタイズ付き）
if (route.query.q) searchQuery.value = sanitizeQueryParam(route.query.q)
if (route.query.drop) dropSearch.value = sanitizeQueryParam(route.query.drop)
if (route.query.map) mapFilter.value = sanitizeQueryParam(route.query.map)
if (route.query.elem) elementFilter.value = sanitizeQueryParam(route.query.elem)
if (route.query.race) raceFilter.value = sanitizeQueryParam(route.query.race)
// サイズは静的な選択肢なので、既知の値のみ許可
if (route.query.size) {
  const size = sanitizeQueryParam(route.query.size)
  if (availableSizes.includes(size)) sizeFilter.value = size
}
if (route.query.type) typeFilter.value = sanitizeQueryParam(route.query.type)

// 属性・種族・タイプの選択肢はデータ読み込み後に確定するため、
// 確定した時点で共有URL由来の不正値を破棄する（select が存在しない値で固まるのを防ぐ）
if (elementFilter.value || raceFilter.value || typeFilter.value) {
  let queryFiltersValidated = false
  watch(monsterData, (data) => {
    if (queryFiltersValidated || !data || data.length === 0) return
    queryFiltersValidated = true
    if (elementFilter.value && !availableElements.value.includes(elementFilter.value)) elementFilter.value = ''
    if (raceFilter.value && !availableRaces.value.includes(raceFilter.value)) raceFilter.value = ''
    if (typeFilter.value && !availableTypes.value.includes(typeFilter.value)) typeFilter.value = ''
  }, { immediate: true })
}
// 並び順も共有URLから復元（既知のキー・向きのみ許可）
if (route.query.sort && SORT_OPTIONS.some(o => o.key === route.query.sort)) {
  sortKey.value = sanitizeQueryParam(route.query.sort) as typeof sortKey.value
}
if (route.query.order === 'asc' || route.query.order === 'desc') {
  sortOrder.value = route.query.order
}
// スマホはカード表示を既定にする。明示的な共有URL（?view=...）は優先する。
onMounted(() => {
  if (!window.matchMedia('(max-width: 768px), (pointer: coarse) and (max-width: 1024px)').matches) return
  defaultViewMode.value = 'card'
  if (!hasExplicitViewMode) viewMode.value = 'card'
})

// 検索履歴・お気に入り
const { history, favorites, addHistory, clearHistory, toggleFavorite, isFavorite } = useSearchHistory()
const monsterHistory = computed(() => history.value.filter(h => h.type === 'monster').slice(0, 8))

// 表示件数の制限（パフォーマンス対策）
const displayLimit = ref(30)

const displayedMonsters = computed(() =>
  filteredMonsters.value.slice(0, displayLimit.value)
)

// テーブルで選択中のモンスター
const selectedMonster = ref<MonsterEntry | null>(null)

function selectMonster(monster: MonsterEntry) {
  selectedMonster.value = selectedMonster.value?.name === monster.name ? null : monster
  if (selectedMonster.value) {
    addHistory(monster.jname, 'monster')
  }
}

// 現在の状態から共有用クエリを組み立てる（履歴に残さず replace で反映）
const router = useRouter()
function currentQuery(): Record<string, string> {
  const query: Record<string, string> = {}
  if (searchQuery.value) query.q = searchQuery.value
  if (dropSearch.value) query.drop = dropSearch.value
  if (mapFilter.value) query.map = mapFilter.value
  if (elementFilter.value) query.elem = elementFilter.value
  if (raceFilter.value) query.race = raceFilter.value
  if (sizeFilter.value) query.size = sizeFilter.value
  if (typeFilter.value) query.type = typeFilter.value
  // 既定（名前・昇順）以外のときだけ並び順を共有URLに残す
  if (sortKey.value !== 'jname' || sortOrder.value !== 'asc') {
    query.sort = sortKey.value
    query.order = sortOrder.value
  }
  // 端末ごとの既定以外のときだけビューモードを残す
  if (viewMode.value !== defaultViewMode.value) query.view = viewMode.value
  // 選択中モンスターも共有（開き直したときに詳細を復元）
  if (selectedMonster.value) query.sel = selectedMonster.value.name
  return query
}

const syncFilterQuery = debounce(() => {
  router.replace({ query: currentQuery() })
}, 180)

async function replaceQueryPreservingScroll() {
  if (!import.meta.client) {
    await router.replace({ query: currentQuery() })
    return
  }

  const left = window.scrollX
  const top = window.scrollY
  await router.replace({ query: currentQuery() })
  await nextTick()

  // Vue Router can apply its scroll behavior after a query-only navigation.
  // Restore again on the next frame so opening or closing the detail panel
  // never moves the result list underneath the user.
  window.scrollTo(left, top)
  requestAnimationFrame(() => window.scrollTo(left, top))
}

onBeforeUnmount(() => syncFilterQuery.cancel())

// 検索条件が変わったら表示件数をリセット＆選択解除。URL更新は打鍵をまとめる。
watch([searchQuery, dropSearch, mapFilter, elementFilter, raceFilter, sizeFilter, typeFilter, sortKey, sortOrder], () => {
  displayLimit.value = 30
  selectedMonster.value = null
  syncFilterQuery()
})

// 選択モンスター・ビューモードの変化もURLへ反映（選択解除で sel が消える）
watch([selectedMonster, viewMode], () => {
  void replaceQueryPreservingScroll()
})

// データ読込後に共有URLの選択モンスター（sel=内部名）を復元
watch(monsterData, (list) => {
  if (!list || selectedMonster.value) return
  const sel = route.query.sel ? sanitizeQueryParam(route.query.sel) : ''
  if (!sel) return
  const found = list.find(m => m.name === sel)
  if (found) selectedMonster.value = found
}, { immediate: true })

// URL共有
const shareCopied = ref(false)
const shareFailed = ref(false)
// スクリーンリーダー向けのコピー結果アナウンス（aria-live）
const shareStatus = computed(() =>
  shareFailed.value ? 'コピーできませんでした' : (shareCopied.value ? 'URLをコピーしました' : ''),
)

/** navigator.clipboard 非対応/権限拒否時の従来手段によるコピー */
function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

async function copyShareUrl() {
  shareFailed.value = false
  const url = window.location.href
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url)
    } else if (!legacyCopy(url)) {
      throw new Error('copy failed')
    }
    shareCopied.value = true
    setTimeout(() => { shareCopied.value = false }, 2000)
  } catch {
    // コピーできない環境では、ユーザーが手動コピーできるよう案内する
    shareFailed.value = legacyCopy(url) ? false : true
    if (!shareFailed.value) {
      shareCopied.value = true
      setTimeout(() => { shareCopied.value = false }, 2000)
    } else {
      setTimeout(() => { shareFailed.value = false }, 4000)
    }
  }
}

// ビュー切替時に選択解除
watch(viewMode, () => {
  selectedMonster.value = null
})
</script>

<style lang="scss">
@use '~/assets/css/boss-guide.scss';
@use '~/assets/css/monster-map.scss';
</style>

<style lang="scss" scoped>
// スクリーンリーダー専用（視覚的に隠す）
.mm-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.mm-load-more {
  width: 100%;
  min-height: 2.75rem;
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

.mm-search-row {
  max-width: none;
  margin: 0 auto;
  display: flex;
  gap: 0.5rem;

  :deep(.boss-search-bar) {
    flex: 1;
    max-width: none;
    padding: 0;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0.35rem;
    padding: 0 0.5rem 0.2rem;

    :deep(.boss-search-bar) {
      padding: 0;
    }

    :deep(.boss-search-input) {
      min-height: 2.75rem;
      padding-top: 0.45rem;
      padding-bottom: 0.45rem;
    }
  }
}

.mm-drop-search-wrap {
  flex: 1;
  display: flex;
  align-items: center;

  :deep(.boss-search-bar) {
    flex: 1;
  }
}

.mm-match-toggle {
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-light, #888);
  background: #fff;
  cursor: pointer;
  white-space: nowrap;
  margin-right: 0.5rem;
  transition: all 0.15s;

  @media (max-width: 768px) {
    min-height: 2.75rem;
    margin-right: 0;
  }

  &:hover {
    border-color: var(--color-primary, #cb312f);
  }

  &.active {
    background: var(--color-primary, #cb312f);
    border-color: var(--color-primary, #cb312f);
    color: #fff;
  }
}
</style>
