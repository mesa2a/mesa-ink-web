import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('audit hardening', () => {
  it('provides a main landmark and keyboard skip link', () => {
    const layout = read('app/layouts/default.vue')

    expect(layout).toContain('href="#main-content"')
    expect(layout).toContain('<main id="main-content"')
  })

  it('keeps the mobile navigation from covering page content', () => {
    const app = read('app/app.vue')
    const menu = read('app/components/MobileFixedMenu.vue')

    expect(app).toContain('--mobile-nav-clearance')
    expect(app).toContain('padding-bottom: var(--mobile-nav-clearance)')
    expect(menu).not.toContain('role="menubar"')
    expect(menu).not.toContain('role="menuitem"')
  })

  it('does not hide essential home content before JavaScript runs', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).not.toContain('class="hero-learning-copy opacity-0"')
    expect(hero).not.toContain('class="card opacity-0"')
    expect(hero).toContain('prefers-reduced-motion: reduce')
  })

  it('sets response security headers and avoids unsafe eval', () => {
    const config = read('nuxt.config.ts')

    expect(config).toContain("'X-Content-Type-Options': 'nosniff'")
    expect(config).toContain("'Referrer-Policy': 'strict-origin-when-cross-origin'")
    expect(config).toContain("'Permissions-Policy'")
    expect(config).toContain("'X-Frame-Options': 'DENY'")
    expect(config).not.toContain("'unsafe-eval'")
  })

  it('keeps the development server local and restricts filesystem access', () => {
    const config = read('nuxt.config.ts')

    expect(config).toContain("host: '127.0.0.1'")
    expect(config).toContain('strictPort: true')
    expect(config).toContain('strict: true')
    expect(config).not.toContain('strict: false')
  })

  it('keeps generated page titles from repeating the site name', () => {
    const config = read('nuxt.config.ts')
    const search = read('app/pages/search/index.vue')

    expect(config).not.toContain("titleTemplate: '%s｜めされよ！'")
    expect(search).toContain("title: '記事検索｜めされよ！'")
    expect(search).not.toContain('titleTemplate:')
  })

  it('announces asynchronous search states to assistive technology', () => {
    const search = read('app/pages/search/index.vue')

    expect(search.match(/role="status"/g)?.length).toBeGreaterThanOrEqual(3)
    expect(search).toContain('aria-live="polite"')
    expect(search).toContain('aria-atomic="true"')
  })

  it('keeps search state synchronized with same-page query navigation', () => {
    const search = read('app/pages/search/index.vue')

    expect(search).toContain('watch(() => route.query.q')
    expect(search).toContain('normalizeSearchQuery')
  })

  it('keeps downloaded font CSS out of every rendered HTML document', () => {
    const config = read('nuxt.config.ts')

    expect(config).toContain('inlineStyles: false')
  })

  it('uses one top-level heading on the home page', () => {
    const home = read('app/pages/tech/index.vue')
    const hero = read('app/components/HomeHeroSection.vue')
    const header = read('app/components/TheHeader.vue')

    expect((home.match(/<h1/g) ?? []).length + (hero.match(/<h1/g) ?? []).length).toBe(1)
    expect(header).not.toContain('<h1')
  })

  it('gives search and index routes a single page heading', () => {
    const search = read('app/pages/search/index.vue')
    const category = read('app/pages/[type]/[category]/index.vue')
    const typeIndex = read('app/pages/[type]/index.vue')

    expect(search).toContain(':heading-level="1"')
    // 2026-11 改装: 連載ページの h1 は SeriesCover、連載一覧の h1 は ArticleLinksList の見出しが持つ
    expect(category).toContain('<SeriesCover')
    expect(read('app/components/SeriesCover.vue')).toContain('<h1')
    expect(typeIndex).toContain('<ArticleLinksList')
    expect(read('app/components/ArticleLinksList.vue')).toContain(':heading-level="1"')
  })

  it('does not keep the obsolete Nuxt Content edge package', () => {
    const packageJson = read('package.json')

    expect(packageJson).not.toContain('"@nuxt/content-edge"')
  })

  it('uses canonical query URLs from every search form', () => {
    const advancedSearch = read('app/components/AdvancedSearchForm.vue')

    expect(advancedSearch).toContain('/search?q=')
    expect(advancedSearch).not.toContain('/search/${encodeURIComponent(searchQuery)}')
  })

  it('uses the same visible keyword limit in advanced search', () => {
    const advancedSearch = read('app/components/AdvancedSearchForm.vue')

    expect(advancedSearch).toContain('maxlength="100"')
    expect(advancedSearch).toContain('id="keyword-help"')
  })

  it('updates the mobile menu label with its state', () => {
    const header = read('app/components/TheHeader.vue')

    expect(header).toContain(':aria-label="isMenuOpen ? \'メニューを閉じる\' : \'メニューを開く\'"')
    expect(header).toContain('v-show="isMenuOpen"')
  })

  it('makes bookmark modals keyboard and screen-reader accessible', () => {
    const bookmark = read('app/components/EnhancedBookmarkButton.vue')

    expect(bookmark).toContain('role="dialog"')
    expect(bookmark).toContain('aria-modal="true"')
    expect(bookmark).toContain('@keydown.esc')
    expect(bookmark).toContain('useFocusTrap()')
    expect(bookmark).toContain(':for="categoryFieldId"')
    expect(bookmark).toContain(':for="tagFieldId"')
    expect(bookmark).toContain(':for="memoFieldId"')
  })

  it('keeps section labels valid', () => {
    const articleList = read('app/components/ArticleList.vue')
    const home = read('app/pages/tech/index.vue')

    expect(articleList).toContain(':aria-labelledby="ariaLabelledBy"')
    expect(articleList).not.toContain('aria-labelledby="article-list-heading"')
    // 2026-11 改装: トップの新着は ArticleList ではなく section が直接ラベルを持つ
    expect(home).toContain('aria-labelledby="article-list-heading"')
  })

  it('validates bookmark imports before changing local state', () => {
    const bookmarks = read('app/composables/useBookmarks.ts')

    expect(bookmarks).toContain('MAX_BOOKMARK_IMPORT_BYTES')
    expect(bookmarks).toContain('validateBookmarkImport')
    expect(bookmarks).toContain('reader.onerror')
  })

  it('keeps muted text readable on light surfaces', () => {
    const app = read('app/app.vue')

    expect(app).toContain('--color-text-muted: #766b71')
    expect(app).not.toContain('--color-text-muted: #82777d')
  })

  it('uses one mobile navigation pattern at each viewport width', () => {
    const fixedMenu = read('app/components/MobileFixedMenu.vue')
    const app = read('app/app.vue')

    expect(fixedMenu).toContain('@media (max-width: 425px)')
    expect(fixedMenu).not.toContain('@media (max-width: 768px)')
    expect(app).toMatch(/@media \(max-width: 425px\)[\s\S]*?--mobile-nav-clearance/)
  })

  it('keeps mobile form controls large enough to operate without auto zoom', () => {
    const bookmark = read('app/components/EnhancedBookmarkButton.vue')

    expect(bookmark).toMatch(/\.form-select, \.form-input, \.form-textarea[\s\S]*?font-size: 1rem/)
    expect(bookmark).toContain('min-height: 44px')
  })

  it('gives the side table-of-contents icon button an explicit accessible name', () => {
    const sideToc = read('app/components/SideToc.vue')

    expect(sideToc).toContain(":aria-label=\"tocVisible ? '目次を隠す' : '目次を表示'\"")
  })

  it('does not expose Supabase or unused analytics integrations to clients', () => {
    const config = read('nuxt.config.ts')
    const packageJson = read('package.json')

    expect(config).not.toContain('supabase')
    expect(config).not.toContain('googletagmanager.com')
    expect(config).not.toContain('google-analytics.com')
    expect(packageJson).not.toContain('"vue-gtag-next"')
    expect(packageJson).not.toContain('"@supabase/supabase-js"')
  })

  it('documents local storage processing', () => {
    const privacy = read('app/pages/privacy.vue')

    expect(privacy).toContain('ローカルストレージ')
    expect(privacy).not.toContain('Googleアナリティクスを使用しています')
  })

})
