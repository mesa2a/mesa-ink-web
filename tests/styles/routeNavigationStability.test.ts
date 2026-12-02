import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('route navigation stability', () => {
  it('does not opt article routes into document View Transition', () => {
    expect(read('app/pages/[type]/index.vue')).not.toContain("viewTransition: 'always'")
    expect(read('app/pages/[type]/[category]/index.vue')).not.toContain("viewTransition: 'always'")
    expect(read('app/pages/[type]/[category]/[slug].vue')).not.toContain("viewTransition: 'always'")
  })

  it('does not apply smooth scrolling to every route scroll reset', () => {
    const tailwind = read('app/assets/css/tailwind.css')
    const router = read('app/router.options.ts')

    expect(tailwind).not.toMatch(/html\s*\{[\s\S]*scroll-behavior:\s*smooth/)
    expect(router).not.toContain("behavior: 'smooth'")
  })
})
