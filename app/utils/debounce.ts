/**
 * 連続呼び出しを間引くデバウンスユーティリティ。
 * 最後の呼び出しから delay ミリ秒経過後に一度だけ fn を実行する。
 * 副作用のない汎用関数（旧 ArticleList.vue 内のローカル実装から移設）。
 */
export type DebouncedFunction<T extends (...args: any[]) => void> =
  ((...args: Parameters<T>) => void) & { cancel: () => void }

export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  delay: number
): DebouncedFunction<T> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  const debounced = ((...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      timeoutId = null
      fn(...args)
    }, delay)
  }) as DebouncedFunction<T>

  debounced.cancel = () => {
    if (!timeoutId) return
    clearTimeout(timeoutId)
    timeoutId = null
  }

  return debounced
}
