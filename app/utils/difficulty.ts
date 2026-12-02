// utils/difficulty.ts
// 難易度表示の共通ユーティリティ

import type { ArticleDifficulty } from '~/types/article'

/**
 * 難易度を星（★）で表示
 */
export function getDifficultyStars(difficulty: ArticleDifficulty | string | undefined): string {
  switch (difficulty) {
    case 'beginner':
      return '★☆☆'
    case 'intermediate':
      return '★★☆'
    case 'advanced':
      return '★★★'
    default:
      return '★☆☆'
  }
}

/**
 * 難易度をレベル表記で表示（コンパクト版）
 */
export function getDifficultyLevel(difficulty: ArticleDifficulty | string | undefined): string {
  switch (difficulty) {
    case 'beginner':
      return '🌱 Lv.1'
    case 'intermediate':
      return '🌿 Lv.2'
    case 'advanced':
      return '🌳 Lv.3'
    default:
      return '🌱 Lv.1'
  }
}

/**
 * 難易度の日本語ラベルを取得
 */
export function getDifficultyLabel(difficulty: ArticleDifficulty | string | undefined): string {
  switch (difficulty) {
    case 'beginner':
      return '初級'
    case 'intermediate':
      return '中級'
    case 'advanced':
      return '上級'
    default:
      return '初級'
  }
}

/**
 * 難易度に応じたCSSクラスを取得
 */
export function getDifficultyClass(difficulty: ArticleDifficulty | string | undefined): string {
  switch (difficulty) {
    case 'beginner':
      return 'text-green-600'
    case 'intermediate':
      return 'text-yellow-600'
    case 'advanced':
      return 'text-red-600'
    default:
      return 'text-green-600'
  }
}

/**
 * 難易度に応じた背景クラスを取得
 */
export function getDifficultyBgClass(difficulty: ArticleDifficulty | string | undefined): string {
  switch (difficulty) {
    case 'beginner':
      return 'bg-green-100 text-green-800'
    case 'intermediate':
      return 'bg-yellow-100 text-yellow-800'
    case 'advanced':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-green-100 text-green-800'
  }
}

/**
 * 難易度の順序を取得（ソート用）
 */
export function getDifficultyOrder(difficulty: ArticleDifficulty | string | undefined): number {
  switch (difficulty) {
    case 'beginner':
      return 1
    case 'intermediate':
      return 2
    case 'advanced':
      return 3
    default:
      return 0
  }
}
