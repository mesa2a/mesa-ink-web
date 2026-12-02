import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

// sitemap.xml が 96MB に膨張し Cloudflare Pages の 25MiB 制限でデプロイが落ちた件の回帰テスト。
// 原因: content.config.ts に存在しない 'game' コレクションへの queryCollection が
// path 未定義の巨大な行セットを返し、<loc>https://mesa.ink/undefined</loc> が69万件生成された。
describe('sitemap routes', () => {
  it('queries only collections that exist in content.config.ts', () => {
    const config = read('content.config.ts')
    const sitemap = read('server/routes/sitemap.xml.ts')
    const imagesSitemap = read('server/routes/sitemap-images.xml.ts')

    expect(config).not.toContain('game:')
    expect(sitemap).not.toContain("queryCollection(event, 'game')")
    expect(imagesSitemap).not.toContain("queryCollection(event, 'game')")
    expect(sitemap).toContain("queryCollection(event, 'article')")
    expect(imagesSitemap).toContain("queryCollection(event, 'article')")
    expect(sitemap).toContain("from '@nuxt/content/server'")
    expect(imagesSitemap).toContain("from '@nuxt/content/server'")
  })

  it('skips documents without a path so undefined URLs can never be emitted', () => {
    const sitemap = read('server/routes/sitemap.xml.ts')
    const imagesSitemap = read('server/routes/sitemap-images.xml.ts')

    expect(sitemap).toMatch(/if \(!doc\.path\) continue/)
    expect(imagesSitemap).toMatch(/if \(!doc\.path\) continue/)
  })
})
