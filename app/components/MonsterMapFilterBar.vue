<template>
  <div class="mm-filter-bar">
    <div class="mm-filter-row">
      <span class="mm-filter-label">絞り込み:</span>

      <select
        :value="elementFilter"
        class="mm-filter-select"
        aria-label="属性で絞り込み"
        @change="$emit('update:elementFilter', ($event.target as HTMLSelectElement).value)"
      >
        <option value="">属性</option>
        <option v-for="e in availableElements" :key="e" :value="e">{{ e }}</option>
      </select>

      <select
        :value="raceFilter"
        class="mm-filter-select"
        aria-label="種族で絞り込み"
        @change="$emit('update:raceFilter', ($event.target as HTMLSelectElement).value)"
      >
        <option value="">種族</option>
        <option v-for="r in availableRaces" :key="r" :value="r">{{ r }}</option>
      </select>

      <select
        :value="sizeFilter"
        class="mm-filter-select"
        aria-label="サイズで絞り込み"
        @change="$emit('update:sizeFilter', ($event.target as HTMLSelectElement).value)"
      >
        <option value="">サイズ</option>
        <option v-for="s in availableSizes" :key="s" :value="s">{{ s }}</option>
      </select>

      <select
        :value="typeFilter"
        class="mm-filter-select"
        aria-label="種類で絞り込み"
        @change="$emit('update:typeFilter', ($event.target as HTMLSelectElement).value)"
      >
        <option value="">種類</option>
        <option v-for="t in availableTypes" :key="t" :value="t">{{ t }}</option>
      </select>

      <button
        v-if="hasActiveFilter"
        type="button"
        class="mm-filter-reset"
        @click="$emit('reset')"
      >
        リセット
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  elementFilter: string
  raceFilter: string
  sizeFilter: string
  typeFilter: string
  availableElements: string[]
  availableRaces: string[]
  availableSizes: string[]
  availableTypes: string[]
}>()

defineEmits<{
  'update:elementFilter': [value: string]
  'update:raceFilter': [value: string]
  'update:sizeFilter': [value: string]
  'update:typeFilter': [value: string]
  'reset': []
}>()

const hasActiveFilter = computed(() =>
  !!(props.elementFilter || props.raceFilter || props.sizeFilter || props.typeFilter)
)
</script>
