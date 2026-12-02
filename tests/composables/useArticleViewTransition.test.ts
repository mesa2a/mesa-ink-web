import { beforeEach, describe, expect, it } from 'vitest'
import { getArticleTransitionSlug, useArticleViewTransition } from '../../app/composables/useArticleViewTransition'

describe('useArticleViewTransition', () => {
  beforeEach(() => {
    useArticleViewTransition().clearArticleTransition()
  })

  it('extracts a stable article slug from a path', () => {
    expect(getArticleTransitionSlug('/article/it-term/cloud')).toBe('cloud')
    expect(getArticleTransitionSlug('/article/it-term/cloud?from=home#toc')).toBe('cloud')
  })

  it('only assigns shared element names to the active article', () => {
    const transition = useArticleViewTransition()

    expect(transition.getArticleTransitionStyle('/article/it-term/cloud', 'image')).toMatchObject({
      viewTransitionName: 'none'
    })

    transition.markArticleTransitionFromClick('/article/it-term/cloud')

    expect(transition.getArticleTransitionStyle('/article/it-term/cloud', 'image')).toMatchObject({
      viewTransitionName: 'article-image',
      contain: 'paint'
    })
    expect(transition.getArticleTransitionStyle('/article/it-term/cloud', 'title')).toMatchObject({
      viewTransitionName: 'article-title'
    })
    expect(transition.getArticleTransitionStyle('/article/it-term/server', 'image')).toMatchObject({
      viewTransitionName: 'none'
    })
  })

  it('captures the clicked thumbnail geometry for the article hero transition', () => {
    const transition = useArticleViewTransition()
    const link = document.createElement('a')
    const image = document.createElement('img')
    image.src = '/sample.webp'
    link.append(image)
    document.body.append(link)

    image.getBoundingClientRect = () => ({
      top: 10,
      left: 20,
      width: 320,
      height: 180,
      right: 340,
      bottom: 190,
      x: 20,
      y: 10,
      toJSON: () => ({})
    } as DOMRect)

    const event = new MouseEvent('click')
    Object.defineProperty(event, 'currentTarget', { value: link })

    expect(transition.markArticleTransitionFromClick('/article/it-term/cloud', event)).toBe(true)
    expect(transition.pendingArticleImageTransition.value).toMatchObject({
      slug: 'cloud',
      src: '/sample.webp',
      rect: {
        top: 10,
        left: 20,
        width: 320,
        height: 180
      }
    })
  })

  it('can capture a thumbnail from an article link element directly', () => {
    const transition = useArticleViewTransition()
    const link = document.createElement('a')
    link.href = '/article/it-term/cloud'
    const frame = document.createElement('div')
    frame.className = 'vt-hero'
    const image = document.createElement('img')
    image.src = '/sample.webp'
    frame.append(image)
    link.append(frame)
    document.body.append(link)

    frame.getBoundingClientRect = () => ({
      top: 12,
      left: 24,
      width: 400,
      height: 225,
      right: 424,
      bottom: 237,
      x: 24,
      y: 12,
      toJSON: () => ({})
    } as DOMRect)

    expect(transition.markArticleTransitionFromElement('/article/it-term/cloud', link)).toBe(true)
    expect(transition.pendingArticleImageTransition.value).toMatchObject({
      slug: 'cloud',
      rect: {
        top: 12,
        left: 24,
        width: 400,
        height: 225
      }
    })
    const overlay = document.querySelector('[data-article-image-transition-overlay="cloud"]') as HTMLImageElement | null
    expect(overlay).not.toBeNull()
    expect(overlay?.style.position).toBe('fixed')
    expect(overlay?.style.left).toBe('24px')
    expect(overlay?.style.top).toBe('12px')

    transition.clearArticleTransition()
    expect(document.querySelector('[data-article-image-transition-overlay="cloud"]')).toBeNull()
  })

  it('skips modified clicks so normal browser actions still work', () => {
    const transition = useArticleViewTransition()
    const event = new MouseEvent('click', { ctrlKey: true })

    expect(transition.markArticleTransitionFromClick('/article/it-term/cloud', event)).toBe(false)
    expect(transition.getArticleTransitionStyle('/article/it-term/cloud', 'image')).toMatchObject({
      viewTransitionName: 'none'
    })
  })
})
