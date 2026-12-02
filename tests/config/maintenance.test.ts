import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('dev server watcher', () => {
  it('ignores non-app directories so file writes do not restart the server', () => {
    const config = read('nuxt.config.ts')

    expect(config).toMatch(/ignore:\s*\[[\s\S]*?'scripts\/\*\*'/)
  })
})

describe('category routing hygiene', () => {
  it('only routes categories that actually have content', () => {
    const page = read('app/pages/[type]/[category]/index.vue')
    const block = page.match(/const validCategories[\s\S]*?\n\}/)?.[0] ?? ''

    expect(block).toContain("'it-term'")
    expect(block).toContain("'name-origin'")
    expect(block).not.toContain("'html'")
    expect(block).not.toContain("'case-file'")
    // 記事ゼロのカテゴリは404にする（空一覧ページを公開しない）
    for (const ghost of ['css_basic', 'javascriptlap1', 'vue3', 'php', 'git', 'typescript']) {
      expect(block).not.toContain(`'${ghost}'`)
    }
  })

  it('opens the two published series on the topic list', () => {
    // 2026-11 改装: 連載の並びは utils/courseTitle.js の seriesPathMap が唯一の置き場
    const topics = read('app/utils/courseTitle.ts')

    expect(topics).toContain("'it-term': '/article/it-term/'")
    expect(topics).toContain("'name-origin': '/article/name-origin/'")
    expect(topics).not.toContain('/article/html/')
  })
})

describe('reading button unification', () => {
  it('has a single reading button component backed by the shared composable', () => {
    expect(existsSync('app/components/SmartReadingButtonFixed.vue')).toBe(false)

    const button = read('app/components/SmartReadingButton.vue')
    expect(button).toContain('useCategoryProgress')
    expect(button).not.toContain('localStorage')

    const categoryIndex = read('app/pages/[type]/[category]/index.vue')
    expect(categoryIndex).not.toContain('SmartReadingButtonFixed')
  })
})
