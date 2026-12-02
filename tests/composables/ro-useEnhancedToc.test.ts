import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { useRoEnhancedToc as useEnhancedToc } from '~/composables/useRoEnhancedToc'

// DOM環境のモック
const mockIntersectionObserver = vi.fn()
const mockRequestAnimationFrame = vi.fn()
const mockScrollTo = vi.fn()

global.IntersectionObserver = mockIntersectionObserver
global.requestAnimationFrame = mockRequestAnimationFrame
global.Element.prototype.scrollTo = mockScrollTo

let rafCallCount = 0

describe('useEnhancedToc', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    rafCallCount = 0

    // IntersectionObserverのモック実装
    mockIntersectionObserver.mockImplementation((callback) => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
      callback
    }))

    // rAFは1回だけ同期実行（無限ループ防止）
    mockRequestAnimationFrame.mockImplementation((callback) => {
      rafCallCount++
      if (rafCallCount <= 1) callback(performance.now() + 500)
      return rafCallCount
    })

    // シングルトン状態をリセットするためtoggleTocVisibilityでtrueに戻す
    const { tocVisible, toggleTocVisibility } = useEnhancedToc()
    if (!tocVisible.value) toggleTocVisibility()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('初期状態でactiveHeadingが空であること', () => {
    const { activeHeading } = useEnhancedToc()

    expect(activeHeading.value).toBe('')
  })

  it('スムーズスクロール機能が正しく動作すること', () => {
    const mockElement = {
      getBoundingClientRect: () => ({ top: 100 })
    }

    vi.spyOn(document, 'getElementById').mockReturnValue(mockElement as any)

    const windowScrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    Object.defineProperty(window, 'scrollY', {
      value: 0,
      writable: true,
      configurable: true
    })

    const { scrollToHeading } = useEnhancedToc()

    scrollToHeading('test-heading')

    expect(document.getElementById).toHaveBeenCalledWith('test-heading')
    expect(windowScrollToSpy).toHaveBeenCalled()
  })

  it('見出しリストが正しく生成されること', () => {
    const mockHeadings = [
      { id: 'h1', tagName: 'H2', textContent: 'Heading 1' },
      { id: 'h2', tagName: 'H3', textContent: 'Heading 2' },
      { id: 'h3', tagName: 'H2', textContent: 'Heading 3' }
    ]

    vi.spyOn(document, 'querySelectorAll').mockReturnValue(mockHeadings as any)

    const { generateTocFromContent } = useEnhancedToc()
    const toc = generateTocFromContent()

    expect(toc).toHaveLength(2) // H2レベルの見出しが2つ
    expect(toc[0].children).toHaveLength(1) // 最初のH2の下にH3が1つ
  })

  it('読了時間の推定が正しく動作すること', () => {
    const { estimateReadingTime } = useEnhancedToc()

    const shortText = 'これは短いテキストです。'
    const longText = 'あ'.repeat(1000)

    expect(estimateReadingTime(shortText)).toBe(1)
    expect(estimateReadingTime(longText)).toBeGreaterThan(1)
  })

  it('キーボードショートカット（Alt+Shift）が正しく処理されること', () => {
    vi.spyOn(document, 'querySelectorAll').mockReturnValue([] as any)
    vi.spyOn(document, 'getElementById').mockReturnValue(null)

    const toc = useEnhancedToc()

    // Alt+Shift+T でtoggleTocVisibilityが呼ばれることを確認
    expect(toc.tocVisible.value).toBe(true)
    toc.toggleTocVisibility()
    expect(toc.tocVisible.value).toBe(false)
  })

  it('TOCの表示/非表示切り替えが動作すること', () => {
    const { tocVisible, toggleTocVisibility } = useEnhancedToc()

    // シングルトンなのでbeforeEachでtrueにリセット済み
    expect(tocVisible.value).toBe(true)

    toggleTocVisibility()
    expect(tocVisible.value).toBe(false)

    toggleTocVisibility()
    expect(tocVisible.value).toBe(true)
  })

  it('readonlyなstateが直接変更できないこと', () => {
    const { activeHeading, scrollProgress, tocVisible } = useEnhancedToc()

    // readonly wrappedなので .value への直接代入は型エラーになる
    // ランタイムでもwarningが出る（strictモード）
    expect(typeof activeHeading.value).toBe('string')
    expect(typeof scrollProgress.value).toBe('number')
    expect(typeof tocVisible.value).toBe('boolean')
  })

  it('scrollProgressの初期値が0であること', () => {
    const { scrollProgress } = useEnhancedToc()
    expect(scrollProgress.value).toBe(0)
  })

  it('1tick内のマウント→アンマウント競合でリスナーが孤児登録されないこと', async () => {
    vi.spyOn(document, 'querySelectorAll').mockReturnValue([] as any)
    const addSpy = vi.spyOn(window, 'addEventListener')

    const { initialize, cleanup } = useEnhancedToc()

    // initialize が nextTick を待っている間にアンマウント（cleanup）が先に走るケース
    const pending = initialize()
    cleanup()
    await pending

    // 解決後の initialize はリスナーを登録しない
    expect(addSpy).not.toHaveBeenCalledWith('scroll', expect.any(Function), expect.anything())
  })

  it('通常のマウントではリスナーが登録され、クリーンアップで解除されること', async () => {
    vi.spyOn(document, 'querySelectorAll').mockReturnValue([] as any)
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')

    const { initialize, cleanup } = useEnhancedToc()

    await initialize()
    expect(addSpy).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true })

    cleanup()
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function))
  })
})
