import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('seamless transition surface', () => {
  // 2026-11-12: 全ページをつなぐ方針に変えた（tests/styles/seamlessAllPages.test.ts）。
  // ページ全体は「止める」のではなく、短くやわらかいフェードにする
  it('enables document View Transition and morphs shared elements over a soft page fade', () => {
    const config = read('nuxt.config.ts')
    const app = read('app/app.vue')

    expect(config).toMatch(/experimental:\s*\{[\s\S]*?viewTransition:\s*true/)
    // 「動きを減らす」設定でも遷移は始める（動かないフェードにする。tests/styles/seamlessAllPages.test.ts）
    expect(config).toMatch(/^  app:\s*\{[\s\S]*?viewTransition:\s*'always'/m)
    expect(config.match(/^  app:\s*\{/gm) || []).toHaveLength(1)
    // 既定の重ね合わせ（plus-lighter）は面が明るく光るので使わない
    expect(app).toMatch(/::view-transition-old\(root\),\s*\n?::view-transition-new\(root\)\s*\{[\s\S]*?mix-blend-mode: normal/)
    expect(app).toMatch(/::view-transition-group\(article-image\)/)
  })

  it('keeps page-level backgrounds flat so route changes do not flash between surfaces', () => {
    const app = read('app/app.vue')
    const article = read('app/assets/css/article.scss')
    const home = read('app/pages/tech/index.vue')

    expect(app).not.toContain('linear-gradient(180deg, #fffaf7 0%, #fff7f2 38%, #ffffff 100%)')
    expect(article).not.toContain('linear-gradient(180deg, #fffaf7 0%, #ffffff 34%, #fffaf7 100%)')
    expect(home).not.toContain('linear-gradient(180deg, #fffaf7 0%, #fff8eb 100%)')
  })

  // 2026-11-12: 固定ヘッダーだけは自分の層に分ける（ページのフェードや、変形する要素の下に潜らないように）。
  // 名前を付けるのは固定されている .head 自身（components/TheHeader.vue）。ページ全体やフッターには付けない
  it('layers only the fixed header, never the page shell or the footer', () => {
    const app = read('app/app.vue')

    expect(app).not.toContain('view-transition-name: site-footer')
    expect(app).not.toContain('view-transition-name: page-shell')
    expect(app).not.toContain('::view-transition-group(site-footer)')
    expect(read('app/layouts/default.vue')).not.toContain('view-transition-name')
  })

  it('uses a shared image overlay fallback instead of fading the whole page', () => {
    const app = read('app/app.vue')
    const composable = read('app/composables/useArticleViewTransition.ts')

    expect(app).not.toContain("name: 'route-flow'")
    expect(app).not.toContain('.route-flow-enter-active')
    expect(app).not.toContain('animation-duration: 1ms !important')
    expect(composable).toContain('pendingArticleImageTransition')
    expect(composable).toContain('animateArticleImageToHero')
    expect(composable).toContain('prefersReducedMotion ? 260 : 540')
    // ネイティブView Transition対応ブラウザではJSオーバーレイを使わず二重アニメを防ぐ
    expect(composable).toContain('startViewTransition')
  })

  it('does not layout-contain the page shell because article sticky sidebars must keep working', () => {
    const app = read('app/app.vue')
    const pageShellBlock = app.match(/\.page-shell\s*\{[\s\S]*?\n\}/)?.[0] || ''

    expect(pageShellBlock).not.toContain('contain: layout paint')
  })

  it('does not paint-contain the fixed header', () => {
    const app = read('app/app.vue')
    const headerBlock = app.match(/\.header\s*\{[\s\S]*?\n\}/)?.[0] || ''

    expect(headerBlock).not.toContain('contain: layout paint')
  })
})
