// utils/relatedArticles.ts
// 記事を読み終えた人にすすめる「次に読む」を選ぶ。
// 同じ連載の一覧から、具体的なタグが重なる記事を優先し、同点なら一覧の並びで近い（後ろに続く）記事を選ぶ。

export type RelatedCandidate = {
  path: string
  title: string
  blog_tags?: string[]
  created_at?: string
}

// ほぼ全記事に付いていて、関連の手がかりにならないタグ
const GENERIC_TAGS = new Set(['IT用語', '初心者向け', '雑学', '名前の由来'])

const normalize = (path: string) => path.replace(/\/+$/, '')

const specificTags = (article?: RelatedCandidate) =>
  (article?.blog_tags ?? []).filter((tag) => !GENERIC_TAGS.has(tag))

export function pickRelatedArticles<T extends RelatedCandidate>(
  currentPath: string,
  articles: T[] | null | undefined,
  limit = 3
): T[] {
  const list = articles ?? []
  if (list.length === 0) return []

  const current = normalize(currentPath)
  const currentIndex = list.findIndex((article) => normalize(article.path) === current)
  const currentTags = new Set(specificTags(list[currentIndex]))

  return list
    .map((article, index) => ({
      article,
      // 今の記事の次から数えた距離（末尾まで行ったら先頭に戻る）
      distance: currentIndex < 0 ? index : (index - currentIndex + list.length) % list.length,
      shared: specificTags(article).filter((tag) => currentTags.has(tag)).length,
    }))
    .filter((entry) => normalize(entry.article.path) !== current)
    .sort((a, b) => b.shared - a.shared || a.distance - b.distance)
    .slice(0, limit)
    .map((entry) => entry.article)
}
