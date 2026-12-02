// plugins/page-title-transition.client.ts
// 押したリンクの文字（data-vt-title）を、次のページの見出しへつなぐ。
// 約束ごとは composables/usePageTitleTransition.ts にある。
// ここでは、押した瞬間に文字へ名前を付け、ページが変わったら元に戻す。
import { nextTick } from 'vue'
import { useArticleViewTransition } from '~/composables/useArticleViewTransition'
import { titleNameForHref, planTitleTransition, type TitleTransitionName } from '~/composables/usePageTitleTransition'

// いまのページで、その名前を持っている見出し
const existingSelectors: Record<TitleTransitionName, string> = {
  'series-title': '.series-cover__title, [style*="view-transition-name: series-title"]',
  'article-title': '[style*="view-transition-name: article-title"]',
  'page-title': '[data-vt-page-title]',
}

const normalizePath = (path: string) => (path.endsWith('/') ? path : `${path}/`)

const isInView = (el: Element) => {
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight
}

export default defineNuxtPlugin((nuxtApp) => {
  if (!('startViewTransition' in document)) return

  const { markArticleTransitionFromClick } = useArticleViewTransition()

  // 名前を付けた・外した要素と、その前のインラインの値。ページが変わったら戻す
  let touched: { el: HTMLElement; previous: string }[] = []

  const setName = (el: HTMLElement, name: string) => {
    touched.push({ el, previous: el.style.viewTransitionName })
    el.style.viewTransitionName = name
  }

  const reset = () => {
    for (const { el, previous } of touched.reverse()) el.style.viewTransitionName = previous
    touched = []
  }

  const onClick = async (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const target = event.target instanceof Element ? event.target : null
    const link = target?.closest<HTMLAnchorElement>('a[href]')
    if (!link || link.target === '_blank') return
    // タイル・記事カード・新着の行は、自分でつなぐ（SeriesShelf / ArticleList / HomeLatestList）
    if (link.matches('.series-book, .postlistmode, .latest-row')) return

    const href = link.getAttribute('href')
    const name = titleNameForHref(href)
    if (!name || !href) return
    const cleanHref = (href.split('#')[0] ?? '').split('?')[0] ?? ''
    if (normalizePath(cleanHref) === normalizePath(window.location.pathname)) return

    reset()
    // 記事へ進むときは、行き先の記事のタイトルに名前が付くようにする
    if (name === 'article-title') markArticleTransitionFromClick(href)
    // 連載や記事の「いまつなぐもの」が変わった結果を、DOM に反映させてから調べる
    await nextTick()

    const from = link.dataset.vtTitleFrom
    const label = from
      ? document.querySelector<HTMLElement>(from)
      : link.matches('[data-vt-title]')
        ? link
        : link.querySelector<HTMLElement>('[data-vt-title]')

    const existing = Array.from(document.querySelectorAll<HTMLElement>(existingSelectors[name])).filter((el) => el !== label)
    const plan = planTitleTransition({
      hasLabel: !!label && isInView(label),
      existing: existing.map((el) => ({ inView: isInView(el) })),
    })

    for (const index of plan.suppress) {
      const targetEl = existing[index]
      if (targetEl) setName(targetEl, 'none')
    }
    if (plan.action === 'fly' && label) setName(label, name)
  }

  document.addEventListener('click', onClick, { capture: true })
  // 押した文字の名前は、ルートが切り替わった直後に外す（ヘッダーやフッターは残り続けるため）。
  // ここは古い画面の撮影より後で、新しい画面の描画より前。page:finish まで待つと新しい画面の撮影に
  // 間に合わないことがあり、文字と見出しの名前が重なって遷移そのものが中断される
  const router = useRouter()
  router.afterEach(reset)
  nuxtApp.hook('page:finish', reset)
})
