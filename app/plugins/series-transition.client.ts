// plugins/series-transition.client.ts
// タイル以外のリンク（ヘッダー・フッター・パンくず）でページを移るときは、連載の面をつながない。
// 前に開いた連載のタイルが無関係な表紙へ変形したり、表紙が画面の外のタイルへ飛んでいったりするため。
// タイル自身は SeriesShelf.vue が自分で印を付ける。
import { resolveSeriesTransitionOnLink } from '~/composables/useSeriesTransition'

export default defineNuxtPlugin(() => {
  const onLinkPress = (event: PointerEvent | MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    const target = event.target instanceof Element ? event.target : null
    const link = target?.closest<HTMLAnchorElement>('a[href]')
    if (!link || link.classList.contains('series-book')) return

    resolveSeriesTransitionOnLink(link.getAttribute('href'), false)
  }

  document.addEventListener('pointerdown', onLinkPress, { capture: true, passive: true })
  document.addEventListener('click', onLinkPress, { capture: true, passive: true })
})
