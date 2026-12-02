<template>
  <div class="article-table-block">
    <p v-if="showHint" :id="hintId" class="article-table-hint">↔ 左右にスクロールできます</p>
    <table ref="table" v-bind="$attrs" :aria-describedby="showHint ? hintId : undefined" :tabindex="showHint ? 0 : undefined"><slot /></table>
  </div>
</template>

<script setup lang="ts">
import { ref, useId, onMounted, onBeforeUnmount } from 'vue'

defineOptions({ inheritAttrs: false })
const table = ref<HTMLTableElement | null>(null)
const showHint = ref(false)
const hintId = `table-scroll-${useId()}`
let observer: ResizeObserver | undefined
const updateHint = () => {
  const element = table.value
  showHint.value = !!element && window.innerWidth <= 768 && element.scrollWidth > element.clientWidth + 1
}
onMounted(() => {
  updateHint()
  observer = new ResizeObserver(updateHint)
  if (table.value) {
    observer.observe(table.value)
    for (const section of table.value.children) observer.observe(section)
  }
  window.addEventListener('resize', updateHint, { passive: true })
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', updateHint)
})
</script>

<style scoped>
.article-table-block { min-width: 0; max-width: 100%; }
.article-table-hint {
  margin: 1.2rem 0 .35rem;
  color: #856777;
  font-size: .75rem;
  line-height: 1.5;
  text-align: right;
}
table:focus-visible { outline: 2px solid #9f4560; outline-offset: 3px; }
</style>
