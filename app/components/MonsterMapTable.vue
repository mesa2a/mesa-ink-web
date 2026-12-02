<template>
  <div class="mm-table-wrap">
    <!-- 列選択 -->
    <details class="mm-column-settings">
      <summary class="mm-column-settings-summary">
        <Columns3 :size="16" aria-hidden="true" />
        <span>表示列</span>
        <span class="mm-column-settings-count">{{ visibleColumns.length }}/{{ ALL_COLUMNS.length }}</span>
      </summary>
      <div class="mm-col-selector" role="group" aria-label="テーブルの表示列">
        <label v-for="col in ALL_COLUMNS" :key="col.key" class="mm-col-checkbox">
          <input type="checkbox" :checked="visibleKeys.has(col.key)" @change="toggleColumn(col.key)">
          <span>{{ col.label }}</span>
        </label>
      </div>
    </details>

    <table class="mm-table">
      <thead>
        <tr>
          <!-- 名前は常に表示 -->
          <th class="mm-th-name" :aria-sort="ariaSort('jname')">
            <button type="button" class="mm-th-sort-btn" @click="$emit('sort', 'jname')">
              名前 <SortArrow field="jname" :sort-key="sortKey" :sort-order="sortOrder" />
            </button>
          </th>
          <template v-for="col in visibleColumns" :key="col.key">
            <th v-if="col.sortable" :aria-sort="ariaSort(col.key)">
              <button type="button" class="mm-th-sort-btn" @click="$emit('sort', col.key as SortKey)">
                {{ col.label }} <SortArrow :field="col.key" :sort-key="sortKey" :sort-order="sortOrder" />
              </button>
            </th>
            <th v-else :class="{ 'mm-th-elem': col.key === 'element' }">{{ col.label }}</th>
          </template>
          <th v-if="showDrop" class="mm-th-sortable" :aria-sort="dropSortOrder ? (dropSortOrder === 'asc' ? 'ascending' : 'descending') : 'none'">
            <button type="button" class="mm-th-sort-btn" @click="toggleDropSort">
              ドロップ率 <span v-if="dropSortOrder" class="mm-sort-arrow">{{ dropSortOrder === 'asc' ? '▲' : '▼' }}</span>
            </button>
          </th>
          <th v-if="showHit" class="mm-th-battle">命中</th>
          <th v-if="showFlee" class="mm-th-battle">回避</th>
        </tr>
      </thead>
      <tbody>
        <!-- ピン留め行 -->
        <tr
          v-for="monster in pinnedMonsters"
          :key="'pin-' + monster.name"
          class="mm-table-row mm-table-row-pinned"
          :class="{
            'mm-table-row-mvp': isMvp(monster),
            'mm-table-row-selected': selectedName === monster.name,
          }"
          @click="$emit('select', monster)"
        >
          <td class="mm-td-name">
            <button class="mm-pin-btn mm-pin-active" @click.stop="togglePin(monster.name)" aria-label="ピン留め解除">&#x1F4CC;</button>
            <button
              type="button"
              class="mm-td-jname mm-jname-btn"
              :aria-pressed="selectedName === monster.name"
              :aria-label="`${monster.jname} の詳細を表示`"
              :title="monster.jname"
              @click.stop="$emit('select', monster)"
            >{{ monster.jname }}</button>
          </td>
          <template v-for="col in visibleColumns" :key="col.key">
            <td v-if="col.key === 'type'">
              <span class="mm-type-badge" :class="typeClass(monster)">{{ typeLabel(monster) }}</span>
            </td>
            <td v-else-if="col.key === 'element'">
              <span class="mm-badge mm-badge-elem" :class="elementAttrClass(monster.element)">{{ monster.element }}</span>
            </td>
            <td v-else-if="col.format === 'number'">{{ formatNumber(Number(monster[col.key])) }}</td>
            <td v-else>{{ monster[col.key] }}</td>
          </template>
          <td v-if="showDrop" class="mm-td-drop" :class="`mm-rate-${dropMatchInfo!.get(monster.name)?.rate ?? 0}`">
            {{ estimateRate(dropMatchInfo!.get(monster.name)?.rate ?? 0) }}
          </td>
          <td v-if="showHit" class="mm-td-battle" :class="battleClass(calcHitRate!(monster.hit100))">
            {{ calcHitRate!(monster.hit100) }}%
          </td>
          <td v-if="showFlee" class="mm-td-battle" :class="battleClass(calcFleeRate!(monster.flee95))">
            {{ calcFleeRate!(monster.flee95) }}%<span v-if="showMobs && calcMaxMobs95!(monster.flee95) >= 2" class="mm-td-mobs">({{ calcMaxMobs95!(monster.flee95) }}体)</span>
          </td>
        </tr>
        <!-- 区切り線 -->
        <tr v-if="pinnedMonsters.length > 0 && unpinnedMonsters.length > 0" class="mm-table-row-divider">
          <td :colspan="totalColumns"></td>
        </tr>
        <!-- 通常行 -->
        <tr
          v-for="monster in unpinnedMonsters"
          :key="monster.name"
          class="mm-table-row"
          :class="{
            'mm-table-row-mvp': isMvp(monster),
            'mm-table-row-selected': selectedName === monster.name,
          }"
          @click="$emit('select', monster)"
        >
          <td class="mm-td-name">
            <button class="mm-pin-btn" @click.stop="togglePin(monster.name)" aria-label="ピン留め">&#x1F4CC;</button>
            <button
              type="button"
              class="mm-td-jname mm-jname-btn"
              :aria-pressed="selectedName === monster.name"
              :aria-label="`${monster.jname} の詳細を表示`"
              :title="monster.jname"
              @click.stop="$emit('select', monster)"
            >{{ monster.jname }}</button>
          </td>
          <template v-for="col in visibleColumns" :key="col.key">
            <td v-if="col.key === 'type'">
              <span class="mm-type-badge" :class="typeClass(monster)">{{ typeLabel(monster) }}</span>
            </td>
            <td v-else-if="col.key === 'element'">
              <span class="mm-badge mm-badge-elem" :class="elementAttrClass(monster.element)">{{ monster.element }}</span>
            </td>
            <td v-else-if="col.format === 'number'">{{ formatNumber(Number(monster[col.key])) }}</td>
            <td v-else>{{ monster[col.key] }}</td>
          </template>
          <td v-if="showDrop" class="mm-td-drop" :class="`mm-rate-${dropMatchInfo!.get(monster.name)?.rate ?? 0}`">
            {{ estimateRate(dropMatchInfo!.get(monster.name)?.rate ?? 0) }}
          </td>
          <td v-if="showHit" class="mm-td-battle" :class="battleClass(calcHitRate!(monster.hit100))">
            {{ calcHitRate!(monster.hit100) }}%
          </td>
          <td v-if="showFlee" class="mm-td-battle" :class="battleClass(calcFleeRate!(monster.flee95))">
            {{ calcFleeRate!(monster.flee95) }}%<span v-if="showMobs && calcMaxMobs95!(monster.flee95) >= 2" class="mm-td-mobs">({{ calcMaxMobs95!(monster.flee95) }}体)</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, onMounted, ref, watch } from 'vue'
import { Columns3 } from 'lucide-vue-next'
import type { MonsterEntry } from '~/data/monster-map/types'
import type { SortKey, SortOrder } from '~/utils/monsterFilter'
import {
  battleClass,
  elementAttrClass,
  estimateRate,
  formatNumber,
  isMvp,
  typeClass,
  typeLabel,
} from '~/utils/monsterDisplay'

interface ColumnDef {
  key: keyof MonsterEntry
  label: string
  sortable: boolean
  format?: 'number'
  default: boolean
}

const ALL_COLUMNS: ColumnDef[] = [
  { key: 'type', label: '種類', sortable: false, default: true },
  { key: 'level', label: 'Lv', sortable: true, default: true },
  { key: 'hp', label: 'HP', sortable: true, format: 'number', default: true },
  { key: 'atk', label: 'Atk', sortable: true, default: true },
  { key: 'matk', label: 'Matk', sortable: true, default: false },
  { key: 'def', label: 'Def', sortable: true, default: true },
  { key: 'mdef', label: 'Mdef', sortable: true, default: false },
  { key: 'element', label: '属性', sortable: false, default: true },
  { key: 'race', label: '種族', sortable: false, default: true },
  { key: 'size', label: 'サイズ', sortable: false, default: true },
  { key: 'baseExp', label: 'Base', sortable: true, format: 'number', default: true },
  { key: 'jobExp', label: 'Job', sortable: true, format: 'number', default: true },
  { key: 'res', label: 'Res', sortable: true, default: false },
  { key: 'mres', label: 'Mres', sortable: true, default: false },
  { key: 'flee95', label: '95%Flee', sortable: true, default: false },
  { key: 'hit100', label: '100%Hit', sortable: true, default: false },
]

const props = defineProps<{
  monsters: MonsterEntry[]
  sortKey: SortKey
  sortOrder: SortOrder
  selectedName: string | null
  calcHitRate?: (hit100: number) => number
  calcFleeRate?: (flee95: number) => number
  calcMaxMobs95?: (flee95: number) => number
  dropMatchInfo?: Map<string, { name: string; rate: number }>
}>()

defineEmits<{
  'sort': [key: SortKey]
  'select': [monster: MonsterEntry]
}>()

function ariaSort(field: string): 'ascending' | 'descending' | 'none' {
  if (props.sortKey !== field) return 'none'
  return props.sortOrder === 'asc' ? 'ascending' : 'descending'
}

const showHit = computed(() => !!props.calcHitRate)
const showFlee = computed(() => !!props.calcFleeRate)
const showMobs = computed(() => !!props.calcMaxMobs95)
const showDrop = computed(() => !!props.dropMatchInfo && props.dropMatchInfo.size > 0)
const dropSortOrder = ref<'asc' | 'desc' | null>(null)

function toggleDropSort() {
  if (dropSortOrder.value === null) dropSortOrder.value = 'desc'
  else if (dropSortOrder.value === 'desc') dropSortOrder.value = 'asc'
  else dropSortOrder.value = null
}

const sortedMonsters = computed(() => {
  if (!dropSortOrder.value || !props.dropMatchInfo) return props.monsters
  const dir = dropSortOrder.value === 'asc' ? 1 : -1
  return [...props.monsters].sort((a, b) => {
    const rateA = props.dropMatchInfo!.get(a.name)?.rate ?? -1
    const rateB = props.dropMatchInfo!.get(b.name)?.rate ?? -1
    return dir * (rateA - rateB)
  })
})

// ドロップ検索が解除されたらソートもリセット
watch(showDrop, (v: boolean) => { if (!v) dropSortOrder.value = null })

// ピン留め（実データを保持）
const pinnedMap = ref(new Map<string, MonsterEntry>())

function togglePin(name: string) {
  const map = new Map(pinnedMap.value)
  if (map.has(name)) {
    map.delete(name)
  } else {
    const monster = props.monsters.find(m => m.name === name)
    if (monster) map.set(name, monster)
  }
  pinnedMap.value = map
}

const pinnedMonsters = computed(() => [...pinnedMap.value.values()])

const unpinnedMonsters = computed(() =>
  sortedMonsters.value.filter(m => !pinnedMap.value.has(m.name))
)

const totalColumns = computed(() => {
  let count = 1 + visibleColumns.value.length // 名前 + カスタム列
  if (showDrop.value) count++
  if (showHit.value) count++
  if (showFlee.value) count++
  return count
})

// 表示列の管理（永続化は useLocalStorage に委譲。保存形式は string[]）
const defaultKeys = ALL_COLUMNS.filter(c => c.default).map(c => c.key)
const { data: visibleKeyList, loadFromStorage } = useLocalStorage<string[]>('ro-table-columns', defaultKeys)
onMounted(loadFromStorage)

const visibleKeys = computed(() => new Set(visibleKeyList.value))

function toggleColumn(key: string) {
  const set = new Set(visibleKeyList.value)
  if (set.has(key)) {
    set.delete(key)
  } else {
    set.add(key)
  }
  visibleKeyList.value = [...set]
}

const visibleColumns = computed(() =>
  ALL_COLUMNS.filter(c => visibleKeys.value.has(c.key))
)

const SortArrow = defineComponent({
  props: {
    field: { type: String, required: true },
    sortKey: { type: String, required: true },
    sortOrder: { type: String, required: true },
  },
  setup(props: { field: string; sortKey: string; sortOrder: string }) {
    return () => {
      if (props.sortKey !== props.field) return null
      return h('span', { class: 'mm-sort-arrow' }, props.sortOrder === 'asc' ? '▲' : '▼')
    }
  },
})
</script>
