import { describe, expect, it, vi } from 'vitest'
import type { ZodObject, ZodRawShape } from 'zod'
import content from '../../content.config'

// Nuxt Content がDB向けに変換する前のスキーマで、Markdownの入力を検証する。
vi.mock('@nuxt/content', async () => ({
  z: (await import('zod')).z,
  defineCollection: (collection: unknown) => collection,
  defineContentConfig: (config: unknown) => config,
}))

const { article, roBlog } = content.collections as unknown as Record<'article' | 'roBlog', {
  schema: ZodObject<ZodRawShape>
}>
const entry = { title: '冒険の記録', created_at: '2026-08-12', article_number: 1 }

describe('RO記事のルーズリーフ指定', () => {
  it('RO記事だけに適用し、既存記事は使い込みとして読み込む', () => {
    expect(article.schema.shape).not.toHaveProperty('paper_condition')
    expect(roBlog.schema.parse(entry).paper_condition).toBe('worn')
  })

  it.each(['fresh', 'worn', 'tears'])('paper_condition: %s を読み込む', paper_condition => {
    expect(roBlog.schema.parse({ ...entry, paper_condition }).paper_condition).toBe(paper_condition)
  })

  it('定義されていない紙の状態を受け付けない', () => {
    expect(roBlog.schema.safeParse({ ...entry, paper_condition: 'unknown' }).success).toBe(false)
  })
})
