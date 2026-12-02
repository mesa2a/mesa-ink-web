import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

// モーショングラフィックのギャラリー（/motion/ と /motion/<category>/）。
// データは motiongraf リポジトリから npm run import:motion で data/motion/ に取り込む。
describe('motion gallery wiring', () => {
  it('ships the imported catalog data with one file per category', () => {
    expect(existsSync('data/motion/index.json')).toBe(true)
    const index = JSON.parse(read('data/motion/index.json'))

    expect(index.sections.length).toBeGreaterThanOrEqual(8)
    expect(index.total).toBeGreaterThanOrEqual(250)
    expect(index.common).toContain('.stage {')
    for (const section of index.sections) {
      expect(section.slug).toMatch(/^[a-z]+$/)
      expect(section.count).toBeGreaterThan(0)
      expect(section.featured.stage).toContain('class="stage')
      expect(existsSync(`data/motion/sections/${section.slug}.json`)).toBe(true)
      const full = JSON.parse(read(`data/motion/sections/${section.slug}.json`))
      expect(full.cards).toHaveLength(section.count)
    }
  })

  it('has an import script that points at the motiongraf repository', () => {
    const pkg = JSON.parse(read('package.json'))

    expect(pkg.scripts['import:motion']).toContain('scripts/motion/import.mjs')
    expect(existsSync('scripts/motion/import.mjs')).toBe(true)
  })

  it('renders the gallery index from the index data with a live demo per category', () => {
    const page = read('app/pages/motion/index.vue')

    expect(page).toContain("from '~/data/motion/index.json'")
    expect(page).toContain('useMotionGallery(')
    expect(page).toContain('<MotionStage')
    expect(page).toMatch(/`\/motion\/\$\{\s*section\.slug\s*\}\/`/)
    expect(page).toContain('<Breadcrumb')
  })

  it('renders each category page from its own data file with 404 for unknown slugs', () => {
    const page = read('app/pages/motion/[category].vue')

    expect(page).toContain("import.meta.glob('~/data/motion/sections/*.json'")
    expect(page).toContain('useMotionGallery(')
    expect(page).toContain('<MotionCard')
    expect(page).toContain('statusCode: 404')
    expect(page).toContain('<Breadcrumb')
  })

  it('injects the demo CSS and the catalog fonts from the shared composable', () => {
    const composable = read('app/composables/useMotionGallery.ts')

    expect(composable).toContain('useHead(')
    expect(composable).toContain('fonts.googleapis.com/css2?family=Arvo')
    expect(composable).toContain('Dela+Gothic+One')
    expect(composable).toContain('Bebas+Neue')
    expect(composable).toContain('innerHTML')
  })

  it('opens the motion lane on the series list', () => {
    // 2026-11 改装: 連載の並びは utils/courseTitle.js の seriesPathMap が唯一の置き場
    const list = read('app/utils/courseTitle.ts')

    expect(list).toContain("motion: '/motion/'")
    expect(list).not.toContain("path: '/article/motion/'")
  })

  it('lists the gallery pages in the sitemap', () => {
    const sitemap = read('server/routes/sitemap.xml.ts')

    expect(sitemap).toContain("data/motion/index.json")
    expect(sitemap).toContain("url: '/motion/'")
    expect(sitemap).toMatch(/url: `\/motion\/\$\{\s*section\.slug\s*\}\/`/)
  })
})
