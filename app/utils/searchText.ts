import { normalizeAmpersand } from '~/utils/htmlEntities'

/** 検索照合用にテキストを正規化（全角英数字・記号、結合濁点、大文字小文字、空白を吸収） */
export function normalizeSearchText(text = '') {
  return normalizeAmpersand(text)
    // NFKC で全角英数字・記号を半角へ、結合濁点(か+゙)を合成形(が)へ畳む
    .normalize('NFKC')
    .toLowerCase()
    .trim()
}
