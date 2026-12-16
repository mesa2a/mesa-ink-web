import { defineContentConfig, defineCollection, z } from '@nuxt/content'
import { DEFAULT_RO_PAPER_CONDITION, RO_PAPER_CONDITIONS } from './app/utils/roPaper'

const dateLike = z.union([z.string(), z.date()])

export default defineContentConfig({
  collections: {
    // IT記事（IT用語など）。content/article/ 配下のMarkdownを対象に。
    article: defineCollection({
      type: 'page',
      source: {
        include: 'article/**/*.md',
        exclude: ['**/.*']
      },
      schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        created_at: z.string(),
        updated_at: z.string().optional(),
        blog_tags: z.array(z.string()).default([]),
        eyecatch: z.string().optional(),
        chara: z.string().optional(),
        isArchived: z.boolean().default(false),
        difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
        ogp_image: z.string().optional(),
        article_number: z.number().optional(),
        estimatedReadTime: z.number().optional(),
      })
    }),
    // ROブログ記事。content/ro/blog/ 配下のMarkdownを対象に。
    roBlog: defineCollection({
      type: 'page',
      source: 'ro/blog/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string().optional().default(''),
        created_at: dateLike,
        updated_at: z.union([dateLike, z.literal('')]).optional().default(''),
        blog_tags: z.array(z.string()).optional().default([]),
        eyecatch: z.string().optional().default(''),
        chara: z.string().optional().default(''),
        ogp_image: z.string().optional().default(''),
        article_number: z.number(),
        paper_condition: z.enum(RO_PAPER_CONDITIONS).default(DEFAULT_RO_PAPER_CONDITION),
        isArchived: z.boolean().optional().default(false),
      }),
    }),
  }
})
