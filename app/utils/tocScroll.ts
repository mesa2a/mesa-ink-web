/**
 * 目次（TOC）の自動スクロールに関する純粋計算ロジック。
 * DOM へ依存しない値計算だけを切り出してテスト可能にする（旧 SideToc.vue から抽出）。
 */

/** activeHeading 変化後、CSS アニメーション完了を待ってからスクロールするまでの遅延(ms) */
export const TOC_SCROLL_ANIMATION_DELAY_MS = 100

/** 矩形の上端・下端だけを持つ最小インターフェース（DOMRect 互換） */
export interface VerticalBounds {
  top: number
  bottom: number
}

/** アイテムがコンテナの表示範囲から上下にはみ出しているか */
export function isItemOutOfView(item: VerticalBounds, container: VerticalBounds): boolean {
  return item.top < container.top || item.bottom > container.bottom
}

/**
 * アイテムをコンテナの中央付近に配置するためのスクロール位置を求める。
 * 0 未満にはならない。
 */
export function calculateCenteredScrollTop(params: {
  itemOffsetTop: number
  containerHeight: number
  itemHeight: number
}): number {
  const { itemOffsetTop, containerHeight, itemHeight } = params
  const centerOffset = containerHeight / 2 - itemHeight / 2
  return Math.max(0, itemOffsetTop - centerOffset)
}
