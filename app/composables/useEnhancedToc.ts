import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'

interface TocItem {
  id: string
  text: string
  level: number
  children?: TocItem[]
}

interface TocLink {
  id: string
  text: string
  children?: TocLink[]
}

export const useEnhancedToc = () => {
  const activeHeading = ref('')
  const scrollProgress = ref(0)
  const tocVisible = ref(true)
  const sectionProgress = ref(new Map<string, number>())
  const processedTocLinks = ref<TocLink[]>([])
  
  let intersectionObserver: IntersectionObserver | null = null
  let resizeObserver: ResizeObserver | null = null
  let scrollHandler: (() => void) | null = null
  let headingRetryTimers: number[] = []
  let headingsObserved = false

  // アクティブな見出しを更新
  const updateActiveHeading = (headingId: string) => {
    activeHeading.value = headingId
  }

  const getHeadingElements = (): HTMLElement[] => {
    if (typeof document === 'undefined') return []
    return Array.from(
      document.querySelectorAll<HTMLElement>('#content_doc h2[id], #content_doc h3[id], #content_doc h4[id], main article h2[id], main article h3[id], main article h4[id]')
    )
  }

  const updateActiveHeadingFromScroll = () => {
    if (typeof window === 'undefined') return

    const headings = getHeadingElements()
    if (headings.length === 0) return

    const activationLine = 112
    let currentHeading = headings[0]
    if (!currentHeading) return

    for (const heading of headings) {
      if (heading.getBoundingClientRect().top <= activationLine) {
        currentHeading = heading
      } else {
        break
      }
    }

    updateActiveHeading(currentHeading.id)
  }

  // スムーズスクロール機能
  const scrollToHeading = async (headingId: string) => {
    const element = document.getElementById(headingId)
    if (!element) return

    const headerOffset = 80 // ヘッダーの高さを考慮
    const elementPosition = element.offsetTop
    const offsetPosition = elementPosition - headerOffset

    // スムーズスクロール実装
    const startPosition = window.pageYOffset
    const distance = offsetPosition - startPosition
    const duration = 500
    let start: number | null = null

    const step = (timestamp: number) => {
      if (!start) start = timestamp
      const progress = Math.min((timestamp - start) / duration, 1)
      
      // イージング関数（ease-out）
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      
      window.scrollTo(0, startPosition + distance * easeOutQuart)
      
      if (progress < 1) {
        requestAnimationFrame(step)
      }
    }

    requestAnimationFrame(step)
    
    // URLハッシュを更新
    window.history.replaceState(null, '', `#${headingId}`)
  }

  // Intersection Observerの設定
  const clearHeadingRetryTimers = () => {
    headingRetryTimers.forEach((timer) => window.clearTimeout(timer))
    headingRetryTimers = []
  }

  const setupIntersectionObserver = () => {
    if (typeof window === 'undefined') return false

    const headings = getHeadingElements()
    if (headings.length === 0) return false

    if (intersectionObserver) {
      intersectionObserver.disconnect()
      intersectionObserver = null
    }

    intersectionObserver = new IntersectionObserver(
      () => {
        updateActiveHeadingFromScroll()
      },
      {
        rootMargin: '-112px 0px -72% 0px',
        threshold: [0, 0.1, 0.5, 1]
      }
    )

    headings.forEach((heading) => {
      if (heading.id) {
        intersectionObserver?.observe(heading)
      }
    })

    headingsObserved = true
    return true
  }

  const refreshHeadingTracking = async () => {
    if (typeof window === 'undefined') return

    await nextTick()
    clearHeadingRetryTimers()
    headingsObserved = false

    const trySetup = () => {
      if (headingsObserved) return

      const didObserve = setupIntersectionObserver()
      if (didObserve) {
        updateActiveHeadingFromScroll()
      }
    }

    trySetup()

    if (headingsObserved) return

    ;[80, 240, 600].forEach((delay) => {
      const timer = window.setTimeout(trySetup, delay)
      headingRetryTimers.push(timer)
    })
  }

  // 関連記事セクションの高さを取得
  const getRelatedSectionHeight = (): number => {
    const relatedSection = document.querySelector('.related-section')
    if (relatedSection) {
      return relatedSection.getBoundingClientRect().height
    }
    return 0
  }

  // 記事本文エリアの終了位置を取得
  const getMainContentEndPosition = (): number => {
    // 記事本文のコンテナを探す
    const contentDoc = document.querySelector('#content_doc')
    const articleElement = document.querySelector('article')
    const mainContent = contentDoc || articleElement
    
    if (mainContent) {
      const rect = mainContent.getBoundingClientRect()
      return window.pageYOffset + rect.bottom
    }
    
    // フォールバック: 関連記事セクションの開始位置
    const relatedSection = document.querySelector('.related-section')
    if (relatedSection) {
      const rect = relatedSection.getBoundingClientRect()
      return window.pageYOffset + rect.top
    }
    
    return document.documentElement.scrollHeight
  }

  // スクロール進捗の更新
  const updateScrollProgress = (progress: number) => {
    scrollProgress.value = Math.max(0, Math.min(100, Math.round(progress)))
  }

  // スクロールハンドラー
  const handleScroll = () => {
    const scrollTop = window.pageYOffset
    const windowHeight = window.innerHeight
    
    // 記事本文の終了位置を基準とした進捗計算
    const mainContentEndPosition = getMainContentEndPosition()
    const relatedSectionHeight = getRelatedSectionHeight()
    
    // 本文エリアのみを基準とした進捗計算
    const contentHeight = mainContentEndPosition - relatedSectionHeight
    const scrollableContentHeight = Math.max(0, contentHeight - windowHeight)
    
    let progress = 0
    if (scrollableContentHeight > 0) {
      // 本文エリア内でのスクロール進捗
      const contentScrollProgress = Math.min(scrollTop, scrollableContentHeight)
      progress = (contentScrollProgress / scrollableContentHeight) * 100
    } else {
      // スクロール可能な高さがない場合は、スクロール位置に応じて判定
      progress = scrollTop > 0 ? 100 : 0
    }
    updateScrollProgress(progress)
    updateActiveHeadingFromScroll()
  }

  // コンテンツから目次を生成
  const generateTocFromContent = (): TocItem[] => {
    if (typeof window === 'undefined') return []

    const headings = getHeadingElements()
    const toc: TocItem[] = []
    const stack: TocItem[] = []

    headings.forEach((heading) => {
      if (!heading.id || !heading.textContent) return

      const level = parseInt(heading.tagName.substring(1))
      const item: TocItem = {
        id: heading.id,
        text: heading.textContent.trim(),
        level,
        children: []
      }

      // スタックから現在のレベル以上の要素を削除
      while (stack.length > 0 && (stack[stack.length - 1]?.level ?? 0) >= level) {
        stack.pop()
      }

      const parent = stack[stack.length - 1]
      if (!parent) {
        toc.push(item)
      } else {
        if (!parent.children) parent.children = []
        parent.children.push(item)
      }

      stack.push(item)
    })

    return toc
  }

  // 読了時間の推定
  const estimateReadingTime = (text: string): number => {
    const wordsPerMinute = 300 // 日本語の場合は文字数ベース
    const characters = text.length
    const minutes = Math.ceil(characters / wordsPerMinute)
    return Math.max(1, minutes)
  }

  // キーボードショートカットの処理
  const handleKeyboardShortcut = (event: KeyboardEvent): boolean => {
    if (event.ctrlKey || event.metaKey) {
      switch (event.key) {
        case 'j': // 次の見出しへ
          event.preventDefault()
          navigateToNextHeading()
          return true
        case 'k': // 前の見出しへ
          event.preventDefault()
          navigateToPrevHeading()
          return true
        case 't': // 目次の表示/非表示
          event.preventDefault()
          toggleTocVisibility()
          return true
      }
    }
    return false
  }

  // 次の見出しへナビゲート
  const navigateToNextHeading = () => {
    const headings = getHeadingElements()
    const currentIndex = headings.findIndex(h => h.id === activeHeading.value)
    const nextIndex = currentIndex + 1
    
    if (nextIndex < headings.length) {
      const nextHeading = headings[nextIndex] as HTMLElement
      if (nextHeading.id) {
        scrollToHeading(nextHeading.id)
      }
    }
  }

  // 前の見出しへナビゲート
  const navigateToPrevHeading = () => {
    const headings = getHeadingElements()
    const currentIndex = headings.findIndex(h => h.id === activeHeading.value)
    const prevIndex = currentIndex - 1
    
    if (prevIndex >= 0) {
      const prevHeading = headings[prevIndex] as HTMLElement
      if (prevHeading.id) {
        scrollToHeading(prevHeading.id)
      }
    }
  }

  // 目次の表示/非表示切り替え
  const toggleTocVisibility = () => {
    tocVisible.value = !tocVisible.value
  }

  // セクション進捗の更新
  const updateSectionProgress = (sectionId: string, progress: number) => {
    sectionProgress.value.set(sectionId, Math.max(0, Math.min(100, progress)))
  }

  // 関連記事セクションの高さ変更を監視
  const setupResizeObserver = () => {
    const relatedSection = document.querySelector('.related-section')
    if (relatedSection && 'ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => {
        // 関連記事の高さが変わったら進捗を再計算
        handleScroll()
      })
      resizeObserver.observe(relatedSection)
      
      // 関連記事内の画像読み込み完了も監視
      const images = relatedSection.querySelectorAll('img')
      images.forEach((img) => {
        if (img.complete) {
          // 既に読み込み完了している場合
          handleScroll()
        } else {
          // 読み込み完了を待つ
          img.addEventListener('load', handleScroll, { once: true })
          img.addEventListener('error', handleScroll, { once: true })
        }
      })
    }
  }

  // 初期化
  const initialize = async () => {
    await nextTick()
    await refreshHeadingTracking()
    setupResizeObserver()
    
    // スクロールイベントリスナーの設定
    scrollHandler = handleScroll
    window.addEventListener('scroll', scrollHandler, { passive: true })
    
    // キーボードイベントリスナーの設定
    document.addEventListener('keydown', handleKeyboardShortcut)
    
    // 初期スクロール位置の設定
    handleScroll()
  }

  // クリーンアップ
  const cleanup = () => {
    if (intersectionObserver) {
      intersectionObserver.disconnect()
      intersectionObserver = null
    }
    headingsObserved = false
    clearHeadingRetryTimers()
    
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
    
    if (scrollHandler) {
      window.removeEventListener('scroll', scrollHandler)
      scrollHandler = null
    }
    
    document.removeEventListener('keydown', handleKeyboardShortcut)
  }

  // ライフサイクルフックは削除（呼び出し側で管理）

  return {
    // State
    activeHeading: computed(() => activeHeading.value),
    scrollProgress: computed(() => scrollProgress.value),
    tocVisible: computed(() => tocVisible.value),
    sectionProgress: computed(() => sectionProgress.value),
    processedTocLinks,
    
    // Methods
    updateActiveHeading,
    updateActiveHeadingFromScroll,
    scrollToHeading,
    setupIntersectionObserver,
    refreshHeadingTracking,
    updateScrollProgress,
    generateTocFromContent,
    estimateReadingTime,
    handleKeyboardShortcut,
    toggleTocVisibility,
    updateSectionProgress,
    navigateToNextHeading,
    navigateToPrevHeading,
    initialize,
    cleanup
  }
}
