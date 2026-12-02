import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT_DIR = resolve(process.cwd())

function readProjectFile(relativePath: string): string {
  return readFileSync(join(ROOT_DIR, relativePath), 'utf8')
}

describe('refactoring hygiene', () => {
  it('removes lodash dependency and uses ~/utils/debounce in search page', () => {
    const pkg = JSON.parse(readProjectFile('package.json'))
    expect(pkg.dependencies?.lodash).toBeUndefined()

    const searchPage = readProjectFile('app/pages/search/index.vue')
    expect(searchPage).not.toContain('lodash')
    expect(searchPage).toContain("from '~/utils/debounce'")
  })

  it('removes verified dead components, composables, and unused transition template', () => {
    const deadFiles = [
      'app/components/ArticleDateInfo.vue',
      'app/components/FavoriteButton.vue',
      'app/components/PaginationList.vue',
      'app/components/PostList.vue',
      'app/composables/use-gsap.js',
      'app/composables/useEnchantItemDetails.ts',
      'app/utils/transitionTemplate.js',
    ]
    for (const relPath of deadFiles) {
      expect(existsSync(join(ROOT_DIR, relPath))).toBe(false)
    }
  })

  it('migrates courseTitle and starterDialogues utilities from .js to .ts', () => {
    expect(existsSync(join(ROOT_DIR, 'app/utils/courseTitle.ts'))).toBe(true)
    expect(existsSync(join(ROOT_DIR, 'app/utils/courseTitle.js'))).toBe(false)
    expect(existsSync(join(ROOT_DIR, 'app/utils/starterDialogues.ts'))).toBe(true)
    expect(existsSync(join(ROOT_DIR, 'app/utils/starterDialogues.js'))).toBe(false)
  })

  it('deduplicates date formatting by delegating useFormatDate to ~/utils/dateFormat', () => {
    const composable = readProjectFile('app/composables/useFormatDate.ts')
    expect(composable).toContain('~/utils/dateFormat')
    expect(composable).not.toContain("split('T')")
  })

  it('keeps Nuxt 4 strict noUncheckedIndexedAccess enabled (no override in nuxt.config.ts)', () => {
    const nuxtConfig = readProjectFile('nuxt.config.ts')
    expect(nuxtConfig).not.toContain('noUncheckedIndexedAccess: false')
  })

  it('splits EquipBuilderPanel and article-writer into focused subcomponents and styles', () => {
    const expectedFiles = [
      'app/components/ro/EquipBuilderSetEffects.vue',
      'app/components/ro/EquipBuilderSummary.vue',
      'app/components/ro/EquipBuilderOverlays.vue',
      'app/components/ro/ArticleWriterPreview.vue',
      'app/assets/css/article-writer.scss',
    ]
    for (const relPath of expectedFiles) {
      expect(existsSync(join(ROOT_DIR, relPath))).toBe(true)
    }

    const equipPanelLines = readProjectFile('app/components/EquipBuilderPanel.vue').split('\n').length
    const writerPageLines = readProjectFile('app/pages/ro/tool/article-writer/index.vue').split('\n').length
    expect(equipPanelLines).toBeLessThan(1500)
    expect(writerPageLines).toBeLessThan(400)
  })
})
