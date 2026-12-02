/**
 * URLクエリパラメータを安全な文字列に正規化する。
 * XSS対策として制御文字・`< > " '` を除去し、`javascript:` は入れ子で再構成されないよう
 * 変化が無くなるまで繰り返し除去する。最後に長さを制限する。値が無ければ空文字を返す。
 */
export function sanitizeQueryParam(val: unknown, maxLength = 100): string {
  if (!val) return ''
  // 配列（同名クエリ複数）で来た場合は先頭要素を採用
  const raw = Array.isArray(val) ? val[0] : val
  if (raw == null) return ''

  // 制御文字（0x00–0x1F と 0x7F）を除去。ソースに生の制御文字を書かずコードポイントで判定。
  let out = Array.from(String(raw))
    .filter((ch) => {
      const code = ch.charCodeAt(0)
      return code > 0x1f && code !== 0x7f
    })
    .join('')
    .replace(/[<>"']/g, '')

  // `ja` + `javascript:` + `vascript:` のような入れ子で再構成されないよう安定化
  let prev
  do {
    prev = out
    out = out.replace(/javascript:/gi, '')
  } while (out !== prev)

  return out.slice(0, maxLength)
}
