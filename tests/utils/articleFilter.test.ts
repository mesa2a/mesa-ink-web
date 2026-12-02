import { describe, it, expect } from 'vitest'
import {
  extractAllTags,
  filterArticles,
  emptyResultMessage,
  type FilterableArticle,
} from '../../app/utils/articleFilter'

const articles: FilterableArticle[] = [
  { path: '/a', title: 'JavaScriptの基礎', blog_tags: ['JavaScript', 'プログラミング'] },
  { path: '/b', title: 'CSSレイアウト入門', blog_tags: ['CSS', 'デザイン'] },
  { path: '/c', title: 'Vue.js入門ガイド', blog_tags: ['Vue', 'JavaScript'] },
  { path: '/d', title: 'タグなし記事' },
]

describe('extractAllTags', () => {
  it('全タグを重複なく集める', () => {
    expect(extractAllTags(articles).sort()).toEqual(
      ['CSS', 'JavaScript', 'Vue', 'デザイン', 'プログラミング'].sort()
    )
  })

  it('空配列でも落ちない', () => {
    expect(extractAllTags([])).toEqual([])
  })
})

describe('filterArticles', () => {
  it('条件なしでは全件返す', () => {
    expect(filterArticles(articles, { keyword: '', tags: [] })).toHaveLength(4)
  })

  it('キーワードはタイトル部分一致・大文字小文字無視', () => {
    const result = filterArticles(articles, { keyword: 'javascript', tags: [] })
    expect(result.map(a => a.path)).toEqual(['/a'])
  })

  it('タグは AND 条件', () => {
    const result = filterArticles(articles, { keyword: '', tags: ['JavaScript', 'Vue'] })
    expect(result.map(a => a.path)).toEqual(['/c'])
  })

  it('キーワードとタグの両方を満たす記事のみ', () => {
    const result = filterArticles(articles, { keyword: 'Vue', tags: ['JavaScript'] })
    expect(result.map(a => a.path)).toEqual(['/c'])
  })
})

describe('emptyResultMessage', () => {
  it('キーワードを優先', () => {
    expect(emptyResultMessage({ keyword: 'abc', tags: ['x'] }, 'fallback')).toBe(
      '「abc」に関する記事が見つかりませんでした'
    )
  })

  it('タグのみの場合', () => {
    expect(emptyResultMessage({ keyword: '', tags: ['x'] }, 'fallback')).toBe(
      '選択したタグに該当する記事がありません'
    )
  })

  it('条件が無ければフォールバック', () => {
    expect(emptyResultMessage({ keyword: '', tags: [] }, 'fallback')).toBe('fallback')
  })
})
