export interface TocItem {
  id: string
  text: string
  level: number
  children?: TocItem[]
}

export type TocHeading = {
  id: string
  text: string
  level: number
}

/** 見出しのフラット列を level に基づいてネストした目次ツリーへ組み立てる */
export function buildTocTree(headings: TocHeading[]): TocItem[] {
  const toc: TocItem[] = []
  const stack: TocItem[] = []

  for (const heading of headings) {
    const item: TocItem = { ...heading, children: [] }

    while (stack.length > 0 && (stack[stack.length - 1]?.level ?? 0) >= item.level) {
      stack.pop()
    }

    const parent = stack[stack.length - 1]
    if (!parent) {
      toc.push(item)
    } else {
      if (!parent.children) parent.children = []
      parent.children.push(item)
    }

    stack.push(item)
  }

  return toc
}

/** 本文の文字数からおおよその読了時間（分）を推定（最低1分） */
export function estimateReadingTime(text: string): number {
  const wordsPerMinute = 300
  const minutes = Math.ceil(text.length / wordsPerMinute)
  return Math.max(1, minutes)
}

/** 本文領域に対する現在のスクロール進捗（0〜100%）を算出 */
export function calcScrollProgress(params: {
  scrollTop: number
  windowHeight: number
  mainContentEnd: number
  relatedSectionHeight: number
}): number {
  const contentHeight = params.mainContentEnd - params.relatedSectionHeight
  const scrollableContentHeight = Math.max(0, contentHeight - params.windowHeight)

  let progress = 0
  if (scrollableContentHeight > 0) {
    const contentScrollProgress = Math.min(params.scrollTop, scrollableContentHeight)
    progress = (contentScrollProgress / scrollableContentHeight) * 100
  } else {
    progress = params.scrollTop > 0 ? 100 : 0
  }

  return Math.max(0, Math.min(100, Math.round(progress)))
}
