export default defineNuxtPlugin(() => {
  const { markArticleTransitionFromElement } = useArticleViewTransition()
  ;(window as Window & { __mesaArticleImageCapturePluginLoaded?: boolean }).__mesaArticleImageCapturePluginLoaded = true

  const captureFromArticleLink = (event: PointerEvent | MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    const target = event.target instanceof Element ? event.target : null
    const link = target?.closest<HTMLAnchorElement>('a[href^="/article/"]')
    if (!link || !link.querySelector('img')) return

    markArticleTransitionFromElement(link.getAttribute('href'), link)
  }

  document.addEventListener('pointerdown', captureFromArticleLink, { capture: true, passive: true })
  document.addEventListener('click', captureFromArticleLink, { capture: true, passive: true })
})
