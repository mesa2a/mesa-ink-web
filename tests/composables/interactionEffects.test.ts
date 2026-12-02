import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { computeTilt, usePointerTilt } from '../../app/composables/usePointerTilt'
import { countUpValue } from '../../app/composables/useCountUp'
import { observeReveal } from '../../app/composables/useReveal'

// 2026-11 改装（第2版）の動きの土台。
// - usePointerTilt: ポインターの位置からタイルの傾きとスポットライトの位置を出す
// - countUpValue: 本数をカウントアップさせるときの途中の値
// - observeReveal: 画面に入った要素を順に出現させる
const setReducedMotion = (reduce: boolean) => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

describe('computeTilt', () => {
  const rect = { left: 100, top: 200, width: 400, height: 200 }

  it('is flat at the center', () => {
    const t = computeTilt(rect, 300, 300, 6)
    expect(t.tiltX).toBeCloseTo(0)
    expect(t.tiltY).toBeCloseTo(0)
    expect(t.spotX).toBeCloseTo(50)
    expect(t.spotY).toBeCloseTo(50)
  })

  it('leans toward the pointer and never past the maximum', () => {
    const topLeft = computeTilt(rect, 100, 200, 6)
    const bottomRight = computeTilt(rect, 500, 400, 6)
    const outside = computeTilt(rect, 9999, 9999, 6)

    // 上に寄せると上辺が手前に（rotateX は正）、左に寄せると左辺が手前に（rotateY は負）
    expect(topLeft.tiltX).toBeCloseTo(6)
    expect(topLeft.tiltY).toBeCloseTo(-6)
    expect(bottomRight.tiltX).toBeCloseTo(-6)
    expect(bottomRight.tiltY).toBeCloseTo(6)
    expect(topLeft.spotX).toBeCloseTo(0)
    expect(bottomRight.spotY).toBeCloseTo(100)
    expect(Math.abs(outside.tiltX)).toBeLessThanOrEqual(6)
    expect(Math.abs(outside.tiltY)).toBeLessThanOrEqual(6)
    expect(outside.spotX).toBeLessThanOrEqual(100)
  })
})

describe('usePointerTilt', () => {
  let el: HTMLElement

  beforeEach(() => {
    el = document.createElement('a')
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON() {} })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const event = (over: Partial<PointerEvent>) => ({ currentTarget: el, pointerType: 'mouse', clientX: 0, clientY: 0, ...over }) as unknown as PointerEvent

  it('writes the tilt and spotlight as css variables and clears them on leave', () => {
    setReducedMotion(false)
    const tilt = usePointerTilt({ max: 8 })

    tilt.move(event({ clientX: 200, clientY: 100 }))
    expect(el.style.getPropertyValue('--tilt-x')).toBe('-8.00deg')
    expect(el.style.getPropertyValue('--tilt-y')).toBe('8.00deg')
    expect(el.style.getPropertyValue('--spot-x')).toBe('100.0%')
    expect(el.style.getPropertyValue('--spot-y')).toBe('100.0%')

    tilt.leave(event({}))
    expect(el.style.getPropertyValue('--tilt-x')).toBe('')
    expect(el.style.getPropertyValue('--spot-x')).toBe('')
  })

  it('does nothing for touch or when the visitor prefers reduced motion', () => {
    setReducedMotion(false)
    usePointerTilt().move(event({ pointerType: 'touch', clientX: 200, clientY: 100 }))
    expect(el.style.getPropertyValue('--tilt-x')).toBe('')

    setReducedMotion(true)
    usePointerTilt().move(event({ clientX: 200, clientY: 100 }))
    expect(el.style.getPropertyValue('--tilt-x')).toBe('')
  })
})

describe('countUpValue', () => {
  it('starts at zero, ends exactly on the target and never overshoots', () => {
    expect(countUpValue(300, 0)).toBe(0)
    expect(countUpValue(300, 1)).toBe(300)
    expect(countUpValue(300, 2)).toBe(300)
    expect(countUpValue(300, -1)).toBe(0)

    let previous = 0
    for (let p = 0; p <= 1; p += 0.05) {
      const v = countUpValue(300, p)
      expect(Number.isInteger(v)).toBe(true)
      expect(v).toBeGreaterThanOrEqual(previous)
      expect(v).toBeLessThanOrEqual(300)
      previous = v
    }
  })

  it('eases out, so most of the distance is covered early', () => {
    expect(countUpValue(100, 0.5)).toBeGreaterThan(70)
  })
})

describe('observeReveal', () => {
  let root: HTMLElement
  let trigger: (entries: Array<{ target: Element; isIntersecting: boolean }>) => void
  let unobserve: ReturnType<typeof vi.fn>

  beforeEach(() => {
    root = document.createElement('div')
    root.innerHTML = '<p data-reveal>a</p><p data-reveal>b</p><p>c</p>'
    unobserve = vi.fn()
    vi.stubGlobal('IntersectionObserver', vi.fn((cb) => {
      trigger = cb
      return { observe: vi.fn(), unobserve, disconnect: vi.fn() }
    }))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('hides marked elements only once js is running, then reveals them as they enter', () => {
    setReducedMotion(false)
    const stop = observeReveal(root)
    const [a, b] = Array.from(root.querySelectorAll('[data-reveal]'))

    expect(root.classList.contains('reveal-ready')).toBe(true)
    expect(a.classList.contains('is-revealed')).toBe(false)

    trigger([{ target: a, isIntersecting: true }, { target: b, isIntersecting: false }])
    expect(a.classList.contains('is-revealed')).toBe(true)
    expect(b.classList.contains('is-revealed')).toBe(false)
    expect(unobserve).toHaveBeenCalledWith(a)

    expect(typeof stop).toBe('function')
  })

  it('leaves everything visible when the visitor prefers reduced motion', () => {
    setReducedMotion(true)
    observeReveal(root)

    expect(root.classList.contains('reveal-ready')).toBe(false)
  })

  it('ships the matching css: hidden only under .reveal-ready, shown with .is-revealed', () => {
    const css = readFileSync('app/assets/css/animations.scss', 'utf8')

    expect(css).toMatch(/\.reveal-ready \[data-reveal\]\s*\{[^}]*opacity: 0/)
    expect(css).toMatch(/\.reveal-ready \[data-reveal\]\.is-revealed\s*\{[^}]*opacity: 1/)
    expect(css).toContain('var(--reveal-delay')
  })
})
