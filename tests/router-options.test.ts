import { createHooks } from 'hookable'
import { afterEach, describe, expect, it, vi } from 'vitest'
import routerOptions from '../app/router.options'

const route = (path: string, hash = '') => ({ path, hash }) as any

describe('router scroll behavior', () => {
  const scrollBehavior = routerOptions.scrollBehavior!

  describe('RO article index', () => {
    afterEach(() => {
      document.body.replaceChildren()
      vi.unstubAllGlobals()
    })

    function renderArticleIndex(headerBottom: number) {
      document.body.innerHTML = '<div class="game-wrapper"><div class="head"></div><div id="article-index"></div></div>'
      document.querySelector('.head')!.getBoundingClientRect = () => ({ bottom: headerBottom }) as DOMRect
    }

    it.each(['/ro', '/ro/'])('clears the fixed header on %s without waiting for another page', (path) => {
      renderArticleIndex(62)
      expect(scrollBehavior(route(path, '#article-index'), route('/ro/'), null))
        .toEqual({ el: '#article-index', top: 82, behavior: 'instant' })
    })

    it('waits for the destination article list and measures its header after rendering', async () => {
      const hooks = createHooks()
      const to = route('/ro', '#article-index')
      vi.stubGlobal('useNuxtApp', () => ({ hooks }))
      vi.stubGlobal('useRouter', () => ({ currentRoute: { value: to } }))

      const position = scrollBehavior(to, route('/ro/blog/example'), null)
      const onScroll = vi.fn()
      void Promise.resolve(position).then(onScroll)
      await Promise.resolve()
      expect(onScroll).not.toHaveBeenCalled()

      renderArticleIndex(94)
      await hooks.callHook('page:loading:end')
      expect(await position).toEqual({ el: '#article-index', top: 114, behavior: 'instant' })
    })

    it('keeps the saved position when returning to the article list', () => {
      const saved = { left: 0, top: 960 }
      expect(scrollBehavior(route('/ro', '#article-index'), route('/ro/blog/example'), saved))
        .toEqual(saved)
    })
  })

  it('leaves room for the fixed header when opening an article anchor', () => {
    document.body.innerHTML = '<div class="game-wrapper"><div class="head"></div></div>'
    const header = document.querySelector('.head')!
    header.getBoundingClientRect = () => ({ bottom: 94 }) as DOMRect
    expect(scrollBehavior(route('/ro/blog/example', '#heading'), route('/ro'), null))
      .toEqual({ el: '#heading', top: 114, behavior: 'instant' })
    document.body.innerHTML = ''
  })

  it('keeps the current scroll position for query-only updates', () => {
    expect(scrollBehavior(
      route('/ro/tool/monster-map'),
      route('/ro/tool/monster-map'),
      null,
    )).toBe(false)
  })

  it('still scrolls to the top when moving to another page', () => {
    expect(scrollBehavior(
      route('/ro/tool/enchant'),
      route('/ro/tool/monster-map'),
      null,
    )).toEqual({ top: 0, left: 0, behavior: 'instant' })
  })

  it('keeps anchor navigation and saved positions higher priority', () => {
    expect(scrollBehavior(
      route('/ro/tool/monster-map', '#results'),
      route('/ro/tool/monster-map'),
      null,
    )).toEqual({ el: '#results', behavior: 'instant' })

    const savedPosition = { left: 0, top: 640 }
    expect(scrollBehavior(
      route('/ro/tool/monster-map'),
      route('/ro/tool/monster-map'),
      savedPosition,
    )).toEqual(savedPosition)
  })
})
