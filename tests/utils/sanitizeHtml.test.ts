import { describe, expect, it } from 'vitest'
import { sanitizeHtml } from '../../app/utils/sanitizeHtml'

describe('sanitizeHtml', () => {
  it('許可タグ（strong/em/b/i/br/span/code）はそのまま残す', () => {
    const input = '<strong>強調</strong> <em>斜体</em> <code>コード</code><br>'
    expect(sanitizeHtml(input)).toBe('<strong>強調</strong> <em>斜体</em> <code>コード</code><br>')
  })

  it('許可タグの属性はすべて除去する', () => {
    expect(sanitizeHtml('<span style="color:red" onclick="alert(1)">x</span>'))
      .toBe('<span>x</span>')
  })

  it('許可されないタグ（script/div/a など）は除去する', () => {
    expect(sanitizeHtml('<div>a</div>')).toBe('a')
    expect(sanitizeHtml('<a href="https://evil">link</a>')).toBe('link')
  })

  it('script タグを無害化する（開始・終了タグとも除去、中身はテキスト化）', () => {
    expect(sanitizeHtml('<script>alert(1)</script>')).toBe('alert(1)')
  })

  it('img の onerror ベース XSS を無害化する（img は非許可のため除去）', () => {
    expect(sanitizeHtml('<img src=x onerror=alert(1)>')).toBe('')
  })

  it('タグ名の大文字小文字を正規化する', () => {
    expect(sanitizeHtml('<STRONG>x</STRONG>')).toBe('<strong>x</strong>')
  })

  it('タグを含まないプレーンテキストはそのまま返す', () => {
    expect(sanitizeHtml('ただのテキスト & 記号')).toBe('ただのテキスト & 記号')
  })

  it('自己終了タグの許可タグは維持する', () => {
    expect(sanitizeHtml('<br/>')).toBe('<br />')
  })

  it('属性値に > を含む非許可タグでも中身を漏らさない', () => {
    // 旧実装は属性内の > で途中終端し `b">` がテキスト残留していた
    const out = sanitizeHtml('<img title="a>b" src=x>x')
    expect(out).toBe('x')
    expect(out).not.toContain('"')
    expect(out).not.toContain('>')
  })

  it('属性値に > を含む許可タグは属性を落として維持する', () => {
    expect(sanitizeHtml('<span title="a>b">x</span>')).toBe('<span>x</span>')
  })

  it('入れ子で偽装した script を無害化する（実行可能なタグを残さない）', () => {
    const out = sanitizeHtml('<scr<script>ipt>alert(1)</script>')
    expect(out.toLowerCase()).not.toContain('<script>')
  })

  it('大文字属性つきの非許可タグも除去する', () => {
    expect(sanitizeHtml('<A HREF="x" ONCLICK="y()">link</A>')).toBe('link')
  })
})
