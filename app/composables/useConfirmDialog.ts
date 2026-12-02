type ConfirmState = {
  message: string
  confirmLabel: string
  resolve: (value: boolean) => void
} | null

/**
 * Promiseベースの汎用確認ダイアログ。
 * askConfirm() で開き、OK=true / キャンセル・Esc・外側クリック=false を返す。
 * 開閉時のフォーカス移動・復帰と Tab トラップ・Esc 閉じも面倒を見る。
 */
export function useConfirmDialog() {
  const confirmState = ref<ConfirmState>(null)
  const confirmDialogEl = ref<HTMLElement | null>(null)
  const confirmPrimaryEl = ref<HTMLElement | null>(null)
  let confirmReturnFocusEl: HTMLElement | null = null
  let previousBodyOverflow: string | null = null

  function lockBodyScroll() {
    if (!import.meta.client || previousBodyOverflow !== null) return
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }

  function restoreBodyScroll() {
    if (!import.meta.client || previousBodyOverflow === null) return
    document.body.style.overflow = previousBodyOverflow
    previousBodyOverflow = null
  }

  function askConfirm(message: string, confirmLabel = 'OK'): Promise<boolean> {
    if (!import.meta.client) return Promise.resolve(false)
    return new Promise((resolve) => {
      confirmState.value = { message, confirmLabel, resolve }
    })
  }

  function resolveConfirm(value: boolean) {
    confirmState.value?.resolve(value)
    confirmState.value = null
    // 開く前にフォーカスしていた要素へ戻す
    confirmReturnFocusEl?.focus?.()
    confirmReturnFocusEl = null
  }

  // Tabキーをダイアログ内に閉じ込める（フォーカストラップ）
  function onConfirmTab(event: KeyboardEvent) {
    const root = confirmDialogEl.value
    if (!root) return
    const focusable = root.querySelectorAll<HTMLElement>('button')
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement
    if (event.shiftKey && active === first && last) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last && first) {
      event.preventDefault()
      first.focus()
    }
  }

  function onConfirmKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && confirmState.value) {
      resolveConfirm(false)
    }
  }

  // モーダルを開いたらプライマリボタンにフォーカス
  watch(confirmState, async (value: ConfirmState) => {
    if (!import.meta.client) return
    if (!value) {
      restoreBodyScroll()
      return
    }
    lockBodyScroll()
    confirmReturnFocusEl = document.activeElement as HTMLElement | null
    await nextTick()
    confirmPrimaryEl.value?.focus()
  })

  onMounted(() => {
    if (import.meta.client) window.addEventListener('keydown', onConfirmKeydown)
  })
  onBeforeUnmount(() => {
    if (import.meta.client) window.removeEventListener('keydown', onConfirmKeydown)
    restoreBodyScroll()
  })

  return {
    confirmState,
    confirmDialogEl,
    confirmPrimaryEl,
    askConfirm,
    resolveConfirm,
    onConfirmTab,
  }
}
