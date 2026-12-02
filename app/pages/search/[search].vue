<template>
  <div class="sr-only" role="status" aria-live="polite">
    検索ページへ移動しています
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const rawSearch = Array.isArray(route.params.search)
  ? route.params.search[0]
  : route.params.search
const searchWord = typeof rawSearch === 'string'
  ? rawSearch.trim().slice(0, 200)
  : ''

await navigateTo(
  { path: '/search', query: searchWord ? { q: searchWord } : {} },
  { replace: true, redirectCode: 301 }
)
</script>

<style scoped>
.sr-only {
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
</style>
