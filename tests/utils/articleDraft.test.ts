import { describe, expect, it } from 'vitest'
import { createArticleFileName, createArticleMarkdown, parseArticleTags } from '~/utils/articleDraft'

describe('articleDraft', () => {
  it('タグを区切り文字で分割し、重複を除く', () => {
    expect(parseArticleTags('RO, 装備、RO\n攻略')).toEqual(['RO', '装備', '攻略'])
  })

  it('Nuxt Content用のfrontmatterと本文を生成する', () => {
    const markdown = createArticleMarkdown({
      title: '「新装備」を試した',
      description: '使用感のメモ',
      createdAt: '2026-08-12',
      updatedAt: '',
      tags: '装備, 検証',
      eyecatch: '/eyecatch/test.jpg',
      articleNumber: 12.8,
      body: '## 結果\n\nよかったです。',
    })

    expect(markdown).toContain('title: "「新装備」を試した"')
    expect(markdown).toContain('  - "装備"')
    expect(markdown).toContain('article_number: 12')
    expect(markdown).not.toContain('updated_at:')
    expect(markdown).toContain('## 結果\n\nよかったです。')
  })

  it('日付以外は安全なファイル名へ置き換える', () => {
    expect(createArticleFileName('2026-08-12')).toBe('2026-08-12.md')
    expect(createArticleFileName('../../bad')).toBe('new-article.md')
  })

  it('タグがない場合も空配列として出力する', () => {
    const markdown = createArticleMarkdown({
      title: '下書き', description: '', createdAt: '2026-08-12', updatedAt: '',
      tags: '', eyecatch: '', articleNumber: 1, body: '本文',
    })
    expect(markdown).toContain('blog_tags: []')
  })
})
