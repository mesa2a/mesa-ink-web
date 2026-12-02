import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

const blockFor = (source: string, selector: string) => {
  const start = source.indexOf(`${selector} {`)
  const end = source.indexOf('\n}', start)
  return start >= 0 && end >= 0 ? source.slice(start, end + 2) : ''
}

// 2026-11-12: 影とグラデーションを解禁した（ユーザーの指示）。
// 以前は全要素の box-shadow を !important で打ち消していたが、それをやめ、
// 影とグラデーションはデザイントークンから使う。
describe('depth tokens (shadows and gradients)', () => {
  it('no longer kills every shadow on the site', () => {
    const app = read('app/app.vue')

    expect(app).not.toContain('box-shadow: none !important')
    expect(app).not.toContain('text-shadow: none !important')
    expect(app).not.toMatch(/\[class\*="drop-shadow"\]\s*{[\s\S]*filter: none !important;/)
  })

  it('defines soft, lift and paper shadows as real, tinted shadows', () => {
    const app = read('app/app.vue')

    for (const name of ['--shadow-soft', '--shadow-lift', '--shadow-paper']) {
      const value = app.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1] ?? ''
      expect(value, name).not.toBe('none')
      expect(value, name).toMatch(/rgba\(/)
    }
    expect(app).not.toContain('--shadow-soft: none')
  })

  it('defines the brand gradients once, as tokens', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/--gradient-brand:\s*linear-gradient\(/)
    expect(app).toMatch(/--gradient-soft:\s*linear-gradient\(/)
  })

  it('lets the shared soft cards and the home cards float', () => {
    const app = read('app/app.vue')
    const homeHero = read('app/components/HomeHeroSection.vue')

    expect(blockFor(app, '.mesa-soft-panel')).toContain('box-shadow: var(--shadow-soft)')
    expect(blockFor(app, '.mesa-soft-card:hover')).toContain('box-shadow: var(--shadow-lift)')
    // 2026-11-12 第3版: 話題のカードは濃い舞台の上。選ばれた1枚だけが光り、会話の窓が浮く
    expect(blockFor(homeHero, '.card.is-active')).toContain('box-shadow:')
    expect(blockFor(homeHero, '.starter-chat')).toContain('box-shadow: var(--shadow-lift)')
  })

  it('paints the primary call to action with the brand gradient and a glow', () => {
    const homeHero = read('app/components/HomeHeroSection.vue')

    expect(blockFor(homeHero, '.btn-primary')).toContain('background: var(--gradient-brand)')
    expect(blockFor(homeHero, '.btn-primary')).toMatch(/box-shadow: 0 /)
  })

  it('keeps the mobile fixed menu free of drop-shadow filters', () => {
    expect(read('app/components/MobileFixedMenu.vue')).not.toContain('filter: drop-shadow')
  })
})
