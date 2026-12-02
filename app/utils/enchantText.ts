import { decodeHtmlEntities } from '~/utils/htmlEntities'

/** アイテム名を比較用に正規化（全角記号・空白を吸収） */
export function normalizeItemName(name: string) {
  return decodeHtmlEntities(name)
    .replace(/＆/g, '&')
    .replace(/[［]/g, '[')
    .replace(/[］]/g, ']')
    .replace(/\s+/g, '')
    .trim()
}

/** 末尾のスロット表記 [N] を除いたベース名 */
export function itemBaseName(name: string) {
  return normalizeItemName(name).replace(/\[\d+\]$/g, '')
}
