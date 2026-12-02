<template>
  <div class="mg-stage" :class="{ 'is-reduced': reduced }" :data-tone="tone">
    <div ref="host" class="mg-stage-host" v-html="stage"></div>
    <button
      type="button"
      class="mg-replay"
      :aria-label="`${label || 'この演出'}をもういちど再生`"
      @click="replay"
    >
      <span aria-hidden="true">▶</span> もういちど
    </button>
  </div>
</template>

<script setup lang="ts">
// motiongraf のデモは <div class="stage"> に .play が付いている間だけ動く。
// 画面に入ったら付け、外れたら外す。reduce 設定のときは自動再生せず、ボタンでだけ動かす。
import { onBeforeUnmount, onMounted, ref } from 'vue'

withDefaults(defineProps<{
  id: string
  stage: string
  tone?: 'cute' | 'cool'
  label?: string
}>(), { tone: 'cute', label: '' })

const host = ref<HTMLElement | null>(null)
const reduced = ref(false)
let observer: IntersectionObserver | null = null

const stageEl = () => host.value?.querySelector<HTMLElement>('.stage') ?? null

onMounted(() => {
  const el = stageEl()
  if (!el) return

  reduced.value = typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced.value) return

  if (typeof IntersectionObserver === 'undefined') {
    el.classList.add('play')
    return
  }

  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      (entry.target as HTMLElement).classList.toggle('play', entry.isIntersecting)
    }
  }, { threshold: 0.2 })
  observer.observe(el)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})

function replay() {
  const el = stageEl()
  if (!el) return
  el.classList.remove('play')
  void el.offsetWidth // 再描画を挟んでアニメーションを最初から
  el.classList.add('play')
}

defineExpose({ replay })
</script>

<style scoped>
.mg-stage {
  position: relative;
  border-block: 1px solid var(--mg-line, #ece7ea);
}

.mg-stage-host :deep(.stage) {
  width: 100%;
  margin: 0;
}

.mg-replay {
  position: absolute;
  right: 0.6rem;
  bottom: 0.6rem;
  display: inline-flex;
  align-items: center;
  gap: 0.3em;
  padding: 0.3rem 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: var(--radius-pill, 9999px);
  background: rgba(255, 255, 255, 0.82);
  color: var(--mg-ink, #2b2528);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.04em;
  opacity: 0;
  transition: opacity var(--motion-quick, 0.2s) var(--motion-ease, ease);
}

.mg-stage:hover .mg-replay,
.mg-stage:focus-within .mg-replay,
.mg-stage.is-reduced .mg-replay {
  opacity: 1;
}

.mg-replay:hover {
  background: #fff;
}

.mg-stage[data-tone='cool'] .mg-replay {
  border-color: rgba(255, 255, 255, 0.25);
  background: rgba(23, 26, 43, 0.75);
  color: #fff;
}

@media (hover: none) {
  .mg-replay {
    opacity: 1;
  }
}
</style>
