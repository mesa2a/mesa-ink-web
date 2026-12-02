<template>
  <div v-if="maps.length > 0" class="map-compare">
    <div class="map-compare-header">
      <h3 class="map-compare-title">マップ比較（{{ maps.length }}件）</h3>
      <button type="button" class="map-compare-clear" @click="$emit('clear')">全て解除</button>
    </div>
    <div class="map-compare-grid">
      <div v-for="map in maps" :key="map.mapFile" class="map-compare-col">
        <div class="map-compare-col-header">
          <span class="map-compare-col-name">{{ map.mapName }}</span>
          <button
            type="button"
            class="map-compare-col-remove"
            aria-label="比較から外す"
            @click="$emit('remove', map)"
          >&times;</button>
        </div>
        <div class="map-compare-col-stats">
          <div class="map-stat"><span class="map-stat-label">種類</span><span class="map-stat-value">{{ map.monsters.length }}</span></div>
          <div class="map-stat"><span class="map-stat-label">総配置</span><span class="map-stat-value">{{ map.totalSpawn.toLocaleString() }}</span></div>
          <div class="map-stat"><span class="map-stat-label">BaseExp</span><span class="map-stat-value">{{ map.totalBaseExp.toLocaleString() }}</span></div>
          <div class="map-stat"><span class="map-stat-label">JobExp</span><span class="map-stat-value">{{ map.totalJobExp.toLocaleString() }}</span></div>
        </div>
        <ul class="map-compare-monsters">
          <li v-for="(mon, i) in map.monsters" :key="i" class="map-compare-mon">
            <span class="map-compare-mon-name">{{ mon.jname }}</span>
            <span class="map-compare-mon-count">×{{ mon.spawnCount }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MapEntry } from '~/data/monster-map/types'

defineProps<{
  maps: MapEntry[]
}>()

defineEmits<{
  remove: [map: MapEntry]
  clear: []
}>()
</script>
