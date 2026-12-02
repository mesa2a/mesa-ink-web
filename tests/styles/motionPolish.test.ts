import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('motion polish', () => {
  it('defines shared motion tokens in app.vue', () => {
    const app = read('app/app.vue')

    expect(app).toContain('--motion-quick: 0.2s')
    expect(app).toContain('--motion-soft: 0.45s')
    expect(app).toContain('--motion-ease: cubic-bezier(0.22, 1, 0.36, 1)')
  })

  it('respects prefers-reduced-motion globally', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*{[\s\S]*animation-duration: 0\.01ms !important/)
    expect(app).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*{[\s\S]*transition-duration: 0\.01ms !important/)
  })

  it('keeps route scroll resets instant (no global smooth scroll)', () => {
    const app = read('app/app.vue')

    expect(app).not.toMatch(/html\s*\{[\s\S]*?scroll-behavior:\s*smooth/)
  })

  it('animates the header nav underline quietly', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/\.header \.head nav > a::after\s*{[\s\S]*transform: scaleX\(0\)/)
    expect(app).toMatch(/nav > a:hover::after[\s\S]*?transform: scaleX\(1\)/)
  })

  it('zooms article card images gently on hover', () => {
    const list = read('app/components/ArticleList.vue')

    expect(list).toMatch(/postlistmode[\s\S]*?:hover \.vt-hero img\s*{[\s\S]*?transform: scale\(1\.03\)/)
    expect(list).toMatch(/\.vt-hero[\s\S]*?transition: filter[^;]*transform[^;]*var\(--motion-ease\)/)
  })

  it('gives buttons a quiet press feedback', () => {
    const tailwind = read('app/assets/css/tailwind.css')

    expect(tailwind).toMatch(/\.btn-base\s*{[\s\S]*?active:scale-\[0\.98\]/)
  })

  it('tints text selection with the brand rose', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/::selection\s*{[\s\S]*?background/)
  })

  it('removes the harsh mobile tap highlight', () => {
    const app = read('app/app.vue')

    expect(app).toContain('-webkit-tap-highlight-color: transparent')
  })
})
