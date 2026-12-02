// types/article.ts
// 共通の記事型定義

/**
 * 記事の難易度レベル
 */
export type ArticleDifficulty = 'beginner' | 'intermediate' | 'advanced'

/**
 * 基本の記事インターフェース
 * すべての記事関連の型はこれを継承またはPickして使用する
 */
export interface BaseArticle {
  path: string
  title: string
  blog_tags: string[]
  difficulty: ArticleDifficulty | string
  category: string
  article_number: number
  created_at: string
}

/**
 * 拡張記事インターフェース
 * 追加のメタデータを含む
 */
export interface Article extends BaseArticle {
  estimatedReadTime?: number
  eyecatch?: string
  keyword?: string
  goals?: string[]
}

/**
 * 連続記事（前後の記事）
 */
export interface SequentialArticles {
  previous: Article | null
  next: Article | null
}

/**
 * 読書履歴アイテム
 */
export interface ReadingHistoryItem {
  articlePath: string
  readAt: Date
  timeSpent: number
  completed: boolean
}
