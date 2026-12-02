import { describe, it, expect } from 'vitest'
import { formatToJapaneseDate } from '~/utils/dateFormat'

describe('formatToJapaneseDate', () => {
  it('yyyy-mm-dd を和暦表記に変換する', () => {
    expect(formatToJapaneseDate('2024-01-01')).toBe('2024年01月01日')
    expect(formatToJapaneseDate('2024-12-31')).toBe('2024年12月31日')
  })

  it('ISO タイムスタンプは日付部分のみ使う', () => {
    expect(formatToJapaneseDate('2024-03-09T12:34:56Z')).toBe('2024年03月09日')
  })

  it('Date オブジェクトを受け付ける', () => {
    expect(formatToJapaneseDate(new Date(2024, 0, 5))).toBe('2024年01月05日')
  })

  it('未指定は空文字を返す', () => {
    expect(formatToJapaneseDate()).toBe('')
    expect(formatToJapaneseDate('')).toBe('')
  })

  it('フォーマット不整合は元文字列をそのまま返す', () => {
    expect(formatToJapaneseDate('2024/01/01')).toBe('2024/01/01')
  })
})
