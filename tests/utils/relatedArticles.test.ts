import { describe, expect, it } from 'vitest'
import { pickRelatedArticles } from '../../app/utils/relatedArticles'

// 記事を読み終えた人に「次に読む」を3本すすめる。
// 同じ連載の中から、具体的なタグが重なる記事を優先し、同点なら並び順で近い記事を選ぶ。
const article = (slug: string, tags: string[] = []) => ({
  path: `/article/it-term/${slug}`,
  title: slug,
  blog_tags: tags,
})

const list = [
  article('wifi', ['IT用語', '初心者向け', 'ネットワーク']),
  article('router', ['IT用語', 'ネットワーク', '機器']),
  article('password', ['IT用語', '初心者向け', 'セキュリティ']),
  article('cookie', ['IT用語', '初心者向け', 'Webサービス']),
  article('two-factor', ['IT用語', 'セキュリティ', 'アカウント']),
  article('bluetooth', ['IT用語', '初心者向け', 'ネットワーク', '機器']),
]

describe('pickRelatedArticles', () => {
  it('never recommends the article being read and returns at most the limit', () => {
    const picked = pickRelatedArticles('/article/it-term/wifi', list, 3)

    expect(picked).toHaveLength(3)
    expect(picked.map((a) => a.path)).not.toContain('/article/it-term/wifi')
  })

  it('prefers articles that share specific tags, ignoring tags every article has', () => {
    const picked = pickRelatedArticles('/article/it-term/password', list, 1)

    // 「IT用語」「初心者向け」は全記事に付くので数えない。セキュリティが重なる記事が先
    expect(picked[0].path).toBe('/article/it-term/two-factor')
  })

  it('ranks by how many specific tags overlap', () => {
    const picked = pickRelatedArticles('/article/it-term/router', list, 2)

    // bluetooth はネットワークと機器の2つ、wifi はネットワークの1つが重なる
    expect(picked.map((a) => a.path)).toEqual(['/article/it-term/bluetooth', '/article/it-term/wifi'])
  })

  it('falls back to the neighbours that follow in list order, wrapping around', () => {
    const plain = ['a', 'b', 'c', 'd', 'e'].map((s) => article(s))

    expect(pickRelatedArticles('/article/it-term/d', plain, 3).map((a) => a.title)).toEqual(['e', 'a', 'b'])
  })

  it('treats a trailing slash as the same article', () => {
    const picked = pickRelatedArticles('/article/it-term/wifi/', list, 5)

    expect(picked).toHaveLength(5)
    expect(picked.map((a) => a.path)).not.toContain('/article/it-term/wifi')
  })

  it('copes with missing tags, a short list and an unknown current path', () => {
    const sparse = [{ path: '/article/it-term/x', title: 'x' }, { path: '/article/it-term/y', title: 'y' }]

    expect(pickRelatedArticles('/article/it-term/x', sparse, 3).map((a) => a.title)).toEqual(['y'])
    expect(pickRelatedArticles('/article/it-term/unknown', sparse, 3)).toHaveLength(2)
    expect(pickRelatedArticles('/article/it-term/x', [], 3)).toEqual([])
    expect(pickRelatedArticles('/article/it-term/x', undefined, 3)).toEqual([])
  })
})
