// composables/useSeriesTransition.ts
// 連載タイル（SeriesShelf）→ 連載ページの表紙（SeriesCover）を、同じ面が広がるようにつなぐ。
// View Transition の名前はページ内で1つしか使えないので、4枚のタイルのうち
// 「いまつなぐ連載」の1枚だけに名前を付ける。表紙は常に同じ名前を持つ（SeriesCover.vue の CSS）。
import { ref } from 'vue'
import { seriesPathMap } from '~/utils/courseTitle'

type SeriesTransitionPart = 'surface' | 'title' | 'motif'

// いまつなぐ連載。表紙を開くとその連載になるので、戻るときは表紙がタイルへ縮んで戻る
const activeSeries = ref<string | null>(null)

const normalizePath = (href: string) => {
  const path = (href.split('#')[0] ?? '').split('?')[0] ?? ''
  return path.endsWith('/') ? path : `${path}/`
}

// リンク先が連載の入口なら、その連載を返す（記事そのものや他のページは null）
export const seriesSegmentFromHref = (href?: string | null): string | null => {
  if (!href) return null
  const target = normalizePath(href)
  for (const [segment, path] of Object.entries(seriesPathMap)) {
    if (normalizePath(path) === target) return segment
  }
  return null
}

// 連載一覧（/article）。タイルがページの上にあるので、表紙からここへはタイルへ戻してつなぐ
const seriesIndexPath = '/article/'

// リンクを押したときの判断。
// - タイルを押した: その連載をつなぐ
// - 連載一覧へ: そのまま。表紙がタイルへ縮んで戻る
// - それ以外のリンク: 外す。別の連載へ進むときに無関係なタイルが変形したり、
//   トップへ戻るときに表紙が画面の外のタイルへ飛んでいったりしないように
// ブラウザの「戻る」はリンクを押さないので、表紙はタイルへ戻ってつながる
export const resolveSeriesTransitionOnLink = (href: string | null | undefined, isTile: boolean) => {
  if (!href || href.startsWith('#')) return
  if (isTile) {
    const segment = seriesSegmentFromHref(href)
    if (segment) activeSeries.value = segment
    return
  }
  if (normalizePath(href) === seriesIndexPath) return
  activeSeries.value = null
}

export const useSeriesTransition = () => {
  const markSeriesTransition = (segment: string | null) => {
    activeSeries.value = segment
  }

  const getSeriesTransitionStyle = (segment: string, part: SeriesTransitionPart) => ({
    viewTransitionName: activeSeries.value === segment ? `series-${part}` : 'none',
  })

  return { activeSeries, markSeriesTransition, getSeriesTransitionStyle }
}
