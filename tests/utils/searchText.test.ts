import { describe, it, expect } from 'vitest'
import { normalizeSearchText } from '~/utils/searchText'

describe('normalizeSearchText', () => {
  it('大文字を小文字に畳む', () => {
    expect(normalizeSearchText('Poring')).toBe('poring')
  })

  it('全角英数字を半角に畳む（NFKC）', () => {
    expect(normalizeSearchText('ＡＢＣ１２３')).toBe('abc123')
  })

  it('結合濁点を合成形に畳む（NFKC）', () => {
    // 'か' + U+3099(結合濁点) が 'が' と一致する
    const combining = 'か' + String.fromCharCode(0x3099)
    expect(normalizeSearchText(combining)).toBe(normalizeSearchText('が'))
  })

  it('全角＆と &amp; を & に正規化する', () => {
    expect(normalizeSearchText('A＆B')).toBe('a&b')
    expect(normalizeSearchText('A&amp;B')).toBe('a&b')
  })

  it('前後の空白を除去する', () => {
    expect(normalizeSearchText('  ポリン  ')).toBe('ポリン')
  })

  it('全角括弧を半角に畳む', () => {
    expect(normalizeSearchText('（Ａ）')).toBe('(a)')
  })

  it('未指定は空文字', () => {
    expect(normalizeSearchText()).toBe('')
  })
})
