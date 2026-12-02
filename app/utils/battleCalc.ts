/**
 * 命中率・回避率の計算
 *
 * 命中率 = 80 + (自HIT - 敵FLEE)  上限100%, 下限5%
 * 回避率 = 100 + (自FLEE - 敵HIT) 上限95%, 下限5%
 *
 * 公式ツールのデータ:
 *   100%HIT = モンスターに100%命中するために必要なプレイヤーHIT = 敵FLEE + 20
 *   95%FLEE = モンスターの攻撃を95%回避するために必要なプレイヤーFLEE = 敵HIT - 5
 *
 * 変換:
 *   命中率 = 80 + (自HIT - (hit100 - 20)) = 100 - (hit100 - 自HIT)
 *   回避率 = 100 + (自FLEE - (flee95 + 5)) = 95 - (flee95 - 自FLEE)
 */

/** モンスターへの命中率（hit100=100%命中に必要なHIT が基準）。0入力時は0、5〜100でクランプ */
export function calcHitRate(playerHit: number, hit100: number): number {
  if (!playerHit || !hit100) return 0
  return Math.max(5, Math.min(100, 100 - (hit100 - playerHit)))
}

/** モンスターからの回避率（flee95=95%回避に必要なFLEE が基準）。0入力時は0、5〜95でクランプ */
export function calcFleeRate(playerFlee: number, flee95: number): number {
  if (!playerFlee || !flee95) return 0
  return Math.max(5, Math.min(95, 95 - (flee95 - playerFlee)))
}

/**
 * 95%回避を維持できる最大接敵数。
 * 3体を超えると(接敵数-2)×10%分FLEEが減少するため、
 * 実効FLEE = 自FLEE × (1 - (接敵数-2) × 0.1) >= flee95 を満たす最大数を返す。
 * 1体でも95%回避できない（自FLEE < flee95）場合は0。
 */
export function calcMaxMobs95(playerFlee: number, flee95: number): number {
  if (!playerFlee || !flee95) return 0
  if (playerFlee >= flee95) {
    const maxN = Math.floor(2 + 10 * (1 - flee95 / playerFlee))
    return Math.max(2, maxN)
  }
  return 0
}
