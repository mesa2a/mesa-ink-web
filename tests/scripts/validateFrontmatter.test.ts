import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

// npm run check:content の後半（scripts/validate-frontmatter.js）を docs/FRONTMATTER_SPEC.md に合わせる。
// 仕様で必須なのは title / blog_tags / created_at / difficulty / eyecatch だけ。
// article_number と estimatedReadTime は任意（あれば型だけ確かめる）、hasQuiz はクイズ廃止で不要。
const run = () => spawnSync(process.execPath, ['scripts/validate-frontmatter.js'], { encoding: 'utf8' })

describe('validate-frontmatter', () => {
  it('follows FRONTMATTER_SPEC: article_number is not required', () => {
    const src = readFileSync('scripts/validate-frontmatter.js', 'utf8')
    const required = src.match(/const REQUIRED_FIELDS = \{[\s\S]*?\n\};/)?.[0] ?? ''
    const important = src.match(/const IMPORTANT_FIELDS = \{[\s\S]*?\n\};/)?.[0] ?? ''

    for (const field of ['title', 'blog_tags', 'created_at', 'difficulty', 'eyecatch']) {
      expect(required).toContain(`${field}:`)
    }
    expect(required).not.toContain('article_number')
    expect(important).not.toContain('estimatedReadTime')
    expect(important).not.toContain('hasQuiz')
    expect(src).toMatch(/const OPTIONAL_FIELDS = \{[\s\S]*article_number[\s\S]*\n\};/)
  })

  it('passes on the published articles with no errors', () => {
    const result = run()

    expect(result.stdout).toMatch(/Total errors:\s+0\b/)
    expect(result.stdout).not.toContain('"hasQuiz"')
    expect(result.stdout).not.toContain('"estimatedReadTime"')
    expect(result.status).toBe(0)
  })
})
