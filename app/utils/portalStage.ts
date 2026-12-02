export type PortalFocus = 'tech' | 'split' | 'ro'
export type PortalSceneId = 'portal' | 'tech' | 'motion' | 'ro' | 'about'
export type PortalSceneAccent = 'rose' | 'honey' | 'ice'
export type PortalSceneTransition = 'from-right' | 'from-left' | 'bloom' | 'instant'

export interface PortalSceneConfig {
  id: PortalSceneId
  label: string
  accent: PortalSceneAccent
  ratio: number
  cameraScale: number
  cameraX: number
  cameraY: number
  blurPx: number
}

export interface SlashGeometry {
  topX: number
  bottomX: number
  midX: number
  clipPath: string
}

export interface SpringStepResult {
  value: number
  velocity: number
  settled: boolean
}

export const PORTAL_SCENES: readonly PortalSceneConfig[] = [
  { id: 'portal', label: '玄関', accent: 'rose', ratio: 0.5, cameraScale: 1.02, cameraX: 0, cameraY: 0, blurPx: 0 },
  { id: 'tech', label: 'IT解説', accent: 'rose', ratio: 0, cameraScale: 1.08, cameraX: -2.5, cameraY: -0.8, blurPx: 2 },
  { id: 'motion', label: '動き図鑑', accent: 'honey', ratio: 0.28, cameraScale: 1.05, cameraX: 0, cameraY: -0.8, blurPx: 5 },
  { id: 'ro', label: 'らぐなろく', accent: 'ice', ratio: 1, cameraScale: 1.08, cameraX: 2.5, cameraY: -0.8, blurPx: 2 },
  { id: 'about', label: '案内', accent: 'rose', ratio: 0.5, cameraScale: 1.04, cameraX: 0, cameraY: 0.6, blurPx: 7 },
]

const clampPercent = (value: number): number => Math.min(100, Math.max(0, value))

/**
 * スプリット比率を [0, 1] に正規化する（非有限数は中央 0.5 にフォールバック）。
 */
export function clampSplitRatio(value: number): number {
  if (!Number.isFinite(value)) return 0.5
  return Math.min(1, Math.max(0, value))
}

/**
 * ratio (0=IT全開, 0.5=中央対角, 1=RO全開) から前面ROレイヤーの斜めスラッシュ clip-path を算出する。
 */
export function computeSlashGeometry(ratio: number, slant = 7): SlashGeometry {
  const r = clampSplitRatio(ratio)
  const safeSlant = Number.isFinite(slant) ? slant : 7
  const edge = (1 - r) * (100 + safeSlant * 2) - safeSlant
  const topX = clampPercent(edge + safeSlant)
  const bottomX = clampPercent(edge - safeSlant)
  const midX = (topX + bottomX) / 2

  return {
    topX,
    bottomX,
    midX,
    clipPath: `polygon(${topX.toFixed(2)}% 0%, 100% 0%, 100% 100%, ${bottomX.toFixed(2)}% 100%)`,
  }
}

/**
 * スプリット比率から現在の主役フォーカス（tech / split / ro）を判定する。
 */
export function resolvePortalFocus(ratio: number): PortalFocus {
  const r = clampSplitRatio(ratio)
  if (r <= 0.32) return 'tech'
  if (r >= 0.68) return 'ro'
  return 'split'
}

/**
 * シーンIDに対応するカメラ・バトン設定を返す。
 */
export function getPortalScene(id: PortalSceneId): PortalSceneConfig {
  return PORTAL_SCENES.find(scene => scene.id === id) ?? PORTAL_SCENES[0]!
}

/**
 * バトンタッチ操作時の次のシーンIDを返す（ro からは tech、それ以外は ro）。
 */
export function getNextBatonScene(currentFocus: PortalFocus): PortalSceneId {
  return currentFocus === 'ro' ? 'tech' : 'ro'
}

/**
 * シーン遷移の前後関係から画面切替アニメーションの方向種別を決定する。
 */
export function resolveSceneTransition(
  from: PortalSceneId,
  to: PortalSceneId,
  reducedMotion = false
): PortalSceneTransition {
  if (reducedMotion || from === to) return 'instant'
  if (to === 'tech') return 'from-right'
  if (to === 'ro') return 'from-left'
  return 'bloom'
}

/**
 * スプリング物理の 1 フレーム分の更新を行い、目標値へ収束したら settled: true を返す。
 */
export function stepSpring(
  current: number,
  target: number,
  velocity: number,
  stiffness = 0.14,
  damping = 0.74
): SpringStepResult {
  const safeTarget = clampSplitRatio(target)
  const force = (safeTarget - current) * stiffness
  const nextVelocity = (velocity + force) * damping
  const nextValue = clampSplitRatio(current + nextVelocity)

  if (Math.abs(safeTarget - nextValue) < 0.0005 && Math.abs(nextVelocity) < 0.0005) {
    return {
      value: safeTarget,
      velocity: 0,
      settled: true,
    }
  }

  return {
    value: nextValue,
    velocity: nextVelocity,
    settled: false,
  }
}
