const SECTION_DIVIDER = '―――――――――――――'

export function omitFlavorText(description = '') {
  const dividerIndex = description.indexOf(SECTION_DIVIDER)
  if (dividerIndex < 0) return description

  const firstSection = description.slice(0, dividerIndex)
  if (/[+\-%％]|\b(?:Atk|Matk|Def|Mdef|Str|Agi|Vit|Int|Dex|Luk|MaxHP|MaxSP)\b/i.test(firstSection)) {
    return description
  }

  return description
    .slice(dividerIndex + SECTION_DIVIDER.length)
    .replace(/^\n+/, '')
}

/** descriptionから触媒情報を抽出（「XXX」N個 / N枚 パターン） */
export function extractCatalyst(desc: string): string {
  if (!desc) return ''
  const m1 = desc.match(/「([^」]+)」[をの]?(\d[\d,]*)個/)
  if (m1?.[1] && m1[2]) return `${m1[1]} × ${m1[2].replace(/,/g, '')}個`
  const m2 = desc.match(/「([^」]+)」を?(\d[\d,]*)枚/)
  if (m2?.[1] && m2[2]) return `${m2[1]} × ${m2[2].replace(/,/g, '')}枚`
  return ''
}

/** descriptionから対象アイテムの必要超越段階を抽出 */
export function extractRequiredTranscendStage(desc: string): number {
  const match = desc.match(/対象アイテムの超越段階:\s*(\d+)以上/)
  return match ? Number(match[1]) : 0
}
