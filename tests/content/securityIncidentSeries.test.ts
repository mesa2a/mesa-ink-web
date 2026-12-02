import { describe, expect, it } from 'vitest'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

// セキュリティ連載（security-incident）を開通させ、最初の 1 本を置く。
describe('security incident series', () => {
  it('routes the category page', () => {
    const page = read('app/pages/[type]/[category]/index.vue')
    const block = page.match(/const validCategories[\s\S]*?\n\}/)?.[0] ?? ''

    expect(block).toContain("'security-incident'")
    // 英字の連載名は utils/courseTitle.ts の seriesThemeMap に移した（2026-11 改装）
    expect(read('app/utils/courseTitle.ts')).toContain("en: 'SECURITY CASES'")
  })

  it('opens the lane on the series list and names it in breadcrumbs', () => {
    const list = read('app/utils/courseTitle.ts')
    const crumb = read('app/components/Breadcrumb.vue')

    expect(list).toContain("'security-incident': '/article/security-incident/'")
    expect(crumb).toMatch(/'security-incident':\s*'[^']+'/)
  })

  it('ships at least one article with the required frontmatter and the house structure', () => {
    const dir = 'content/article/security-incident'
    expect(existsSync(dir)).toBe(true)
    const files = readdirSync(dir).filter((f) => f.endsWith('.md'))
    expect(files.length).toBeGreaterThanOrEqual(1)

    for (const file of files) {
      const md = read(`${dir}/${file}`)
      const fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''

      for (const key of ['title:', 'blog_tags:', 'created_at:', 'difficulty:', 'eyecatch:', 'description:', 'isArchived: false']) {
        expect(fm, `${file} に ${key} がない`).toContain(key)
      }
      expect(fm).toMatch(/difficulty: (beginner|intermediate|advanced)/)
      expect(fm).toContain('  - セキュリティ')

      const body = md.slice(md.indexOf('---', 3) + 3)
      // 導入と締めの会話、まとめ
      expect(body.trim().startsWith('::character-dialog')).toBe(true)
      expect(body.trim().endsWith('::')).toBe(true)
      expect((body.match(/::character-dialog\{character="mesa"/g) ?? []).length).toBeGreaterThanOrEqual(4)
      expect((body.match(/::character-dialog\{character="yui2"/g) ?? []).length).toBeGreaterThanOrEqual(4)
      expect(body).toContain('## まとめ')
      // 2026-11 改訂: 大見出しは本文4〜5個＋まとめ。数より深さを優先する
      expect((body.match(/^## /gm) ?? []).length).toBeGreaterThanOrEqual(5)
      expect((body.match(/^## /gm) ?? []).length).toBeLessThanOrEqual(7)
      expect(body.replace(/\s/g, '').length).toBeGreaterThanOrEqual(3000)
    }
  })

  it('documents the depth-first structure in the writing guide', () => {
    const guide = read('docs/ARTICLE_WRITING_GUIDE.md')

    expect(guide).toContain('本文セクション（h2）**: 4〜5つ')
    expect(guide).not.toContain('6〜8つ程度')
    expect(guide).toContain('知らなかった事実')
    expect(guide).toContain('句点')
    // 推敲の8項目（語彙・一文の長さ・具体化・前提明示・達成感・文法・ネガティブ表現・比喩のギャップ）
    expect(guide).toContain('## 🔍 推敲の8項目')
    for (const item of ['語彙', '一文の長さ', '具体化', '前提明示', '達成感を奪わない', '文法エラーゼロ', 'ネガティブ表現', '比喩のギャップ']) {
      expect(guide).toContain(item)
    }
  })

  it('explains the Stripe order-tampering case in the first article', () => {
    const md = read('content/article/security-incident/order-tampering-stripe.md')

    expect(md).toContain('Stripe')
    expect(md).toContain('Webhook')
    expect(md).toContain('改ざん')
    expect(md).toContain('説明')
  })
})
