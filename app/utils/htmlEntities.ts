/**
 * アンパサンドの表記ゆれを `&` に正規化（HTMLエンティティ `&amp;` と全角 `＆`）。
 * 名寄せ・検索照合の前処理として複数箇所で共有する。
 */
export function normalizeAmpersand(text = '') {
  return text
    .replace(/&amp;/gi, '&')
    .replace(/＆/g, '&')
}

/** 主要なHTMLエンティティをデコード（汎用・ドメイン非依存） */
export function decodeHtmlEntities(text = '') {
  return text
    // 数値文字参照（10進 &#123; / 16進 &#x1F;）を汎用デコード
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => safeFromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => safeFromCodePoint(parseInt(dec, 10)))
    // 名前付きエンティティ
    .replace(/&nbsp;/gi, ' ')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    // アンパサンドは最後に処理（先に戻すと上の実体が壊れるため）
    .replace(/&amp;/gi, '&')
}

/** コードポイントから安全に文字を得る（不正値は空文字に落とす） */
function safeFromCodePoint(code: number): string {
  if (!Number.isInteger(code) || code < 0 || code > 0x10ffff) return ''
  try {
    return String.fromCodePoint(code)
  } catch {
    return ''
  }
}
