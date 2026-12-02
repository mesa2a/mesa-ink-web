import { describe, expect, it } from 'vitest'
import routerOptions from '../app/router.options'

const route = (path: string, hash = '') => ({ path, hash }) as any

describe('router scroll behavior', () => {
  const scrollBehavior = routerOptions.scrollBehavior!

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
