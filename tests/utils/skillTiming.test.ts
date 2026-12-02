import { describe, it, expect } from 'vitest'
import {
  parseTimingEffect,
  applyReductions,
  buildSkillTimingRows,
  formatSeconds,
  normalizeSkillName,
} from '~/utils/skillTiming'
import { extractConditionNames, cleanSetEffectText } from '~/utils/equipSetEffects'
import type { SkillBase } from '~/data/enchant/types'

describe('parseTimingEffect', () => {
  it('スキル指定の再使用待機時間（秒）を抽出する', () => {
    expect(parseTimingEffect('[アックストルネード]の再使用待機時間 - 0.5秒')).toEqual([
      { skill: 'アックストルネード', kind: 'cooldown', unit: 'sec', value: 0.5 },
    ])
  })

  it('スキル指定の固定詠唱時間（％）を抽出する', () => {
    expect(parseTimingEffect('[リフレッシュ]の固定詠唱時間 - 100%')).toEqual([
      { skill: 'リフレッシュ', kind: 'fixedCast', unit: '%', value: 100 },
    ])
  })

  it('改行混在のスキル指定でも抽出できる', () => {
    expect(parseTimingEffect('[ダーククロー]の\n再使用待機時間 - 25秒')).toEqual([
      { skill: 'ダーククロー', kind: 'cooldown', unit: 'sec', value: 25 },
    ])
  })

  it('スキル名内の改行は除去して正規化する', () => {
    expect(parseTimingEffect('[イグニッション\nブレイク]の固定詠唱時間 - 50%')).toEqual([
      { skill: 'イグニッションブレイク', kind: 'fixedCast', unit: '%', value: 50 },
    ])
  })

  it('スキル名なしの汎用削減を抽出する', () => {
    expect(parseTimingEffect('固定詠唱時間 - 70%')).toEqual([
      { kind: 'fixedCast', unit: '%', value: 70 },
    ])
  })

  it('スキルディレイは afterDelay として扱う', () => {
    expect(parseTimingEffect('スキルディレイ-6%')).toEqual([
      { kind: 'afterDelay', unit: '%', value: 6 },
    ])
  })

  it('スキル指定がある場合は汎用として二重に拾わない', () => {
    const result = parseTimingEffect('[オラティオ]の固定詠唱時間 - 50%')
    expect(result).toEqual([
      { skill: 'オラティオ', kind: 'fixedCast', unit: '%', value: 50 },
    ])
  })

  it('タイミングに関係ない効果は空を返す', () => {
    expect(parseTimingEffect('Atk + 3')).toEqual([])
  })
})

describe('applyReductions', () => {
  it('基準値が null なら全て null を返す', () => {
    const r = applyReductions(null, [{ kind: 'fixedCast', unit: '%', value: 50 }])
    expect(r).toEqual({ base: null, reduced: null, deltaSec: null, hasReduction: true })
  })

  it('% は重複せず最大のみ適用する', () => {
    const r = applyReductions(2, [
      { kind: 'fixedCast', unit: '%', value: 30 },
      { kind: 'fixedCast', unit: '%', value: 50 },
    ])
    // 2 * (1 - 0.5) = 1.0（30%は無視）
    expect(r.reduced).toBeCloseTo(1.0)
    expect(r.deltaSec).toBeCloseTo(1.0)
  })

  it('秒は加算で合計する', () => {
    const r = applyReductions(5, [
      { kind: 'cooldown', unit: 'sec', value: 1 },
      { kind: 'cooldown', unit: 'sec', value: 2.5 },
    ])
    expect(r.reduced).toBeCloseTo(1.5)
  })

  it('% を先に適用してから秒を引く', () => {
    const r = applyReductions(10, [
      { kind: 'fixedCast', unit: '%', value: 50 },
      { kind: 'fixedCast', unit: 'sec', value: 2 },
    ])
    // 10 * 0.5 = 5 → 5 - 2 = 3
    expect(r.reduced).toBeCloseTo(3)
  })

  it('結果は 0 未満にならない', () => {
    const r = applyReductions(1, [{ kind: 'cooldown', unit: 'sec', value: 5 }])
    expect(r.reduced).toBe(0)
  })

  it('削減がなければ hasReduction は false', () => {
    const r = applyReductions(2, [])
    expect(r).toEqual({ base: 2, reduced: 2, deltaSec: 0, hasReduction: false })
  })
})

describe('buildSkillTimingRows', () => {
  const map: Record<string, SkillBase> = {
    アックストルネード: { name: 'アックストルネード', fixedCast: 1, cooldown: 0.5 },
  }

  it('スキル指定の削減から行を生成する', () => {
    const rows = buildSkillTimingRows(['[アックストルネード]の再使用待機時間 - 0.3秒'], map)
    expect(rows).toHaveLength(1)
    expect(rows[0].skill).toBe('アックストルネード')
    expect(rows[0].hasBase).toBe(true)
    expect(rows[0].cooldown.reduced).toBeCloseTo(0.2)
  })

  it('汎用削減は対象スキルへ展開される', () => {
    const rows = buildSkillTimingRows(
      ['[アックストルネード]の再使用待機時間 - 0.1秒', '固定詠唱時間 - 50%'],
      map
    )
    // 固定詠唱: 1 * 0.5 = 0.5
    expect(rows[0].fixedCast.reduced).toBeCloseTo(0.5)
    expect(rows[0].fixedCast.hasReduction).toBe(true)
  })

  it('基準値未登録のスキルは hasBase false で base が null', () => {
    const rows = buildSkillTimingRows(['[未知のスキル]の固定詠唱時間 - 50%'], map)
    expect(rows[0].hasBase).toBe(false)
    expect(rows[0].fixedCast.base).toBeNull()
    expect(rows[0].fixedCast.hasReduction).toBe(true)
  })

  it('対象スキルがなければ空配列', () => {
    expect(buildSkillTimingRows(['固定詠唱時間 - 50%'], map)).toEqual([])
  })

  it('スキル名・基準値キーの空白差を無視して突き合わせる', () => {
    const m: Record<string, SkillBase> = {
      イグニッションブレイク: { name: 'イグニッションブレイク', cooldown: 3 },
    }
    const rows = buildSkillTimingRows(['[イグニッション\nブレイク]の再使用待機時間 - 1秒'], m)
    expect(rows).toHaveLength(1)
    expect(rows[0].hasBase).toBe(true)
    expect(rows[0].skill).toBe('イグニッションブレイク')
    expect(rows[0].cooldown.reduced).toBeCloseTo(2)
  })
})

describe('normalizeSkillName', () => {
  it('改行・半角/全角空白を除去する', () => {
    expect(normalizeSkillName('イグニッション\nブレイク')).toBe('イグニッションブレイク')
    expect(normalizeSkillName('風魔手裏剣 -乱華-')).toBe('風魔手裏剣-乱華-')
    expect(normalizeSkillName('オラ　ティオ')).toBe('オラティオ')
  })
})

describe('条件付き効果からの詠唱・CT削減（統合）', () => {
  // 実データ相当: 豪傑 の説明文にある「潜在解放(インクイジターXIV)と共に装備時」条件節
  const section =
    '[潜在解放\n(インクイジターXIV)]と\n共に装備時、追加で\n[烈火気弾]の\n再使用待機時間 - 0.3秒'

  it('条件成立時、成立効果テキストから烈火気弾のCT削減を拾う', () => {
    // useSetEffectCalculation 相当: 条件節を成立判定して effectText を得る
    const requirementNames = ['豪傑', ...extractConditionNames(section)]
    const effectText = cleanSetEffectText(section, requirementNames)

    const map: Record<string, SkillBase> = {
      烈火気弾: { name: '烈火気弾', cooldown: 3.5 },
    }
    const rows = buildSkillTimingRows([effectText], map)
    const row = rows.find(r => r.skill === '烈火気弾')
    expect(row).toBeTruthy()
    expect(row!.hasBase).toBe(true)
    expect(row!.cooldown.reduced).toBeCloseTo(3.2)
    expect(row!.cooldown.deltaSec).toBeCloseTo(0.3)
  })
})

describe('formatSeconds', () => {
  it('余分な小数を丸める', () => {
    expect(formatSeconds(1.5)).toBe('1.5秒')
    expect(formatSeconds(2)).toBe('2秒')
    expect(formatSeconds(0.333333)).toBe('0.33秒')
  })
})
