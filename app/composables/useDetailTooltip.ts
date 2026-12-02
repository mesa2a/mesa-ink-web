const DETAIL_TOOLTIP_WIDTH = 280

/**
 * エンチャント効果・カード効果のホバー/タップ説明ツールチップ。
 * 表示テキストの解決は呼び出し側に委ねる（resolveText）。
 */
export function useDetailTooltip(resolveText: (name: string) => string) {
  const detailTooltip = ref<{ title: string; text: string; x: number; y: number } | null>(null)
  let moveFrame = 0
  let pendingPosition: { x: number; y: number } | null = null

  function hasDetailText(name = '') {
    return !!resolveText(name)
  }

  function clampTooltipPosition(clientX: number, clientY: number) {
    if (!import.meta.client) return { x: clientX, y: clientY }
    const x = Math.min(clientX + 14, window.innerWidth - DETAIL_TOOLTIP_WIDTH - 12)
    const y = Math.min(clientY + 16, window.innerHeight - 24)
    return { x: Math.max(12, x), y: Math.max(12, y) }
  }

  function showDetailTooltip(name: string, event: MouseEvent | FocusEvent | KeyboardEvent) {
    const text = resolveText(name)
    if (!text) return
    let coords
    if ('clientX' in event) {
      coords = clampTooltipPosition(event.clientX, event.clientY)
    } else {
      // フォーカス時はマウス座標がないため要素の位置を基準にする
      const rect = (event.target as HTMLElement).getBoundingClientRect()
      coords = clampTooltipPosition(rect.left, rect.bottom)
    }
    detailTooltip.value = { title: name, text, ...coords }
  }

  function moveTooltip(event: MouseEvent) {
    if (!detailTooltip.value) return
    pendingPosition = clampTooltipPosition(event.clientX, event.clientY)
    if (moveFrame) return

    moveFrame = requestAnimationFrame(() => {
      moveFrame = 0
      if (!detailTooltip.value || !pendingPosition) return
      detailTooltip.value = { ...detailTooltip.value, ...pendingPosition }
      pendingPosition = null
    })
  }

  function hideTooltip() {
    if (!detailTooltip.value && !moveFrame) return
    if (moveFrame) cancelAnimationFrame(moveFrame)
    moveFrame = 0
    pendingPosition = null
    detailTooltip.value = null
  }

  /** タップ操作向け: 同じ項目なら閉じ、違えば表示する（スマホ対応） */
  function toggleDetailTooltip(name: string, event: MouseEvent | FocusEvent | KeyboardEvent) {
    if (detailTooltip.value?.title === name) {
      hideTooltip()
      return
    }
    showDetailTooltip(name, event)
  }

  // 外側タップ・スクロールでツールチップを閉じる（タッチ端末で開きっぱなしを防ぐ）
  onMounted(() => {
    if (!import.meta.client) return
    window.addEventListener('click', hideTooltip)
    window.addEventListener('scroll', hideTooltip, true)
  })
  onBeforeUnmount(() => {
    if (!import.meta.client) return
    window.removeEventListener('click', hideTooltip)
    window.removeEventListener('scroll', hideTooltip, true)
    if (moveFrame) cancelAnimationFrame(moveFrame)
  })

  return {
    detailTooltip,
    hasDetailText,
    showDetailTooltip,
    moveTooltip,
    hideTooltip,
    toggleDetailTooltip,
  }
}
