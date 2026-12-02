import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

// 2026-11-12: グラデーションは解禁した（ユーザーの指示）。
// 以前ここにあった「about 以外でグラデーションを使わない」テストは外した。
describe('protected hooks (formerly: flat color direction outside about page)', () => {
  it('keeps protected article and mobile navigation hooks in place', () => {
    const articlePage = readFileSync('app/pages/[type]/[category]/[slug].vue', 'utf8')
    const transition = readFileSync('app/composables/useArticleViewTransition.ts', 'utf8')
    const mobileMenu = readFileSync('app/components/MobileFixedMenu.vue', 'utf8')

    expect(articlePage).toContain('class="article-title"')
    expect(articlePage).toContain("getArticleTransitionStyle(articleData.path, 'title')")
    expect(articlePage).toContain("getArticleTransitionStyle(articleData.path, 'image')")
    expect(transition).toContain('ArticleTransitionPart = \'image\' | \'title\'')
    expect(transition).toContain('`article-${part}`')
    expect(mobileMenu).toContain('aria-label="モバイルメニュー"')
    expect(mobileMenu).toContain('class="tip ctrl"')
    expect(mobileMenu).toContain('.slice a')
  })
})
