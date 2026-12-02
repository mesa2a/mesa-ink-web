export const useSimpleReadingTracker = () => {
  const { markAsRead } = useProgress()
  
  const startTracking = (path: string, category: string) => {
    if (!import.meta.client) return
    
    const startTime = Date.now()
    let hasScrolled = false
    let scrollPercentage = 0
    
    const calculateScrollPercentage = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop
      const scrollHeight = document.documentElement.scrollHeight
      const clientHeight = document.documentElement.clientHeight
      return (scrollTop + clientHeight) / scrollHeight
    }
    
    const handleScroll = () => {
      hasScrolled = true
      scrollPercentage = Math.max(scrollPercentage, calculateScrollPercentage())
      
      // 90%以上スクロールしたら自動的に既読にする
      if (scrollPercentage >= 0.9) {
        markAsRead(path, category)
        cleanup()
      }
    }
    
    const checkReadingCompletion = () => {
      const timeSpent = Date.now() - startTime
      const minReadTime = 30000 // 30秒
      
      // 30秒以上滞在 + 70%以上スクロール
      if (timeSpent >= minReadTime && scrollPercentage >= 0.7 && hasScrolled) {
        markAsRead(path, category)
        cleanup()
      }
    }
    
    const cleanup = () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('beforeunload', checkReadingCompletion)
    }
    
    // イベントリスナーの設定
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('beforeunload', checkReadingCompletion)
    
    // 初回のスクロール位置を計算
    scrollPercentage = calculateScrollPercentage()
    
    // コンポーネントのアンマウント時にクリーンアップ
    onUnmounted(cleanup)
    
    return cleanup
  }
  
  return {
    startTracking
  }
}