import { ref } from 'vue'

type ArticleTransitionPart = 'image' | 'title'

interface ArticleImageTransitionSnapshot {
  slug: string
  src: string
  rect: {
    top: number
    left: number
    width: number
    height: number
  }
  borderRadius: string
}

const activeArticleTransitionSlug = ref<string | null>(null)
const pendingArticleImageTransition = ref<ArticleImageTransitionSnapshot | null>(null)
const articleImageTransitionStorageKey = 'mesa:article-image-transition'

type ArticleTransitionWindow = Window & {
  __mesaArticleImageTransition?: ArticleImageTransitionSnapshot | null
}

// ネイティブのView Transition API対応ブラウザでは、view-transition-name による
// 共有要素モーフに任せ、JSオーバーレイ（フォールバック）は使わない
const supportsNativeViewTransition = () =>
  typeof document !== 'undefined' && 'startViewTransition' in document

const getArticleImageTransitionOverlay = (slug: string) => {
  if (typeof document === 'undefined') return null

  return Array.from(document.querySelectorAll<HTMLImageElement>('[data-article-image-transition-overlay]'))
    .find((overlay) => overlay.dataset.articleImageTransitionOverlay === slug) || null
}

const removeArticleImageTransitionOverlays = () => {
  if (typeof document === 'undefined') return

  document
    .querySelectorAll('[data-article-image-transition-overlay]')
    .forEach((overlay) => overlay.remove())
}

const positionArticleImageOverlay = (
  overlay: HTMLImageElement,
  rect: ArticleImageTransitionSnapshot['rect'],
  borderRadius: string
) => {
  overlay.style.position = 'fixed'
  overlay.style.left = `${rect.left}px`
  overlay.style.top = `${rect.top}px`
  overlay.style.width = `${rect.width}px`
  overlay.style.height = `${rect.height}px`
  overlay.style.objectFit = 'cover'
  overlay.style.borderRadius = borderRadius
  overlay.style.boxShadow = '0 18px 45px rgba(84, 52, 58, 0.16)'
  overlay.style.pointerEvents = 'none'
  overlay.style.zIndex = '1000000'
  overlay.style.transformOrigin = 'top left'
}

const ensureArticleImageTransitionOverlay = (snapshot: ArticleImageTransitionSnapshot) => {
  if (typeof document === 'undefined') return null

  removeArticleImageTransitionOverlays()

  const overlay = document.createElement('img')
  overlay.src = snapshot.src
  overlay.alt = ''
  overlay.setAttribute('aria-hidden', 'true')
  overlay.dataset.articleImageTransitionOverlay = snapshot.slug
  positionArticleImageOverlay(overlay, snapshot.rect, snapshot.borderRadius)
  document.body.append(overlay)

  return overlay
}

export const getArticleTransitionSlug = (path?: string | null) => {
  if (!path) return ''
  const cleanPath = (path.split('#')[0] ?? '').split('?')[0] ?? ''
  return cleanPath.split('/').filter(Boolean).at(-1) || ''
}

const shouldSkipTransitionClick = (event?: MouseEvent) => {
  if (!event) return false
  return (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
}

const getTransitionRoot = (event?: MouseEvent): Element | null => {
  if (!event) return null
  if (event.currentTarget instanceof Element) return event.currentTarget
  if (event.target instanceof Element) return event.target.closest('a') || event.target
  return null
}

const captureArticleImageTransitionFromRoot = (slug: string, root: Element | null) => {
  if (typeof window === 'undefined' || !root) return false

  const image = root?.querySelector('img') || null
  if (!image) return false

  const frame = root?.querySelector('.vt-hero, .todays-pick-image-container') || image
  const rect = frame.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return false

  const style = window.getComputedStyle(frame)
  const snapshot = {
    slug,
    src: image.getAttribute('src') || image.currentSrc || image.src,
    rect: {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height
    },
    borderRadius: style.borderRadius || '8px'
  }
  pendingArticleImageTransition.value = snapshot
  ;(window as ArticleTransitionWindow).__mesaArticleImageTransition = snapshot

  if (!supportsNativeViewTransition()) {
    ensureArticleImageTransitionOverlay(snapshot)

    try {
      window.sessionStorage.setItem(articleImageTransitionStorageKey, JSON.stringify(snapshot))
    } catch {
      // The live overlay is enough for SPA navigation; storage is only a fallback.
    }
  }
  return true
}

const captureArticleImageTransition = (slug: string, event?: MouseEvent) => {
  if (!event) return false
  return captureArticleImageTransitionFromRoot(slug, getTransitionRoot(event))
}

const readStoredArticleImageTransition = () => {
  if (typeof window === 'undefined') return null

  const windowSnapshot = (window as ArticleTransitionWindow).__mesaArticleImageTransition
  if (windowSnapshot) return windowSnapshot

  try {
    const raw = window.sessionStorage.getItem(articleImageTransitionStorageKey)
    return raw ? JSON.parse(raw) as ArticleImageTransitionSnapshot : null
  } catch {
    return null
  }
}

export const useArticleViewTransition = () => {
  const markArticleTransitionFromClick = (path?: string | null, event?: MouseEvent) => {
    if (shouldSkipTransitionClick(event)) return false

    const slug = getArticleTransitionSlug(path)
    if (!slug) return false

    activeArticleTransitionSlug.value = slug
    captureArticleImageTransition(slug, event)
    return true
  }

  const markArticleTransitionFromElement = (path: string | null | undefined, element: Element | null) => {
    const slug = getArticleTransitionSlug(path)
    if (!slug || !element) return false

    activeArticleTransitionSlug.value = slug
    return captureArticleImageTransitionFromRoot(slug, element)
  }

  const clearArticleTransition = () => {
    activeArticleTransitionSlug.value = null
    pendingArticleImageTransition.value = null
    if (typeof window !== 'undefined') {
      ;(window as ArticleTransitionWindow).__mesaArticleImageTransition = null
      removeArticleImageTransitionOverlays()
      try {
        window.sessionStorage.removeItem(articleImageTransitionStorageKey)
      } catch {}
    }
  }

  const getArticleTransitionStyle = (path: string | null | undefined, part: ArticleTransitionPart) => {
    const slug = getArticleTransitionSlug(path)
    const viewTransitionName = slug && activeArticleTransitionSlug.value === slug
      ? `article-${part}`
      : 'none'

    return part === 'image'
      ? {
          viewTransitionName,
          contain: 'paint'
        }
      : {
          viewTransitionName
        }
  }

  const animateArticleImageToHero = async (
    path: string | null | undefined,
    target: HTMLElement | null | undefined
  ) => {
    if (typeof window === 'undefined' || !target) return false

    // ネイティブVTが動く環境ではブラウザがモーフ済み。二重アニメを防ぐ。
    // activeArticleTransitionSlug は戻り遷移のモーフに使うため保持する。
    if (supportsNativeViewTransition()) return false

    const slug = getArticleTransitionSlug(path)
    const snapshot = pendingArticleImageTransition.value || readStoredArticleImageTransition()
    if (!slug || !snapshot || snapshot.slug !== slug) return false

    const targetRect = target.getBoundingClientRect()
    if (targetRect.width <= 0 || targetRect.height <= 0) return false

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = prefersReducedMotion ? 260 : 540

    const targetImage = target.querySelector('img')
    const overlay = getArticleImageTransitionOverlay(slug) || ensureArticleImageTransitionOverlay({
      ...snapshot,
      src: snapshot.src || targetImage?.currentSrc || targetImage?.src || ''
    })
    if (!overlay) return false

    const startRect = overlay.getBoundingClientRect()
    const start = startRect.width > 0 && startRect.height > 0
      ? {
          top: startRect.top,
          left: startRect.left,
          width: startRect.width,
          height: startRect.height
        }
      : snapshot.rect

    const previousOpacity = target.style.opacity
    target.style.opacity = '0'
    positionArticleImageOverlay(overlay, start, snapshot.borderRadius)

    try {
      await overlay.animate(
        [
          {
            left: `${start.left}px`,
            top: `${start.top}px`,
            width: `${start.width}px`,
            height: `${start.height}px`,
            borderRadius: snapshot.borderRadius
          },
          {
            left: `${targetRect.left}px`,
            top: `${targetRect.top}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
            borderRadius: window.getComputedStyle(target).borderRadius || '8px'
          }
        ],
        {
          duration,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both'
        }
      ).finished
    } finally {
      target.style.opacity = previousOpacity
      overlay.remove()
      clearArticleTransition()
    }

    return true
  }

  return {
    activeArticleTransitionSlug,
    pendingArticleImageTransition,
    markArticleTransitionFromClick,
    markArticleTransitionFromElement,
    clearArticleTransition,
    getArticleTransitionStyle,
    animateArticleImageToHero
  }
}
