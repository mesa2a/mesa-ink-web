// composables/useFocusTrap.ts
import { ref, onUnmounted, type Ref } from 'vue'

/**
 * フォーカストラップを実装するcomposable
 * モーダルやドロップダウンメニュー内でフォーカスを閉じ込める
 * SSR互換: サーバーサイドでは何もしない
 */
export function useFocusTrap() {
  const trapElement: Ref<HTMLElement | null> = ref(null)
  let previousActiveElement: Element | null = null
  let keydownHandler: ((e: KeyboardEvent) => void) | null = null

  // フォーカス可能な要素のセレクター
  const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'textarea:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]'
  ].join(', ')

  /**
   * フォーカス可能な要素を取得
   */
  const getFocusableElements = (): HTMLElement[] => {
    // SSR対応: サーバーサイドでは空配列を返す
    if (typeof window === 'undefined' || !trapElement.value) return []
    return Array.from(
      trapElement.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    ).filter(el => {
      // 非表示の要素を除外
      const style = window.getComputedStyle(el)
      return style.display !== 'none' && style.visibility !== 'hidden'
    })
  }

  /**
   * フォーカストラップを有効化
   */
  const activate = (element: HTMLElement) => {
    // SSR対応: サーバーサイドでは何もしない
    if (typeof window === 'undefined' || typeof document === 'undefined') return

    trapElement.value = element

    // 現在のフォーカス要素を保存
    previousActiveElement = document.activeElement

    // 最初のフォーカス可能な要素にフォーカス
    const focusableElements = getFocusableElements()
    focusableElements[0]?.focus()

    // キーボードイベントハンドラーを設定
    keydownHandler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return

      const focusable = getFocusableElements()
      if (focusable.length === 0) return

      const firstElement = focusable[0]
      const lastElement = focusable[focusable.length - 1]

      // Shift+Tab で最初の要素から最後の要素へ
      if (e.shiftKey && document.activeElement === firstElement && lastElement) {
        e.preventDefault()
        lastElement.focus()
      }
      // Tab で最後の要素から最初の要素へ
      else if (!e.shiftKey && document.activeElement === lastElement && firstElement) {
        e.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', keydownHandler)
  }

  /**
   * フォーカストラップを無効化
   */
  const deactivate = () => {
    // SSR対応: サーバーサイドでは何もしない
    if (typeof window === 'undefined' || typeof document === 'undefined') return

    if (keydownHandler) {
      document.removeEventListener('keydown', keydownHandler)
      keydownHandler = null
    }

    // 以前のフォーカス要素に戻る
    if (previousActiveElement && 'focus' in previousActiveElement) {
      (previousActiveElement as HTMLElement).focus()
    }

    trapElement.value = null
    previousActiveElement = null
  }

  // コンポーネントアンマウント時にクリーンアップ
  onUnmounted(() => {
    deactivate()
  })

  return {
    trapElement,
    activate,
    deactivate
  }
}
