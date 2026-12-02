import { shallowRef, onMounted, onUnmounted, type Ref } from 'vue'

/**
 * IntersectionObserver を用いた無限スクロールの監視ロジック。
 * trigger 要素が表示領域に入るたび onLoadMore を呼ぶ（旧 ArticleList.vue から抽出）。
 *
 * @param trigger   監視対象（画面下部のセンチネル要素）への ref
 * @param onLoadMore 表示領域に入ったときに呼ばれるコールバック
 * @param options   rootMargin など。既定の rootMargin は '200px'
 */
export const useInfiniteScroll = (
  trigger: Ref<HTMLElement | null>,
  onLoadMore: () => void,
  options: { rootMargin?: string } = {}
) => {
  const observer = shallowRef<IntersectionObserver | null>(null)
  const { rootMargin = '200px' } = options

  onMounted(() => {
    observer.value = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) {
        onLoadMore()
      }
    }, { rootMargin })

    if (trigger.value) {
      observer.value.observe(trigger.value)
    }
  })

  onUnmounted(() => {
    if (observer.value) {
      observer.value.disconnect()
      observer.value = null
    }
  })

  return { observer }
}
