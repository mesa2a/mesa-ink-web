import { describe, it, expect } from 'vitest'
import { decodeHtmlEntities } from '~/utils/htmlEntities'

describe('decodeHtmlEntities', () => {
  it('主要エンティティをデコードする', () => {
    expect(decodeHtmlEntities('a &amp; b')).toBe('a & b')
    expect(decodeHtmlEntities('&lt;tag&gt;')).toBe('<tag>')
    expect(decodeHtmlEntities('&quot;quoted&quot;')).toBe('"quoted"')
    expect(decodeHtmlEntities('it&#039;s')).toBe("it's")
    expect(decodeHtmlEntities('it&apos;s')).toBe("it's")
  })

  it('大文字小文字を問わない', () => {
    expect(decodeHtmlEntities('a &AMP; b')).toBe('a & b')
  })

  it('複数・混在をすべて変換', () => {
    expect(decodeHtmlEntities('&lt;a&gt; &amp; &lt;b&gt;')).toBe('<a> & <b>')
  })

  it('nbsp を空白にデコードする', () => {
    expect(decodeHtmlEntities('a&nbsp;b')).toBe('a b')
  })

  it('mdash / ndash をデコードする', () => {
    expect(decodeHtmlEntities('a&mdash;b')).toBe('a—b')
    expect(decodeHtmlEntities('a&ndash;b')).toBe('a–b')
  })

  it('10進・16進の数値文字参照をデコードする', () => {
    expect(decodeHtmlEntities('&#65;&#66;')).toBe('AB')
    expect(decodeHtmlEntities('&#x2F;')).toBe('/')
    expect(decodeHtmlEntities('&#x1F600;')).toBe('😀')
  })

  it('不正な数値参照は空文字に落とす', () => {
    expect(decodeHtmlEntities('&#x110000;')).toBe('')
  })

  it('未指定・該当なしはそのまま', () => {
    expect(decodeHtmlEntities()).toBe('')
    expect(decodeHtmlEntities('プレーン')).toBe('プレーン')
  })
})
