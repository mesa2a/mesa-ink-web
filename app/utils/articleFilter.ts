/**
 * 記事一覧のフィルタリングに関する純粋ロジック。
 * Vue へ依存しないため単体テストしやすい（旧 ArticleList.vue から抽出）。
 */

export interface FilterableArticle {
  path: string
  title: string
  blog_tags?: string[]
  eyecatch?: string
  created_at?: string | Date
  isArchived?: boolean
}

export interface ArticleFilterCriteria {
  keyword: string
  tags: string[]
}

/** 記事配列に出現する全タグを重複なく抽出する */
export function extractAllTags(articles: FilterableArticle[]): string[] {
  const tags = new Set<string>()
  for (const article of articles) {
    for (const tag of article.blog_tags || []) {
      tags.add(tag)
    }
  }
  return Array.from(tags)
}

/**
 * キーワード（タイトル部分一致・大文字小文字無視）とタグ（AND 条件）で記事を絞り込む。
 */
export function filterArticles(
  articles: FilterableArticle[],
  { keyword, tags }: ArticleFilterCriteria
): FilterableArticle[] {
  const normalizedKeyword = keyword.trim().toLowerCase()
  return articles.filter(article => {
    const matchesTags =
      tags.length === 0 ||
      (!!article.blog_tags && tags.every(tag => article.blog_tags!.includes(tag)))
    const matchesKeyword =
      normalizedKeyword === '' ||
      (!!article.title && article.title.toLowerCase().includes(normalizedKeyword))
    return matchesTags && matchesKeyword
  })
}

/**
 * フィルター条件に応じた「該当なし」メッセージを返す。
 * キーワード優先、次にタグ、どちらも無ければフォールバック。
 */
export function emptyResultMessage(
  criteria: ArticleFilterCriteria,
  fallback: string
): string {
  if (criteria.keyword) {
    return `「${criteria.keyword}」に関する記事が見つかりませんでした`
  }
  if (criteria.tags.length > 0) {
    return '選択したタグに該当する記事がありません'
  }
  return fallback
}
