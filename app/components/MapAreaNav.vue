<template>
  <div class="area-nav">
    <div v-for="(cat, categoryIndex) in categoriesWithMaps" :key="cat.name" class="area-category">
      <button
        :id="`area-category-${categoryIndex}`"
        type="button"
        class="area-category-btn"
        :class="{ open: openCategories.has(cat.name) }"
        :aria-expanded="openCategories.has(cat.name)"
        :aria-controls="areaCategoryPanelId(categoryIndex)"
        @click="toggleCategory(cat.name)"
      >
        <span class="area-category-arrow" aria-hidden="true">{{ openCategories.has(cat.name) ? '▼' : '▶' }}</span>
        {{ cat.name }}
        <span class="area-category-count" :aria-label="`${cat.totalMaps}マップ`">{{ cat.totalMaps }}</span>
      </button>

      <div
        v-if="openCategories.has(cat.name)"
        :id="areaCategoryPanelId(categoryIndex)"
        class="area-groups"
        role="group"
        :aria-labelledby="`area-category-${categoryIndex}`"
      >
        <button
          v-for="group in cat.groups"
          :key="group.id"
          type="button"
          class="area-group-btn"
          :class="{ active: selectedGroupId === group.id }"
          :aria-pressed="selectedGroupId === group.id"
          @click="$emit('select', group.id)"
        >
          {{ group.name }}
          <span class="area-group-count">{{ group.mapCount }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MapEntry } from '~/data/monster-map/types'
import { areaCategories, getAreaForMap } from '~/data/monster-map/area-groups'

const props = defineProps<{
  maps: MapEntry[]
  selectedGroupId: string | null
}>()

defineEmits<{
  select: [groupId: string]
}>()

const openCategories = ref(new Set<string>())

function areaCategoryPanelId(index: number) {
  return `area-category-panel-${index}`
}

function toggleCategory(name: string) {
  if (openCategories.value.has(name)) {
    openCategories.value.delete(name)
  } else {
    openCategories.value.add(name)
  }
}

// 各グループにマップ数を付与
const categoriesWithMaps = computed(() => {
  // mapFile → エリアIDのマッピング
  const groupCounts: Record<string, number> = {}
  for (const map of props.maps) {
    const area = getAreaForMap(map.mapFile)
    if (area) {
      groupCounts[area.group.id] = (groupCounts[area.group.id] || 0) + 1
    }
  }

  return areaCategories
    .map(cat => {
      const groups = cat.groups
        .map(g => ({ ...g, mapCount: groupCounts[g.id] || 0 }))
        .filter(g => g.mapCount > 0)
      const totalMaps = groups.reduce((s, g) => s + g.mapCount, 0)
      return { ...cat, groups, totalMaps }
    })
    .filter(cat => cat.groups.length > 0)
})
</script>
