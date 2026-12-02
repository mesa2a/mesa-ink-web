import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { useEnhancedToc } from '~/composables/useEnhancedToc'

// DOM環境のモック
const mockIntersectionObserver = vi.fn()
const mockRequestAnimationFrame = vi.fn()
const mockScrollTo = vi.fn()

global.IntersectionObserver = mockIntersectionObserver
global.requestAnimationFrame = mockRequestAnimationFrame
global.Element.prototype.scrollTo = mockScrollTo

describe('useEnhancedToc', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    // IntersectionObserverのモック実装
    mockIntersectionObserver.mockImplementation((callback) => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
      callback
    }))
    
    mockRequestAnimationFrame.mockImplementation((callback) => {
      callback()
      return 1
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('初期状態でactiveHeadingが空であること', () => {
    const { activeHeading } = useEnhancedToc()
    
    expect(activeHeading.value).toBe('')
  })

  it('TOCリンクが正しく処理されること', () => {
    const tocLinks = [
      { id: 'heading1', text: 'Heading 1' },
      { 
        id: 'heading2', 
        text: 'Heading 2',
        children: [
          { id: 'subheading1', text: 'Subheading 1' }
        ]
      }
    ]
    
    const { processedTocLinks } = useEnhancedToc()
    
    expect(processedTocLinks.value).toEqual([])
    
    // TOCリンクを設定
    processedTocLinks.value = tocLinks
    
    expect(processedTocLinks.value).toHaveLength(2)
    expect(processedTocLinks.value[1].children).toHaveLength(1)
  })

  it('スムーズスクロール機能が正しく動作すること', async () => {
    const mockElement = {
      offsetTop: 100
    }

    vi.spyOn(document, 'getElementById').mockReturnValue(mockElement as any)

    // window.scrollToとwindow.pageYOffsetをモック
    const windowScrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    Object.defineProperty(window, 'pageYOffset', {
      value: 0,
      writable: true
    })

    const { scrollToHeading } = useEnhancedToc()

    await scrollToHeading('test-heading')

    expect(document.getElementById).toHaveBeenCalledWith('test-heading')
    // requestAnimationFrameが呼ばれるため、scrollToも呼ばれる
    expect(windowScrollToSpy).toHaveBeenCalled()
  })

  it('現在位置の検出機能が動作すること', () => {
    // 見出し要素をモック
    const mockHeadings = [
      { id: 'heading1', tagName: 'H2' },
      { id: 'heading2', tagName: 'H3' }
    ]
    vi.spyOn(document, 'querySelectorAll').mockReturnValue(mockHeadings as any)

    const { setupIntersectionObserver } = useEnhancedToc()

    setupIntersectionObserver()

    expect(mockIntersectionObserver).toHaveBeenCalled()
  })

  it('アクティブな見出しが正しく更新されること', () => {
    const { activeHeading, updateActiveHeading } = useEnhancedToc()
    
    updateActiveHeading('new-heading')
    
    expect(activeHeading.value).toBe('new-heading')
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

  it('スクロール進捗が正しく計算されること', () => {
    const { scrollProgress, updateScrollProgress } = useEnhancedToc()
    
    // 初期状態
    expect(scrollProgress.value).toBe(0)
    
    // スクロール進捗を更新
    updateScrollProgress(50)
    expect(scrollProgress.value).toBe(50)
    
    // 100%を超えない
    updateScrollProgress(150)
    expect(scrollProgress.value).toBe(100)
    
    // 0%を下回らない
    updateScrollProgress(-10)
    expect(scrollProgress.value).toBe(0)
  })

  it('読了時間の推定が正しく動作すること', () => {
    const { estimateReadingTime } = useEnhancedToc()
    
    const shortText = 'これは短いテキストです。'
    const longText = 'あ'.repeat(1000)
    
    expect(estimateReadingTime(shortText)).toBe(1)
    expect(estimateReadingTime(longText)).toBeGreaterThan(1)
  })

  it('キーボードショートカットが正しく処理されること', () => {
    const { handleKeyboardShortcut } = useEnhancedToc()
    
    const mockEvent = {
      preventDefault: vi.fn(),
      key: 'j',
      ctrlKey: true
    }
    
    const result = handleKeyboardShortcut(mockEvent as any)
    
    expect(result).toBe(true)
    expect(mockEvent.preventDefault).toHaveBeenCalled()
  })

  it('TOCの表示/非表示切り替えが動作すること', () => {
    const { tocVisible, toggleTocVisibility } = useEnhancedToc()
    
    // 初期状態は表示
    expect(tocVisible.value).toBe(true)
    
    // 非表示に切り替え
    toggleTocVisibility()
    expect(tocVisible.value).toBe(false)
    
    // 表示に戻す
    toggleTocVisibility()
    expect(tocVisible.value).toBe(true)
  })

  it('セクション進捗が正しく追跡されること', () => {
    const { sectionProgress, updateSectionProgress } = useEnhancedToc()
    
    updateSectionProgress('section1', 50)
    updateSectionProgress('section2', 75)
    
    expect(sectionProgress.value.get('section1')).toBe(50)
    expect(sectionProgress.value.get('section2')).toBe(75)
  })
})