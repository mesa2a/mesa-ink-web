import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'content/article/it-term'
const files = readdirSync(dir).filter((name) => name.endsWith('.md'))

// IT用語カテゴリを100本体制に拡充した際の品質契約。
// draft/からの昇格時にfrontmatterの欠落や共通アイキャッチの混入を防ぐ。
describe('it-term article library', () => {
  it('has at least 100 published articles', () => {
    expect(files.length).toBeGreaterThanOrEqual(100)
  })

  it('every article has the required frontmatter', () => {
    for (const name of files) {
      const source = readFileSync(join(dir, name), 'utf8')

      expect(source, name).toMatch(/^title: /m)
      expect(source, name).toMatch(/^description: ./m)
      expect(source, name).toMatch(/^created_at: ./m)
      expect(source, name).toMatch(/^eyecatch: ./m)
      expect(source, name).toMatch(/^difficulty: /m)
    }
  })

  it('varies auto-generated eyecatches by hue so the list does not repeat one image', () => {
    const autoEyecatches = files
      .map((name) => readFileSync(join(dir, name), 'utf8').match(/^eyecatch: (.+)$/m)?.[1] ?? '')
      .filter((url) => url.includes('res.cloudinary.com'))

    const distinct = new Set(autoEyecatches)
    expect(autoEyecatches.length).toBeGreaterThan(0)
    expect(distinct.size).toBeGreaterThanOrEqual(5)
  })

  it('does not use kagi brackets as a casual emphasis device', () => {
    for (const name of files) {
      const source = readFileSync(join(dir, name), 'utf8')
      // 強調は太字で行う。「」との二重強調は冗長
      expect(source, name).not.toMatch(/\*\*「[^」]+」\*\*/)
      // 見出し全体を「」で括らない（見出し自体が強調されている）
      expect(source, name).not.toMatch(/^#{2,4} 「[^」]+」\s*$/m)
    }
  })

  it('keeps Mesania away from archaic negative forms', () => {
    for (const name of files) {
      const source = readFileSync(join(dir, name), 'utf8')
      // メサニアの否定は「〜ない」。「〜ぬ」は使わない（じゃ・わし等は維持）
      // 「予期せぬ」「見知らぬ」「知らぬ間に」など地の文の慣用句は対象外
      expect(source, name).not.toMatch(/((?<!予期)せぬ|わからぬ|できぬ|ならぬ|いかぬ|[えけてれ]ぬ[。、のし])/)
    }
  })
})
