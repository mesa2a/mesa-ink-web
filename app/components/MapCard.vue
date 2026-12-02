<template>
  <div class="map-card" :class="{ 'map-card-comparing': comparing }">
    <div class="map-card-header">
      <div>
        <h3 class="map-card-name">{{ map.mapName }}</h3>
        <span class="map-card-file">{{ map.mapFile }}</span>
        <NuxtLink :to="`/ro/tool/monster-map?map=${encodeURIComponent(map.mapName)}`" class="map-card-link" @click.stop>
          このマップのモンスターを検索
        </NuxtLink>
      </div>
      <button
        type="button"
        class="map-compare-btn"
        :class="{ active: comparing }"
        :aria-label="comparing ? '比較から外す' : '比較に追加'"
        @click.stop="$emit('toggleCompare', map)"
      >
        {{ comparing ? '比較中' : '比較' }}
      </button>
    </div>

    <div class="map-card-stats">
      <div class="map-stat">
        <span class="map-stat-label">モンスター種</span>
        <span class="map-stat-value">{{ map.monsters.length }}</span>
      </div>
      <div class="map-stat">
        <span class="map-stat-label">総配置数</span>
        <span class="map-stat-value">{{ map.totalSpawn.toLocaleString() }}</span>
      </div>
      <div class="map-stat">
        <span class="map-stat-label">総BaseExp</span>
        <span class="map-stat-value">{{ map.totalBaseExp.toLocaleString() }}</span>
      </div>
      <div class="map-stat">
        <span class="map-stat-label">総JobExp</span>
        <span class="map-stat-value">{{ map.totalJobExp.toLocaleString() }}</span>
      </div>
    </div>

    <!-- モンスター一覧テーブル -->
    <table class="map-monster-table">
      <thead>
        <tr>
          <th>モンスター</th>
          <th>種類</th>
          <th>Lv</th>
          <th>数</th>
          <th>属性</th>
          <th>種族</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(mon, i) in map.monsters" :key="i" :class="{ 'map-mon-mvp': mon.isMvp }">
          <td class="map-mon-name">
            <NuxtLink :to="`/ro/tool/monster-map?q=${encodeURIComponent(mon.jname)}`" class="map-mon-link" @click.stop>
              {{ mon.jname }}
            </NuxtLink>
          </td>
          <td><span class="mm-type-badge" :class="typeClass(mon)">{{ typeLabel(mon) }}</span></td>
          <td>{{ mon.level }}</td>
          <td class="map-mon-count">{{ mon.spawnCount }}</td>
          <td><span class="mm-badge mm-badge-elem" :class="elemClass(mon)">{{ mon.element }}</span></td>
          <td>{{ mon.race }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { MapEntry, MapMonster } from '~/data/monster-map/types'

defineProps<{
  map: MapEntry
  comparing?: boolean
}>()

defineEmits<{
  toggleCompare: [map: MapEntry]
}>()

function typeLabel(m: MapMonster) {
  if (m.isMvp) return 'MVP'
  if (m.type === 'BOSS') return 'ボス'
  return '一般'
}

function elemClass(m: MapMonster) {
  const el = m.element.replace(/[0-9]/g, '')
  return `attr-${el}`
}

function typeClass(m: MapMonster) {
  if (m.isMvp) return 'mm-type-mvp'
  if (m.type === 'BOSS') return 'mm-type-boss'
  return 'mm-type-normal'
}
</script>
