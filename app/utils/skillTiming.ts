import type { SkillBase } from '~/data/enchant/types'

/** 削減対象の種別 */
export type TimingKind = 'fixedCast' | 'variableCast' | 'cooldown' | 'afterDelay'

/** 効果文字列から抽出した1件の削減情報 */
export interface TimingReduction {
  /** スキル名（未指定 = 全スキル対象の汎用削減） */
  skill?: string
  kind: TimingKind
  unit: '%' | 'sec'
  value: number
}

/** 1項目の計算結果（単位は秒） */
export interface TimingResult {
  /** 本来値（基準値未登録なら null） */
  base: number | null
  /** 削減後の値（基準値未登録なら null） */
  reduced: number | null
  /** 削減量（秒。基準値未登録なら null） */
  deltaSec: number | null
  /** この項目に適用された削減があったか */
  hasReduction: boolean
}

/** スキル1行ぶんの表示データ */
export interface SkillTimingRow {
  skill: string
  /** 基準値が skill-base に登録されているか */
  hasBase: boolean
  fixedCast: TimingResult
  cooldown: TimingResult
}

const KIND_BY_LABEL: Record<string, TimingKind> = {
  固定詠唱時間: 'fixedCast',
  固定詠唱: 'fixedCast',
  変動詠唱時間: 'variableCast',
  変動詠唱: 'variableCast',
  再使用待機時間: 'cooldown',
  スキルディレイ: 'afterDelay',
}

/** スキル名を突き合わせ用に正規化（改行・空白を完全除去）。
 *  エンチャント文中の `[イグニッション\nブレイク]` と skill-base のキーを一致させる。 */
export function normalizeSkillName(name: string): string {
  return name.replace(/[\s　]+/g, '')
}

/** 改行・全角空白・余分な空白を吸収して1行に正規化 */
function normalize(effect: string): string {
  return effect
    .replace(/[\r\n]+/g, ' ')
    .replace(/　/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const LABELS = '固定詠唱時間|固定詠唱|変動詠唱時間|変動詠唱|再使用待機時間|スキルディレイ'
// [スキル名]の 固定詠唱時間 - 50% / - 0.5秒（「の」は任意。間の空白も任意）
const SKILL_RE = new RegExp(
  `\\[([^\\[\\]]+?)\\]\\s*の?\\s*(${LABELS})\\s*[-－]\\s*([\\d.]+)\\s*(%|秒)`,
  'g'
)
// 汎用（スキル名なし）固定詠唱時間 - 20% など。直前が ] でない箇所だけ拾う。
const GENERIC_RE = new RegExp(
  `(?:^|[^\\]])(${LABELS})\\s*[-－]\\s*([\\d.]+)\\s*(%|秒)`,
  'g'
)

/** 効果文字列から詠唱・クールタイム削減を抽出する */
export function parseTimingEffect(effect: string): TimingReduction[] {
  const text = normalize(effect)
  const out: TimingReduction[] = []
  // スキル指定ぶんを先に拾い、拾った範囲は伏せて汎用と二重取得しないようにする
  let masked = text
  for (const m of text.matchAll(SKILL_RE)) {
    const [, skill, label, num, unit] = m
    const kind = label ? KIND_BY_LABEL[label] : undefined
    const value = Number(num)
    if (!skill || !kind || !Number.isFinite(value)) continue
    out.push({
      skill: normalizeSkillName(skill),
      kind,
      unit: unit === '%' ? '%' : 'sec',
      value,
    })
    masked = masked.replace(m[0], ' '.repeat(m[0].length))
  }
  for (const m of masked.matchAll(GENERIC_RE)) {
    const [, label, num, unit] = m
    const kind = label ? KIND_BY_LABEL[label] : undefined
    const value = Number(num)
    if (!kind || !Number.isFinite(value)) continue
    out.push({
      kind,
      unit: unit === '%' ? '%' : 'sec',
      value,
    })
  }
  return out
}

/**
 * 1項目（秒の基準値）に削減のリストを適用する。
 * ルール:
 *  - % は重複しない（最大値のみ適用）。固定詠唱の公式仕様に合わせ、他項目も同様に扱う。
 *  - 秒 は加算で合計。
 *  - 適用順は「% を先に適用 → 秒を引く」。結果は 0 未満にクランプ。
 */
export function applyReductions(base: number | null, reductions: TimingReduction[]): TimingResult {
  const hasReduction = reductions.length > 0
  if (base == null) {
    return { base: null, reduced: null, deltaSec: null, hasReduction }
  }
  const maxPercent = reductions
    .filter(r => r.unit === '%')
    .reduce((max, r) => Math.max(max, r.value), 0)
  const totalSec = reductions
    .filter(r => r.unit === 'sec')
    .reduce((sum, r) => sum + r.value, 0)

  const afterPercent = base * (1 - Math.min(maxPercent, 100) / 100)
  const reduced = Math.max(0, afterPercent - totalSec)
  return {
    base,
    reduced,
    deltaSec: base - reduced,
    hasReduction,
  }
}

/** kind が固定詠唱系か（固定詠唱は fixedCast に集約） */
function isFixedCast(kind: TimingKind): boolean {
  return kind === 'fixedCast'
}

/**
 * 選択中の効果文字列群とスキル基準値マップから、スキルごとの表示行を組み立てる。
 * - スキル名が明示された削減を持つスキルのみを行にする。
 * - スキル名なしの汎用削減は、行に含まれる全スキルへ展開して適用する。
 */
export function buildSkillTimingRows(
  effects: string[],
  skillBaseMap: Record<string, SkillBase>
): SkillTimingRow[] {
  const all = effects.flatMap(parseTimingEffect)

  // skill-base 側のキーも空白除去して引けるようにする
  const normalizedBase: Record<string, SkillBase> = {}
  for (const [key, value] of Object.entries(skillBaseMap)) {
    normalizedBase[normalizeSkillName(key)] = value
  }

  const generic = all.filter(r => !r.skill)
  const skillNames = Array.from(
    new Set(all.filter(r => r.skill).map(r => r.skill as string))
  )

  return skillNames.map(skill => {
    const base = normalizedBase[skill]
    const own = all.filter(r => r.skill === skill)

    const fixedReductions = [
      ...own.filter(r => isFixedCast(r.kind)),
      ...generic.filter(r => isFixedCast(r.kind)),
    ]
    const cooldownReductions = [
      ...own.filter(r => r.kind === 'cooldown'),
      ...generic.filter(r => r.kind === 'cooldown'),
    ]

    return {
      // 表示名は基準値側の正式名を優先（空白入りの綺麗な名前を出す）
      skill: base?.name ?? skill,
      hasBase: !!base,
      fixedCast: applyReductions(base?.fixedCast ?? null, fixedReductions),
      cooldown: applyReductions(base?.cooldown ?? null, cooldownReductions),
    }
  })
}

/** 秒数を表示用に整形（不要な小数を落とす） */
export function formatSeconds(value: number): string {
  const rounded = Math.round(value * 100) / 100
  return `${rounded}秒`
}
