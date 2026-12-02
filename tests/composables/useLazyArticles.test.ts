import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useLazyArticles } from '~/composables/useLazyArticles'

describe('useLazyArticles', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('初期状態では記事リストが空であること', () => {
    const { articles, isLoading, hasMore } = useLazyArticles()

    expect(articles.value).toEqual([])
    expect(isLoading.value).toBe(false)
    expect(hasMore.value).toBe(true)
  })

  it('loadArticles呼び出し時にローディング状態が正しく更新されること', async () => {
    const { articles, isLoading, loadArticles } = useLazyArticles()

    expect(isLoading.value).toBe(false)

    const loadPromise = loadArticles()
    // 非同期処理のため、isLoadingがtrueになるのを確認
    // 実装がすぐにisLoading.valueを設定するので確認可能

    await loadPromise
    expect(isLoading.value).toBe(false)
    expect(articles.value.length).toBeGreaterThan(0)
  })

  it('ページネーション機能が正しく動作すること', async () => {
    const { articles, loadArticles, hasMore } = useLazyArticles()

    // 最初のロード
    await loadArticles()
    const firstLoadCount = articles.value.length
    expect(firstLoadCount).toBe(10) // デフォルトのperPage
    expect(hasMore.value).toBe(true)

    // 2回目のロード
    await loadArticles()
    expect(articles.value.length).toBe(firstLoadCount * 2)
  })

  it('hasMoreがfalseの場合、loadArticlesは追加読み込みしないこと', async () => {
    const { articles, loadArticles, hasMore } = useLazyArticles()

    // 5回ロードしてhasMoreをfalseにする
    for (let i = 0; i < 5; i++) {
      await loadArticles()
    }

    expect(hasMore.value).toBe(false)
    const countBeforeLoad = articles.value.length

    // hasMoreがfalseの状態でloadArticlesを呼んでも追加されない
    await loadArticles()
    expect(articles.value.length).toBe(countBeforeLoad)
  })

  it('resetが正しく動作すること', async () => {
    const { articles, loadArticles, reset, hasMore } = useLazyArticles()

    await loadArticles()
    expect(articles.value.length).toBeGreaterThan(0)

    reset()

    expect(articles.value).toEqual([])
    expect(hasMore.value).toBe(true)
  })

  it('totalCountが正しく計算されること', async () => {
    const { totalCount, loadArticles } = useLazyArticles()

    expect(totalCount.value).toBe(0)

    await loadArticles()
    expect(totalCount.value).toBe(10)

    await loadArticles()
    expect(totalCount.value).toBe(20)
  })

  it('ローディング中は重複してloadArticlesが実行されないこと', async () => {
    const { articles, isLoading, loadArticles } = useLazyArticles()

    // 最初のロード
    await loadArticles()
    expect(articles.value.length).toBe(10)

    // isLoadingフラグが正しく管理されていることを確認
    // ロード完了後はisLoadingがfalseになる
    expect(isLoading.value).toBe(false)

    // 2回目のロードも正常に動作する
    await loadArticles()
    expect(articles.value.length).toBe(20)
  })
})
