import type { MonsterEntry } from '~/data/monster-map/types'

/** 数値を日本語ロケールの桁区切りで表示 */
export function formatNumber(n: number): string {
  return n.toLocaleString('ja-JP')
}

/** 命中率・回避率の達成度に応じたクラス */
export function battleClass(rate: number): string {
  if (rate >= 95) return 'mm-battle-great'
  if (rate >= 80) return 'mm-battle-good'
  if (rate >= 50) return 'mm-battle-mid'
  return 'mm-battle-bad'
}

/** 攻撃属性ダメージ倍率に応じたクラス */
export function damageClass(damage: number): string {
  // データ欠損(NaN/undefined)を「回復(吸収)」と誤分類しないようガード
  if (!Number.isFinite(damage)) return ''
  if (damage >= 150) return 'mm-dmg-strong'
  if (damage > 100) return 'mm-dmg-effective'
  if (damage === 100) return 'mm-dmg-normal'
  if (damage > 0) return 'mm-dmg-resist'
  if (damage === 0) return 'mm-dmg-immune'
  return 'mm-dmg-heal'
}

export function isMvp(monster: Pick<MonsterEntry, 'mvpDrops'>): boolean {
  return !!monster.mvpDrops && monster.mvpDrops.length > 0
}

export function isBoss(monster: Pick<MonsterEntry, 'type'>): boolean {
  return monster.type === 'BOSS'
}

/** MVP/ボス/一般の表示ラベル */
export function typeLabel(monster: Pick<MonsterEntry, 'mvpDrops' | 'type'>): string {
  if (isMvp(monster)) return 'MVP'
  if (isBoss(monster)) return 'ボス'
  return monster.type === '一般' ? '一般' : monster.type
}

/** MVP/ボス/一般の表示クラス */
export function typeClass(monster: Pick<MonsterEntry, 'mvpDrops' | 'type'>): string {
  if (isMvp(monster)) return 'mm-type-mvp'
  if (isBoss(monster)) return 'mm-type-boss'
  return 'mm-type-normal'
}

/** 属性名から数値を除いた属性クラス（例: 水1 → attr-水） */
export function elementAttrClass(element: string): string {
  return `attr-${element.replace(/[0-9]/g, '')}`
}

/**
 * rateクラスからドロップ率の推定範囲ラベルを引く。
 * jROの実データ（ロジテン）と公式ツールのrateクラスを多数のモンスターで照合した境界値に基づく。
 * 法則: rate3〜7は5%刻み、rate0〜2は倍々、rate8以降は大ジャンプ。
 */
const RATE_LABELS: Record<number, string> = {
  0: '0.25%未満',
  1: '0.25〜0.5%',
  2: '0.5〜1%',
  3: '1〜5%',
  4: '5〜10%',
  5: '10〜15%',
  6: '15〜20%',
  7: '20〜25%',
  8: '25〜55%',
  9: '55〜80%',
  10: '80%以上',
}

export function estimateRate(rate: number): string {
  return RATE_LABELS[rate] ?? ''
}

/** 湧き時間（秒）を時間/分/秒の表記へ */
export function formatRespawn(seconds: number): string {
  if (!seconds) return '-'
  if (seconds < 60) return `${seconds}秒`
  const min = Math.floor(seconds / 60)
  const sec = seconds % 60
  if (min >= 60) {
    const h = Math.floor(min / 60)
    const m = min % 60
    return m > 0 ? `${h}時間${m}分` : `${h}時間`
  }
  return sec > 0 ? `${min}分${sec}秒` : `${min}分`
}
