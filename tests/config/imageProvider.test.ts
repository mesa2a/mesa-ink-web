import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const config = readFileSync('nuxt.config.ts', 'utf8')

// 本番をCloudinaryプロバイダにすると、ローカルpublic/配下の画像が
// 古いCloudinaryミラー（blog/public/ v1752762146）のURLに書き換えられ、
// ミラーに存在しない記事アイキャッチ等が全て404になる。
// public/の画像はCloudflare Pagesが静的配信できるため、本番はnoneで素のパスを使う。
describe('image provider', () => {
  it('serves local images statically in production instead of the stale cloudinary mirror', () => {
    expect(config).toContain("provider: isDev ? 'ipx' : 'none'")
    expect(config).not.toContain("provider: isDev ? 'ipx' : 'cloudinary'")
  })
})
