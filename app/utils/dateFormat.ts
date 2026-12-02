/**
 * "yyyy-mm-dd" または ISO タイムスタンプ → "yyyy年mm月dd日"
 * 副作用のない純粋関数（旧 composables/useFormatDate から移設）。
 */
export function formatToJapaneseDate(isoDate?: string | Date): string {
  if (!isoDate) {
    // 値が無ければ空文字を返す
    return ''
  }
  if (isoDate instanceof Date) {
    return `${isoDate.getFullYear()}年${String(isoDate.getMonth() + 1).padStart(2, '0')}月${String(isoDate.getDate()).padStart(2, '0')}日`
  }
  // タイムスタンプ付きの場合は先頭の日付部分だけ抜き出し
  const [datePart] = isoDate.split('T')
  const parts = datePart ? datePart.split('-') : []
  if (parts.length !== 3) {
    // フォーマット不整合でも例外を投げず元文字列を返す
    return isoDate
  }
  const [year = '', month = '', day = ''] = parts
  return `${year}年${month.padStart(2, '0')}月${day.padStart(2, '0')}日`
}
