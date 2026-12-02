/**
 * 簡易HTMLサニタイザー
 * 許可リストにないタグを除去し、許可タグも属性を全ストリップしてXSSを防止する。
 * データは信頼済み（リポジトリ内の静的データ）である前提の軽量実装。
 */
const ALLOWED_TAGS = new Set(['strong', 'em', 'b', 'i', 'br', 'span', 'code'])

// タグ全体にマッチする正規表現。属性値はクォート内を丸ごと消費するため、
// 属性値に含まれる `>`（例: <span title="a>b">）で途中終端しない。
const TAG_PATTERN = /<\/?([a-zA-Z][a-zA-Z0-9]*)(?:\s+[^\s"'=<>`/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*\s*\/?>/g

function stripTagsOnce(html: string): string {
  return html.replace(TAG_PATTERN, (match, tagName: string) => {
    const tag = tagName.toLowerCase()
    if (!ALLOWED_TAGS.has(tag)) return ''
    // 閉じタグ
    if (match.startsWith('</')) return `</${tag}>`
    // 開きタグ（属性は全除去。自己終了は維持）
    const selfClosing = /\/>\s*$/.test(match) ? ' /' : ''
    return `<${tag}${selfClosing}>`
  })
}

export function sanitizeHtml(html: string): string {
  // 除去後に再結合したタグ（例: <scr<script>ipt> → <script>）を潰すため、安定するまで反復する。
  let current = html
  for (let i = 0; i < 20; i++) {
    const next = stripTagsOnce(current)
    if (next === current) return next
    current = next
  }
  return current
}
