import { readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const source = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('responsive UX regression guards', () => {
  it('shows the compact header fallback only on short landscape touch screens', () => {
    expect(source('app/components/GameHeader.vue')).toContain(
      '@media (pointer: coarse) and (max-width: 1024px) and (max-height: 500px) and (orientation: landscape)'
    )
  })

  it('keeps equipment slots at two columns on phones and three on tablets', () => {
    const equipStyles = source('app/assets/css/equip-builder.scss')
    const enchantStyles = source('app/assets/css/enchant-tool.scss')

    expect(equipStyles).toMatch(/@media \(max-width: 640px\)[\s\S]*?grid-template-columns: repeat\(2,/)
    expect(equipStyles).toMatch(/@media \(min-width: 641px\) and \(max-width: 1024px\)[\s\S]*?grid-template-columns: repeat\(3,/)
    expect(enchantStyles).toMatch(/@media \(max-width: 640px\)[\s\S]*?grid-template-columns: repeat\(2,/)
  })

  it('keeps modal layers above the fixed header', () => {
    const appStyles = source('app/app.vue')
    const header = Number(appStyles.match(/--z-header:\s*(\d+)/)?.[1])
    const backdrop = Number(appStyles.match(/--z-modal-backdrop:\s*(\d+)/)?.[1])
    const modal = Number(appStyles.match(/--z-modal:\s*(\d+)/)?.[1])

    expect(backdrop).toBeGreaterThan(header)
    expect(modal).toBeGreaterThan(backdrop)
  })

  it('exposes dialog, toggle, and TOC state to assistive technology', () => {
    expect(source('app/components/MonsterMapFloating.vue')).toContain('role="dialog"')
    expect(source('app/pages/ro/tool/monster-map/index.vue')).toContain(':aria-pressed="viewMode === \'card\'"')
    expect(source('app/components/ro/RoSideToc.vue')).toContain(':aria-expanded="tocVisible"')
  })

  it('mounts only the TOC for the current responsive mode', () => {
    const articlePage = source('app/pages/ro/blog/[slug].vue')
    expect(articlePage).toContain('v-if="isDesktopToc"')
    expect(source('app/components/ro/RoSideToc.vue')).toContain('const tocVisible = ref(props.defaultExpanded)')
  })

  it('uses a visible focus ring without overriding button typography', () => {
    const appStyles = source('app/app.vue')
    expect(appStyles).toContain('--focus-ring: #8b4258')
    expect(appStyles).toContain('outline: 3px solid var(--focus-ring) !important')
    expect(appStyles).not.toContain('font-size: max(0.8125rem, 1em) !important')
  })

  it('keeps the monster detail inside the viewport and protects mobile scrolling', () => {
    const floating = source('app/components/MonsterMapFloating.vue')
    const monsterStyles = source('app/assets/css/monster-map.scss')

    expect(floating).toContain('const DEFAULT_W = 480')
    expect(floating).toContain('const DEFAULT_H = 600')
    expect(floating).toContain('window.innerWidth - size.w - INITIAL_RIGHT_GAP')
    expect(floating).toContain('window.innerWidth - size.w - VIEWPORT_GAP')
    expect(floating).toContain('focus({ preventScroll: true })')
    expect(floating).toContain("document.body.style.overflow = 'hidden'")
    expect(monsterStyles).toContain('padding-bottom: var(--safe-area-bottom)')
  })

  it('announces monster result counts', () => {
    const monsterPage = source('app/pages/ro/tool/monster-map/index.vue')
    expect(monsterPage).toContain('class="mm-result-count" role="status" aria-live="polite"')
  })

  it('preserves the result-list position when monster details update the URL', () => {
    const monsterPage = source('app/pages/ro/tool/monster-map/index.vue')
    expect(monsterPage).toContain('async function replaceQueryPreservingScroll()')
    expect(monsterPage).toContain('requestAnimationFrame(() => window.scrollTo(left, top))')
    expect(monsterPage).toContain('void replaceQueryPreservingScroll()')
  })

  it('groups monster search settings without making every control a separate row', () => {
    const monsterPage = source('app/pages/ro/tool/monster-map/index.vue')
    const monsterTable = source('app/components/MonsterMapTable.vue')
    const monsterStyles = source('app/assets/css/monster-map.scss')

    expect(monsterPage).toContain('<section class="mm-search-controls" aria-label="検索条件">')
    expect(monsterPage).toContain('<div class="mm-settings-row">')
    expect(monsterStyles).toMatch(/\.mm-settings-row\s*\{[\s\S]*?display: flex/)
    expect(monsterStyles).toMatch(/@media \(max-width: 768px\)[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/)
    expect(monsterTable).toContain('<details class="mm-column-settings">')
    expect(monsterTable).toContain('{{ visibleColumns.length }}/{{ ALL_COLUMNS.length }}')
    expect(monsterTable).toContain('role="group" aria-label="テーブルの表示列"')
  })

  it('keeps the home hero lead on meaningful desktop lines and fluid on phones', () => {
    const home = source('app/pages/ro/index.vue')

    expect(home).toContain('<span>ラグナロクオンライン（RO）の</span><span>攻略メモ・考察・自作ツール置き場です。</span>')
    expect(home).toContain('よく使う（使ってほしい）ツール')
    expect(home).toMatch(/\.desk-index-lead span\s*\{[\s\S]*?display: block;[\s\S]*?white-space: nowrap;/)
    expect(home).toMatch(/@media \(max-width: 520px\)[\s\S]*?\.desk-index-lead span\s*\{[\s\S]*?display: inline;[\s\S]*?white-space: normal;/)
  })

  it('provides skip links and main landmarks in both layouts', () => {
    const defaultLayout = source('app/layouts/default.vue')
    const gameLayout = source('app/layouts/game.vue')

    expect(defaultLayout).toContain('href="#main-content"')
    expect(defaultLayout).toContain('<main id="main-content"')
    expect(gameLayout).toContain('href="#main-content"')
    expect(gameLayout).toContain('<main id="main-content"')
  })

  it('supports keyboard navigation for enchant suggestions', () => {
    const filter = source('app/components/EnchantEffectFilter.vue')

    expect(filter).toContain('role="combobox"')
    expect(filter).toContain('role="listbox"')
    expect(filter).toContain('@keydown.down.prevent="moveActiveSuggestion(1)"')
    expect(filter).toContain(':aria-activedescendant="activeSuggestionId"')
  })

  it('announces map search state and exposes area selection', () => {
    const mapPage = source('app/pages/ro/tool/map-search/index.vue')
    const areaNav = source('app/components/MapAreaNav.vue')

    expect(mapPage).toContain(':aria-pressed="sortKey === opt.key"')
    expect(mapPage).toContain('aria-live="polite"')
    expect(areaNav).toContain(':aria-expanded="openCategories.has(cat.name)"')
    expect(areaNav).toContain(':aria-pressed="selectedGroupId === group.id"')
  })

  it('protects confirm dialog scrolling and map text readability on touch devices', () => {
    const confirmDialog = source('app/composables/useConfirmDialog.ts')
    const mapStyles = source('app/assets/css/map-search.scss')

    expect(confirmDialog).toContain("document.body.style.overflow = 'hidden'")
    expect(confirmDialog).toContain('restoreBodyScroll()')
    expect(mapStyles).toMatch(/@media \(max-width: 768px\), \(any-pointer: coarse\)[\s\S]*?font-size: 0\.8125rem/)
  })

  it('places the equipment editor after the selected slot row on phones and tablets', () => {
    const panel = source('app/components/EquipBuilderPanel.vue')
    const styles = source('app/assets/css/equip-builder.scss')

    expect(panel).toContain(':style="slotResponsiveOrder(slotIndex)"')
    expect(panel).toContain(':style="panelResponsiveOrder"')
    expect(styles).toMatch(/@media \(max-width: 640px\)[\s\S]*?\.eb-panel[\s\S]*?order: var\(--eb-mobile-order\)/)
    expect(styles).toMatch(/@media \(min-width: 641px\) and \(max-width: 1024px\)[\s\S]*?\.eb-panel[\s\S]*?order: var\(--eb-tablet-order\)/)
  })

  it('uses paged card and enchant choices instead of nested mobile scrolling', () => {
    const panel = source('app/components/EquipBuilderPanel.vue')
    const styles = source('app/assets/css/equip-builder.scss')

    expect(panel).toContain('cardCandidateLimit += CARD_PAGE_SIZE')
    expect(panel).toContain('showMoreEnchantEffects')
    expect(panel).toContain('role="group" aria-label="カードスロット"')
    expect(panel).toContain('activeCardIndex')
    expect(styles).not.toMatch(/\.eb-card-options\s*\{[^}]*max-height/s)
    expect(styles).not.toMatch(/\.eb-enchant-options\s*\{[^}]*max-height/s)
  })

  it('keeps the enchant utility sections permanently visible', () => {
    const panel = source('app/components/EquipBuilderPanel.vue')

    expect(panel).toContain('<section class="eb-utility-panel eb-build-utility"')
    expect(panel).toContain('<section class="eb-cross-search eb-utility-panel"')
    expect(panel).not.toContain('<details class="eb-utility-panel eb-build-utility"')
    expect(panel).not.toContain('<details class="eb-cross-search eb-utility-panel"')
  })

  it('loads the lightweight enchant index first and defers supporting detail data', () => {
    const page = source('app/pages/ro/tool/enchant/index.vue')
    const panel = source('app/components/EquipBuilderPanel.vue')

    expect(page).toContain("'/data/special-enchant-client.json'")
    expect(page).toContain('deep: false')
    expect(panel.match(/immediate: false/g)?.length).toBeGreaterThanOrEqual(4)
    expect(panel).toContain("'/data/enchant-equip-details.json'")
  })

  it('keeps desktop header destinations distinct while preserving the mobile menu', () => {
    const header = source('app/components/GameHeader.vue')
    const mobileMenu = source('app/components/ro/RoMobileFixedMenu.vue')

    expect(header).toContain('> ツール</nuxt-link>')
    expect(header).toContain('> 記事一覧</nuxt-link>')
    expect(header).not.toContain('> ホーム</nuxt-link>')
    expect(header).not.toContain('> 新着</nuxt-link>')
    expect(header).not.toContain('latestArticlePath')
    expect(mobileMenu).toContain('slice-latest')
    expect(mobileMenu).toContain('slice-home')
    expect(mobileMenu).toContain('slice-articles')
  })

  it('keeps breadcrumb icons readable beside long article titles', () => {
    const breadcrumb = source('app/components/GameBreadcrumb.vue')

    expect(breadcrumb.match(/:size="16"/g)?.length).toBe(2)
    expect(breadcrumb).toContain('.breadcrumb-current > svg')
    expect(breadcrumb).toContain('flex: 0 0 1rem')
  })

  it('keeps the article view transition while snapshotting only the selected card', () => {
    const homePage = source('app/pages/ro/index.vue')
    const articlePage = source('app/pages/ro/blog/[slug].vue')
    const articleList = source('app/components/ro/RoArticleList.vue')

    expect(homePage).toContain('viewTransition: true')
    expect(articlePage).toContain('viewTransition: true')
    expect(articleList).toContain("setProperty('view-transition-name', 'article-hero')")
    expect(articlePage).toContain('onBeforeRouteLeave(async () => {')
    expect(articlePage).toContain('sharedHeroStyle.value = {}')
    expect(articlePage).toContain('await nextTick()')
    expect(articleList).toContain('data-article-transition-target')
    expect(articleList).toContain("index === 0 ? 'visibility' : 'interaction'")
    expect(articleList).not.toContain('article-image-${article.path')
    expect(articlePage).not.toContain('vtHeroRef')
    expect(articlePage).toContain('useLazyAsyncData')
    expect(articlePage).toContain("useNuxtData('ro-index-articles')")
    expect(articlePage).toContain('immediate: import.meta.server')
  })

  it('labels updated article dates with stamp styling while showing published dates in the notebook header', () => {
    const articlePage = source('app/pages/ro/blog/[slug].vue')
    const articleStyles = source('app/assets/css/ro-article.scss')

    expect(articlePage).toContain('<div\n                        v-if="hasUpdatedDate"\n                        class="polaroid-dates"')
    expect(articlePage).not.toContain('<span class="polaroid-date-label">投稿</span>')
    expect(articlePage).toContain('<span class="polaroid-date-label">更新</span>')
    expect(articlePage).toContain('class="polaroid-date-value"')
    expect(articleStyles).toMatch(/\.polaroid-dates\s*\{[\s\S]*?display: flex;[\s\S]*?flex-wrap: wrap;/)
    expect(articleStyles).toContain("font-family: 'DEVGothic', ui-monospace, monospace")
    expect(articleStyles).toContain('grid-template-columns: minmax(0, 1fr) auto')
    expect(articleStyles).toContain('--stamp-ink: rgba(166, 72, 102, 0.82)')
    expect(articleStyles).toContain('--stamp-ink: rgba(71, 119, 98, 0.78)')
    expect(articleStyles).toContain('--stamp-wash: transparent')
    expect(articleStyles).toContain('color-mix(in srgb, var(--stamp-ink) 18%, transparent)')
    expect(articleStyles).toContain('content: "✿"')
    expect(articleStyles).toMatch(/\.polaroid-date::before\s*\{[\s\S]*?border: 1px dashed var\(--stamp-ink\)/)
    expect(articleStyles).toMatch(/\.polaroid-date::after\s*\{[\s\S]*?mix-blend-mode: screen;/)
    expect(articleStyles).toContain('radial-gradient(ellipse at 69% 61%')
    expect(articleStyles).toContain('mix-blend-mode: multiply')
    expect(articleStyles).toContain('white-space: nowrap')
  })

  it('does not mutate paragraph layout after the article renders', () => {
    const articlePage = source('app/pages/ro/blog/[slug].vue')

    expect(articlePage).toContain('scheduleIdleTask')
    expect(articlePage).not.toContain('setupParagraphGridRhythm')
    expect(articlePage).not.toContain('applyParagraphGridRhythm')
    expect(articlePage).not.toContain('contentDocRef')
  })

  it('uses interaction prefetch globally to avoid visible-link request bursts', () => {
    const config = source('nuxt.config.ts')

    expect(config).toContain('prefetchOn:')
    expect(config).toContain('interaction: true')
    expect(config).toContain('visibility: false')
  })

  it('keeps article scrolling free of layout work on every scroll event', () => {
    const toc = source('app/composables/useRoEnhancedToc.ts')
    const sideToc = source('app/components/ro/RoSideToc.vue')
    const sideTocStyles = source('app/assets/css/sidetoc.scss')
    const articleStyles = source('app/assets/css/ro-article.scss')
    const header = source('app/components/GameHeader.vue')

    expect(toc).toContain('if (scrollFrame) return')
    expect(toc).toContain('if (nextProgress !== scrollProgress.value)')
    expect(toc).toContain("document.querySelectorAll<HTMLElement>(\n  '#content_doc h1")
    expect(sideToc).toContain('transform: `scaleX(${scrollProgress / 100})`')
    expect(sideToc).toContain("behavior: 'auto'")
    expect(sideTocStyles).not.toContain('transition: width')
    expect(sideTocStyles).not.toContain('scroll-behavior: smooth')
    expect(articleStyles).not.toContain('content-visibility: auto')
    expect(header).not.toContain('backdrop-filter')
  })

  it('avoids custom scroll loops and unbounded high-frequency updates', () => {
    const globalStyles = source('app/assets/css/tailwind.css')
    const toc = source('app/composables/useRoEnhancedToc.ts')
    const bossScroll = source('app/composables/useBossScroll.ts')
    const scrollTop = source('app/components/ScrollTopButton.vue')
    const tooltip = source('app/composables/useDetailTooltip.ts')
    const monsterPage = source('app/pages/ro/tool/monster-map/index.vue')
    const monsterFloating = source('app/components/MonsterMapFloating.vue')

    expect(globalStyles).not.toContain('scroll-behavior: smooth')
    expect(toc).toContain("window.scrollTo({ top: offsetPosition, behavior })")
    expect(toc).not.toContain('easeOutQuart')
    expect(bossScroll).not.toContain('function step')
    expect(scrollTop).toContain('cancelAnimationFrame(scrollFrame)')
    expect(tooltip).toContain('if (moveFrame) return')
    expect(monsterPage).toContain('syncFilterQuery = debounce')
    expect(monsterPage).toContain('syncFilterQuery.cancel()')
    expect(monsterFloating).toContain('if (interactionFrame) return')
    expect(monsterFloating).toContain('cancelAnimationFrame(interactionFrame)')
  })

  it('refines the hand-drawn character dialog without hydration shifts', () => {
    const dialog = source('app/components/content/CharacterDialog.vue')
    const articleStyles = source('app/assets/css/ro-article.scss')

    expect(dialog).toContain('v-if="isRoCharacter"')
    expect(dialog).toContain('/chara-icon/sticker-bust-display/')
    expect(dialog).toContain('--balloon-hatch: rgba(244, 167, 169, 0.16)')
    expect(dialog).toContain('--balloon-hatch: rgba(126, 202, 192, 0.18)')
    expect(dialog).toContain('repeating-linear-gradient(\n      135deg')
    expect(dialog).toContain('border-radius: 1.38em 1.64em')
    expect(dialog).toContain('top: clamp(1.7rem, 50%, 2.6rem)')
    expect(dialog).toContain('min-width: min(8.5rem, 100%)')
    expect(dialog).toContain('--balloon-tail-width: 1.125rem')
    expect(dialog).toContain('--balloon-icon-size: 84px')
    expect(dialog).toContain('--balloon-icon-size: 72px')
    expect(dialog).toContain('--balloon-icon-size: 60px')
    expect(dialog).toContain('left: calc(var(--balloon-tail-width) * -1)')
    expect(dialog).toContain('right: calc(var(--balloon-tail-width) * -1)')
    expect(dialog).toContain('.ro-balloon-text::after')
    expect(dialog).toContain('.ro-balloon-right .ro-balloon-text::after')
    expect(dialog).toContain('--balloon-shadow-x: 0.075rem')
    expect(dialog).toContain('--balloon-shadow-x: 0.055rem')
    expect(dialog).toContain('var(--balloon-shadow-x) var(--balloon-shadow-y) var(--balloon-shadow-blur) var(--balloon-shadow)')
    expect(dialog).toContain('filter: drop-shadow(0.05rem 0.08rem 0.07rem var(--balloon-shadow))')
    expect(dialog).toContain('text-wrap: pretty')
    expect(dialog).toContain('line-break: strict')
    expect(dialog).toContain('@media (prefers-contrast: more)')
    expect(dialog).toContain('.ro-balloon-text > .ro-balloon-tail')
    expect(dialog).toContain('@media (max-width: 640px)')
    expect(dialog).toContain('@media (max-width: 360px)')
    expect(articleStyles).not.toContain('.balloon .balloon-icon')
    expect(articleStyles).not.toMatch(/\.balloon img\s*\{/)
  })

  it('uses display-sized character artwork for lightweight article scrolling', () => {
    const assetDir = resolve(process.cwd(), 'public/chara-icon/sticker-bust-display')
    const assets = readdirSync(assetDir).filter(name => name.endsWith('.png'))

    expect(assets).toHaveLength(10)
    for (const asset of assets) {
      const path = resolve(assetDir, asset)
      const png = readFileSync(path)

      expect(statSync(path).size).toBeLessThan(100_000)
      expect(png.readUInt32BE(16)).toBe(224)
      expect(png.readUInt32BE(20)).toBe(224)
    }
  })

  it('aligns the article page to shared reading and supporting lanes', () => {
    const articleStyles = source('app/assets/css/ro-article.scss')
    const author = source('app/components/ro/RoAuthorCard.vue')
    const pagination = source('app/components/ro/RoArticlePagination.vue')
    const related = source('app/components/RelatedArticles.vue')

    expect(articleStyles).toContain('--article-reading-width: 50rem')
    expect(articleStyles).toContain('--article-support-width: 56.25rem')
    expect(articleStyles).toContain('grid-template-columns: minmax(0, 1fr) var(--article-sidebar-width)')
    expect(articleStyles).toMatch(/\.game-wrapper \.sidebar \.sticky-container\s*\{[\s\S]*?position: sticky/)
    expect(articleStyles).toContain('.game-wrapper .main-content > .breadcrumb-nav')
    expect(articleStyles).toContain('width: calc(100% - 0.5rem)')
    expect(author).toContain('var(--article-support-width, 56.25rem)')
    expect(pagination).toContain('var(--article-support-width, 56.25rem)')
    expect(related).toContain('var(--article-support-width, 56.25rem)')
    expect(related).toMatch(/\.card-title\s*\{[\s\S]*?padding: 0;[\s\S]*?border: 0;/)
  })

  it('keeps article index notes polished and readable across viewport sizes', () => {
    const articleStyles = source('app/assets/css/ro-article.scss')

    expect(articleStyles).toContain('--index-paper: #f4c5d0')
    expect(articleStyles).toContain('--index-paper: #f5e392')
    expect(articleStyles).toContain('--index-paper: #cfe4d5')
    expect(articleStyles).not.toContain('--note-fold')
    expect(articleStyles).not.toContain('linear-gradient(225deg, #fffdf8')
    expect(articleStyles).toContain('min-height: 1.7rem')
    expect(articleStyles).toContain('right: clamp(-4.85rem, -6.1vw, -3.75rem)')
    expect(articleStyles).toContain('0.2rem 0.28rem 0.46rem rgba(92, 76, 83, 0.055)')
    expect(articleStyles).toContain('0.18rem 0.26rem 0.42rem rgba(92, 76, 83, 0.05)')

    const sideTocStyles = source('app/assets/css/sidetoc.scss')
    expect(sideTocStyles).toContain('0.18rem 0.26rem 0.42rem rgba(92, 76, 83, 0.05)')
    expect(articleStyles).not.toContain('backdrop-filter: blur(0.45px)')
    expect(articleStyles).toContain('transform: none !important')
  })
})
