import { beforeEach, describe, expect, it } from 'vitest'
import {
  seriesSegmentFromHref,
  resolveSeriesTransitionOnLink,
  useSeriesTransition,
} from '../../app/composables/useSeriesTransition'

// 連載タイル → 連載ページの表紙を、同じ面が広がるようにつなぐ。
// 4枚のタイルに同じ view-transition-name は付けられないので、押した1枚だけに付ける。
describe('useSeriesTransition', () => {
  beforeEach(() => {
    useSeriesTransition().markSeriesTransition(null)
  })

  it('finds the series a link points to, only for the series entrances', () => {
    expect(seriesSegmentFromHref('/article/it-term/')).toBe('it-term')
    expect(seriesSegmentFromHref('/article/name-origin')).toBe('name-origin')
    expect(seriesSegmentFromHref('/motion/?from=home#top')).toBe('motion')
    // 記事そのものや、他のページは連載の入口ではない
    expect(seriesSegmentFromHref('/article/it-term/cloud')).toBeNull()
    expect(seriesSegmentFromHref('/article')).toBeNull()
    expect(seriesSegmentFromHref('/')).toBeNull()
    expect(seriesSegmentFromHref(null)).toBeNull()
  })

  it('names the surface, title and motif of the active series only', () => {
    const transition = useSeriesTransition()

    expect(transition.getSeriesTransitionStyle('it-term', 'surface')).toEqual({ viewTransitionName: 'none' })

    transition.markSeriesTransition('it-term')

    expect(transition.getSeriesTransitionStyle('it-term', 'surface')).toEqual({ viewTransitionName: 'series-surface' })
    expect(transition.getSeriesTransitionStyle('it-term', 'title')).toEqual({ viewTransitionName: 'series-title' })
    expect(transition.getSeriesTransitionStyle('it-term', 'motif')).toEqual({ viewTransitionName: 'series-motif' })
    expect(transition.getSeriesTransitionStyle('motion', 'surface')).toEqual({ viewTransitionName: 'none' })
  })

  it('morphs from a tile, but not from a plain link to another series', () => {
    const transition = useSeriesTransition()
    transition.markSeriesTransition('it-term')

    // タイルを押した: その連載をつなぐ
    resolveSeriesTransitionOnLink('/article/name-origin/', true)
    expect(transition.activeSeries.value).toBe('name-origin')

    // ヘッダーなど、タイルではないリンクで別の連載へ: 無関係なタイルが変形しないように外す
    resolveSeriesTransitionOnLink('/motion/', false)
    expect(transition.activeSeries.value).toBeNull()
  })

  // 実際のコマで確認した結果: トップへリンクで戻ると、タイルは画面のずっと下にあるので
  // 表紙が画面の外へ飛んでいく。リンクで離れるときはつながず、静かに消す
  it('does not morph when a plain link leaves the cover for a page where the tile is far away', () => {
    const transition = useSeriesTransition()
    transition.markSeriesTransition('it-term')

    resolveSeriesTransitionOnLink('/', false)
    expect(transition.activeSeries.value).toBeNull()

    transition.markSeriesTransition('it-term')
    resolveSeriesTransitionOnLink('/article/it-term/cloud', false)
    expect(transition.activeSeries.value).toBeNull()
  })

  it('still morphs back into the tile on the series index, where the tiles sit at the top', () => {
    const transition = useSeriesTransition()
    transition.markSeriesTransition('it-term')

    resolveSeriesTransitionOnLink('/article', false)
    resolveSeriesTransitionOnLink('/article/', false)
    expect(transition.activeSeries.value).toBe('it-term')
  })
})
