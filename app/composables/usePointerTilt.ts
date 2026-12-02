// composables/usePointerTilt.ts
// ポインターの位置に合わせてタイルを少し傾け、スポットライトを追従させる。
// 値は CSS 変数（--tilt-x / --tilt-y / --spot-x / --spot-y）として要素に書くだけで、
// 見た目は各コンポーネントの CSS が決める。

type RectLike = { left: number; top: number; width: number; height: number }

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** 要素の中でのポインター位置から、傾き（度）とスポットライト位置（%）を出す */
export function computeTilt(rect: RectLike, clientX: number, clientY: number, max = 6) {
  const px = clamp((clientX - rect.left) / (rect.width || 1), 0, 1)
  const py = clamp((clientY - rect.top) / (rect.height || 1), 0, 1)

  return {
    // 上に寄せると上辺が手前、左に寄せると左辺が手前に来る向き
    tiltX: (0.5 - py) * 2 * max,
    tiltY: (px - 0.5) * 2 * max,
    spotX: px * 100,
    spotY: py * 100,
  }
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function usePointerTilt(options: { max?: number } = {}) {
  const max = options.max ?? 6
  const names = ['--tilt-x', '--tilt-y', '--spot-x', '--spot-y']

  const move = (event: PointerEvent) => {
    const el = event.currentTarget as HTMLElement | null
    // 指では傾けない（スクロールの邪魔になる）。動きを減らす設定の人にも出さない
    if (!el || event.pointerType === 'touch' || prefersReducedMotion()) return

    const t = computeTilt(el.getBoundingClientRect(), event.clientX, event.clientY, max)
    el.style.setProperty('--tilt-x', `${t.tiltX.toFixed(2)}deg`)
    el.style.setProperty('--tilt-y', `${t.tiltY.toFixed(2)}deg`)
    el.style.setProperty('--spot-x', `${t.spotX.toFixed(1)}%`)
    el.style.setProperty('--spot-y', `${t.spotY.toFixed(1)}%`)
  }

  const leave = (event: PointerEvent) => {
    const el = event.currentTarget as HTMLElement | null
    if (!el) return
    for (const name of names) el.style.removeProperty(name)
  }

  return { move, leave }
}
