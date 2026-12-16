import { normalizeRoPaperCondition, type RoPaperCondition } from './roPaper'

export interface ArticleDraft {
  title: string
  description: string
  createdAt: string
  updatedAt: string
  tags: string
  eyecatch: string
  paperCondition?: RoPaperCondition
  articleNumber: number
  body: string
}

const yamlString = (value: string): string => JSON.stringify(value.trim())

export const parseArticleTags = (value: string): string[] => {
  return [...new Set(
    value
      .split(/[,\n\u3001]/)
      .map(tag => tag.trim())
      .filter(Boolean)
  )]
}

export const createArticleMarkdown = (draft: ArticleDraft): string => {
  const tags = parseArticleTags(draft.tags)
  const lines = [
    '---',
    `title: ${yamlString(draft.title)}`,
    `description: ${yamlString(draft.description)}`,
    `created_at: ${draft.createdAt}`,
  ]

  if (draft.updatedAt) lines.push(`updated_at: ${draft.updatedAt}`)

  if (tags.length) {
    lines.push('blog_tags:')
    lines.push(...tags.map(tag => `  - ${yamlString(tag)}`))
  } else {
    lines.push('blog_tags: []')
  }

  if (draft.eyecatch.trim()) lines.push(`eyecatch: ${yamlString(draft.eyecatch)}`)

  lines.push(
    `paper_condition: ${normalizeRoPaperCondition(draft.paperCondition)}`,
    `article_number: ${Math.max(1, Math.trunc(Number(draft.articleNumber) || 1))}`,
    'isArchived: false',
    '---',
    '',
    draft.body.trim(),
    ''
  )

  return lines.join('\n')
}

export const createArticleFileName = (date: string): string => {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : 'new-article'
  return `${safeDate}.md`
}
