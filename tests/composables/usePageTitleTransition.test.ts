import { describe, expect, it } from 'vitest'
import { titleNameForHref, planTitleTransition } from '../../app/composables/usePageTitleTransition'

// すべてのページを同じ約束でつなぐ:
// 「押したリンクの文字が、そのまま次のページの見出しになる」。
// 行き先の見出しは、ページの種類ごとに決まった名前を持つ。
describe('usePageTitleTransition', () => {
  it('knows which heading waits at the destination', () => {
    // 連載の入口 → 表紙の連載名
    expect(titleNameForHref('/article/it-term/')).toBe('series-title')
    expect(titleNameForHref('/motion/')).toBe('series-title')
    // 記事 → 記事のタイトル
    expect(titleNameForHref('/article/it-term/cloud')).toBe('article-title')
    expect(titleNameForHref('/article/name-origin/adobe/?x=1#top')).toBe('article-title')
    // そのほかのページ → ページの見出し
    for (const href of ['/', '/article', '/article/', '/search', '/search?q=api', '/about', '/privacy', '/motion/hover/']) {
      expect(titleNameForHref(href), href).toBe('page-title')
    }
  })

  it('leaves links alone when they do not lead to a page of this site', () => {
    for (const href of [null, '', '#toc', 'https://x.com/mesa2a', 'mailto:a@example.com', '//example.com/about']) {
      expect(titleNameForHref(href), String(href)).toBeNull()
    }
  })

  it('lets a heading on screen turn into the next heading in place', () => {
    expect(planTitleTransition({ hasLabel: true, existing: [{ inView: true }] })).toEqual({ action: 'in-place', suppress: [] })
  })

  it('flies the pressed label when no heading of that kind is on the page', () => {
    expect(planTitleTransition({ hasLabel: true, existing: [] })).toEqual({ action: 'fly', suppress: [] })
  })

  // 画面の外にある見出しをつなぐと、見えないところから飛んでくる。
  // そのときは見出しを外して、いま押した文字のほうをつなぐ
  it('prefers the pressed label over a heading that is scrolled out of view', () => {
    expect(planTitleTransition({ hasLabel: true, existing: [{ inView: false }] })).toEqual({ action: 'fly', suppress: [0] })
    expect(planTitleTransition({ hasLabel: true, existing: [{ inView: false }, { inView: true }] })).toEqual({ action: 'in-place', suppress: [0] })
  })

  it('does nothing special when there is no label to fly', () => {
    expect(planTitleTransition({ hasLabel: false, existing: [] })).toEqual({ action: 'none', suppress: [] })
    // 画面の外の見出しは、文字が無くても飛ばさない
    expect(planTitleTransition({ hasLabel: false, existing: [{ inView: false }] })).toEqual({ action: 'none', suppress: [0] })
  })
})
