import { describe, it, expect } from 'vitest'
import { sanitizeQueryParam } from '~/utils/queryParam'

describe('sanitizeQueryParam', () => {
  it('通常の文字列はそのまま返す', () => {
    expect(sanitizeQueryParam('ポリン')).toBe('ポリン')
  })

  it('HTML特殊文字を除去する', () => {
    expect(sanitizeQueryParam('<script>alert("x")</script>')).toBe('scriptalert(x)/script')
  })

  it('javascript: スキームを除去する（大文字小文字問わず）', () => {
    expect(sanitizeQueryParam('JavaScript:void(0)')).toBe('void(0)')
  })

  it('既定で100文字に切り詰める', () => {
    const long = 'あ'.repeat(150)
    expect(sanitizeQueryParam(long)).toHaveLength(100)
  })

  it('maxLength を指定できる', () => {
    expect(sanitizeQueryParam('abcdef', 3)).toBe('abc')
  })

  it('falsy な値は空文字を返す', () => {
    expect(sanitizeQueryParam(undefined)).toBe('')
    expect(sanitizeQueryParam(null)).toBe('')
    expect(sanitizeQueryParam('')).toBe('')
    expect(sanitizeQueryParam(0)).toBe('')
  })

  it('配列（同名クエリ複数）は先頭要素を採用する', () => {
    expect(sanitizeQueryParam(['ポリン', 'ドロップス'])).toBe('ポリン')
  })

  it('入れ子で再構成される javascript: も除去する', () => {
    expect(sanitizeQueryParam('jajavascript:vascript:alert(1)')).toBe('alert(1)')
  })

  it('制御文字（タブ・改行・DEL）を除去する', () => {
    const s = 'a' + String.fromCharCode(9) + 'b' + String.fromCharCode(10) + 'c' + String.fromCharCode(127) + 'd'
    expect(sanitizeQueryParam(s)).toBe('abcd')
  })
})
