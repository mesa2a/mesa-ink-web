export type PortalFocus = 'tech' | 'split' | 'ro'
export type PortalSceneId = 'tech' | 'portal' | 'ro' | 'about'
export type PortalSceneAccent = 'rose' | 'honey' | 'ice'
export type PortalSceneTransition = 'from-right' | 'from-left' | 'bloom' | 'instant'
export type PortalBookSpread = 'closed' | 'tech' | 'ro' | 'about'

export const WHEEL_COOLDOWN_MS = 380

export interface BookPose {
  spread: PortalBookSpread
  pageTurnDeg: number
  spineTiltY: number
}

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
  { id: 'tech', label: 'IT解説', accent: 'rose', ratio: 0, cameraScale: 1.07, cameraX: -2.6, cameraY: -0.6, blurPx: 1.5 },
  { id: 'portal', label: '玄関', accent: 'rose', ratio: 0.5, cameraScale: 1.02, cameraX: 0, cameraY: 0, blurPx: 0 },
  { id: 'ro', label: 'らぐなろく', accent: 'ice', ratio: 1, cameraScale: 1.07, cameraX: 2.6, cameraY: -0.6, blurPx: 1.5 },
  { id: 'about', label: '案内', accent: 'honey', ratio: 0.5, cameraScale: 1.04, cameraX: 0, cameraY: 0.6, blurPx: 6 },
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
 * スプリット比率に応じた表示シーンID（tech / portal / ro）を返す。
 */
export function resolveSceneFromRatio(ratio: number): PortalSceneId {
  const focus = resolvePortalFocus(ratio)
  if (focus === 'tech') return 'tech'
  if (focus === 'ro') return 'ro'
  return 'portal'
}

/**
 * ドラッグ終了時に最寄りの静止比率（0 / 0.5 / 1）へスナップする。
 */
export function resolveSnapRatio(ratio: number): number {
  const focus = resolvePortalFocus(ratio)
  if (focus === 'tech') return 0
  if (focus === 'ro') return 1
  return 0.5
}

/**
 * ホイール・トラックパッド操作の符号に応じて次の世界シーン（tech ⇄ portal ⇄ ro）を返す。
 */
export function resolveWheelNextScene(currentScene: PortalSceneId, delta: number): PortalSceneId {
  if (!Number.isFinite(delta) || delta === 0) return currentScene
  if (delta > 0) {
    if (currentScene === 'tech') return 'portal'
    if (currentScene === 'portal' || currentScene === 'about') return 'ro'
    return 'ro'
  }
  if (currentScene === 'ro') return 'portal'
  if (currentScene === 'portal' || currentScene === 'about') return 'tech'
  return 'tech'
}

/**
 * シーンIDに対応するカメラ・バトン設定を返す。
 */
export function getPortalScene(id: PortalSceneId): PortalSceneConfig {
  return PORTAL_SCENES.find(scene => scene.id === id) ?? PORTAL_SCENES.find(scene => scene.id === 'portal') ?? PORTAL_SCENES[0]!
}

/**
 * バトンタッチ操作時の次のシーンIDを返す（ro からは tech、それ以外は ro）。
 */
export function getNextBatonScene(currentFocus: PortalFocus): PortalSceneId {
  return currentFocus === 'ro' ? 'tech' : 'ro'
}

/**
 * シーン遷移の前後関係から画面切替アニメーションの方向種別を決定する。
 * reducedMotion 環境でも操作による空間切替が視覚的に追えるよう方向情報を返す。
 */
export function resolveSceneTransition(
  from: PortalSceneId,
  to: PortalSceneId,
  _reducedMotion = false
): PortalSceneTransition {
  if (from === to) return 'instant'
  if (to === 'tech') return 'from-right'
  if (to === 'ro') return 'from-left'
  return 'bloom'
}

/**
 * スプリット比率と現在シーンから 3D 二世界の書の姿勢（見開き状態・ページ回転角・背表紙傾き）を算出する。
 */
export function computeBookPose(ratio: number, scene: PortalSceneId): BookPose {
  const r = clampSplitRatio(ratio)
  const spread: PortalBookSpread = scene === 'portal' ? 'closed' : scene
  const pageTurnDeg = r === 0 ? 0 : -r * 180
  const spineTiltY = (r - 0.5) * 18

  return {
    spread,
    pageTurnDeg,
    spineTiltY,
  }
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
