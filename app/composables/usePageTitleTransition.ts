// composables/usePageTitleTransition.ts
// すべてのページを同じ約束でつなぐ:
// 「押したリンクの文字が、そのまま次のページの見出しになる」。
// 行き先の見出しは、ページの種類ごとに決まった View Transition の名前を持つ。
//   連載の入口 → series-title（SeriesCover の連載名）
//   記事       → article-title（記事のタイトル）
//   そのほか   → page-title（data-vt-page-title を付けた h1）
// 実際に DOM に名前を付けるのは plugins/page-title-transition.client.ts。
import { seriesSegmentFromHref } from '~/composables/useSeriesTransition'

export type TitleTransitionName = 'series-title' | 'article-title' | 'page-title'

const normalizePath = (href: string) => {
  const path = (href.split('#')[0] ?? '').split('?')[0] ?? ''
  return path.endsWith('/') ? path : `${path}/`
}

const plainPages = ['/', '/article/', '/search/', '/about/', '/privacy/']

// リンク先で待っている見出しの名前（このサイトのページでなければ null）
export const titleNameForHref = (href?: string | null): TitleTransitionName | null => {
  if (!href || !href.startsWith('/') || href.startsWith('//')) return null
  const path = normalizePath(href)
  if (seriesSegmentFromHref(path)) return 'series-title'
  if (/^\/article\/[^/]+\/[^/]+\/$/.test(path)) return 'article-title'
  if (plainPages.includes(path) || /^\/motion\/[^/]+\/$/.test(path)) return 'page-title'
  return null
}

// いまのページにある同じ名前の見出し（existing）と、押した文字（label）から、つなぎ方を決める。
// - 画面に見えている見出しがある: その場で次の見出しに変わる（in-place）
// - 無い: 押した文字が飛んで見出しになる（fly）
// - 画面の外にある見出しは、見えないところから飛んでくるので外す（suppress に番号を返す）
export const planTitleTransition = ({
  hasLabel,
  existing,
}: {
  hasLabel: boolean
  existing: { inView: boolean }[]
}): { action: 'in-place' | 'fly' | 'none'; suppress: number[] } => {
  const suppress = existing.flatMap((item, index) => (item.inView ? [] : [index]))
  const visible = existing.some((item) => item.inView)
  return { action: visible ? 'in-place' : hasLabel ? 'fly' : 'none', suppress }
}
