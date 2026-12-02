// ROラトリオのビルド共有URLで使われる MIG ビットパッキング・コーデック。
// 値と各フィールドのビット幅を詰め込み、6bit単位の文字列へ変換する低レベル処理。
// ドメイン（職業・部位など）の知識は持たず、汎用のエンコードのみを担う。

const MIG_LETTERS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'

/** 数値を MIG 文字列へ（6bit/桁、length 桁にゼロ詰め） */
export function toMig(value: number, length: number) {
  let current = Math.floor(value)
  let converted = ''
  while (current > 0) {
    const digit = current % 64
    converted = MIG_LETTERS[digit] + converted
    current = (current - digit) / 64
  }
  return converted.padStart(length, MIG_LETTERS[0])
}

/** MIG 1文字を数値へ（未知文字は0） */
export function migToNumber(char: string) {
  return Math.max(0, MIG_LETTERS.indexOf(char))
}

function appendToDataText(dataText: string, bitOffset: number, value: number, propBits: number) {
  const propValue = Math.max(0, Math.floor(value))
  const prevBits = (6 - (bitOffset % 6)) % 6
  const spliceBits = Math.min(prevBits, propBits)
  const coreBits = Math.floor((propBits - spliceBits) / 6) * 6
  const extraBits = propBits - coreBits - spliceBits
  let nextText = dataText

  if (spliceBits !== 0) {
    const prevNum = migToNumber(nextText.slice(-1))
    const shiftBits = propBits - spliceBits
    const shiftedNum = Math.floor(propValue / (2 ** shiftBits))
    const mixedNum = prevNum + (shiftedNum * (2 ** (6 - prevBits)))
    nextText = nextText.slice(0, -1) + toMig(mixedNum, 1)
  }

  if (coreBits !== 0) {
    const coreValue = Math.floor(propValue / (2 ** extraBits)) % (2 ** coreBits)
    nextText += toMig(coreValue, coreBits / 6)
  }

  if (extraBits !== 0) {
    const extraValue = propValue % (2 ** extraBits)
    nextText += toMig(extraValue, 1)
  }

  return nextText
}

/** [値, ビット幅] の並びを1ユニットの MIG 文字列へエンコード */
export function encodeUnit(fields: Array<[number, number]>) {
  let dataText = ''
  let bitOffset = 0

  for (const [value, propBits] of fields) {
    dataText = appendToDataText(dataText, bitOffset, value, propBits)
    bitOffset += propBits
  }

  return dataText
}

/** 連続するゼロを短縮表記（.xx / ~xxxx）へ圧縮 */
export function compressMigText(dataText: string) {
  const maxCount = MIG_LETTERS.length ** 2 - 1
  const zeroPattern = new RegExp(`0{3,${maxCount}}`, 'g')
  return dataText.replace(zeroPattern, (zeros) => {
    if (zeros.length < MIG_LETTERS.length) return `.${toMig(zeros.length, 1)}`
    return `~${toMig(zeros.length, 2)}`
  })
}
