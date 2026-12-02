// composables/useReveal.ts
// data-reveal を付けた要素を、画面に入った順にふわっと出す。
// 見た目は assets/css/animations.scss の .reveal-ready [data-reveal] が持つ。
// JS が動いてから隠すので、JS 無しでも中身は見える。
import { onBeforeUnmount, onMounted, type Ref } from 'vue'

export function observeReveal(root: HTMLElement): () => void {
  if (typeof IntersectionObserver === 'undefined') return () => {}
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {}

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-revealed')
        observer.unobserve(entry.target)
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  )

  root.classList.add('reveal-ready')
  root.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))

  return () => observer.disconnect()
}

export function useReveal(root: Ref<HTMLElement | null>) {
  let stop = () => {}

  onMounted(() => {
    if (root.value) stop = observeReveal(root.value)
  })

  onBeforeUnmount(() => stop())
}
