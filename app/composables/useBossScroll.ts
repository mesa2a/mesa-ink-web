/**
 * ボス攻略ページ用のスクロール機能を提供するcomposable
 */
export const useBossScroll = () => {
  const bossSections = ref<HTMLElement[]>([])

  const HEADER_OFFSET = 70

  function scrollToBoss(index: number) {
    if (index < 0 || index >= bossSections.value.length) return
    const section = bossSections.value[index]
    if (!section) return
    const y = section.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    window.scrollTo({ top: y, behavior })
  }

  function scrollToNext(currentIndex: number) {
    if (currentIndex < bossSections.value.length - 1) {
      scrollToBoss(currentIndex + 1)
    }
  }

  function collectSections(selector = '.boss-section') {
    bossSections.value = Array.from(document.querySelectorAll(selector))
  }

  function collectVisibleSections(selector = '.boss-section') {
    const allSections = Array.from(document.querySelectorAll<HTMLElement>(selector))
    bossSections.value = allSections.filter(el => el.offsetParent !== null)
  }

  return {
    bossSections,
    scrollToNext,
    collectSections,
    collectVisibleSections
  }
}
