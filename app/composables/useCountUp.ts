// composables/useCountUp.ts
// 本数などの数字を、画面に入ったときに 0 から数え上げる。
import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/** 進み具合（0〜1）に対する途中の値。最初に速く、終わりにゆっくり（ease-out） */
export function countUpValue(target: number, progress: number): number {
  const p = Math.min(Math.max(progress, 0), 1)
  const eased = 1 - (1 - p) ** 3
  return Math.round(target * eased)
}

/**
 * 要素が画面に入ったら 0 → 1 に進む値を返す。
 * サーバー描画や IntersectionObserver が無い環境、動きを減らす設定では 1 のまま（最終値を表示）。
 */
export function useCountUpProgress(target: Ref<HTMLElement | null>, duration = 1100) {
  const progress = ref(1)
  let frame = 0
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    const el = target.value
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer?.disconnect()
      const start = performance.now()
      progress.value = 0
      const tick = (now: number) => {
        progress.value = Math.min((now - start) / duration, 1)
        if (progress.value < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.3 })
    observer.observe(el)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    if (frame) cancelAnimationFrame(frame)
  })

  return progress
}
