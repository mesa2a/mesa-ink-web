import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('design tokens', () => {
  it('defines semantic status / dialog / difficulty color tokens in app.vue', () => {
    const app = read('app/app.vue')

    expect(app).toContain('--color-error-bg: #fd8291')
    expect(app).toContain('--color-warning-bg: #fae2b6')
    expect(app).toContain('--color-info-bg: #a8c2fa')
    expect(app).toContain('--color-dialog-bg: #f8e1e1')
    expect(app).toContain('--color-dialog-text: #333333')
    expect(app).toContain('--color-difficulty-beginner-bg')
    expect(app).toContain('--color-difficulty-intermediate-bg')
    expect(app).toContain('--color-difficulty-advanced-bg')
    expect(app).toContain('--color-primary-dark: #be123c')
  })

  it('defines a unified border-radius scale in app.vue', () => {
    const app = read('app/app.vue')

    expect(app).toContain('--radius-sm: 4px')
    expect(app).toContain('--radius-md: 8px')
    expect(app).toContain('--radius-lg: 12px')
    expect(app).toContain('--radius-xl: 16px')
    expect(app).toContain('--radius-pill: 9999px')
    expect(app).toContain('--tone-card-radius: var(--radius-md)')
  })

  it('defines a global focus-visible outline for keyboard navigation', () => {
    const app = read('app/app.vue')

    expect(app).toMatch(/:focus-visible\s*{[^}]*outline: 2px solid var\(--color-primary\)/)
    expect(app).toMatch(/:focus-visible\s*{[^}]*outline-offset: 2px/)
  })

  it('maps brand colors into the tailwind palette', () => {
    const config = read('tailwind.config.js')

    expect(config).toContain("primary: 'var(--color-primary)'")
    expect(config).toContain("secondary: 'var(--color-secondary)'")
    expect(config).toContain("accent: 'var(--color-accent)'")
    expect(config).not.toContain("// darkMode: 'class',")
  })

  it('keeps Alert.vue on semantic tokens instead of raw hex values', () => {
    const alert = read('app/components/Alert.vue')

    expect(alert).toContain('var(--color-error-bg)')
    expect(alert).toContain('var(--color-warning-bg)')
    expect(alert).toContain('var(--color-info-bg)')
    expect(alert).toContain('var(--radius-sm)')
    expect(alert).not.toContain('#fd8291')
    expect(alert).not.toContain('#fae2b6')
    expect(alert).not.toContain('#a8c2fa')
  })

  it('keeps CharacterDialog.vue balloons on dialog tokens', () => {
    const dialog = read('app/components/content/CharacterDialog.vue')

    expect(dialog).toContain('var(--color-dialog-bg)')
    expect(dialog).toContain('var(--color-dialog-text)')
    expect(dialog).not.toContain('#f8e1e1')
    expect(dialog).not.toContain('#333333')
  })

  it('keeps ArticleList difficulty badges on difficulty tokens', () => {
    const list = read('app/components/ArticleList.vue')

    expect(list).toContain('var(--color-difficulty-beginner-bg)')
    expect(list).toContain('var(--color-difficulty-beginner-text)')
    expect(list).toContain('var(--color-difficulty-intermediate-bg)')
    expect(list).toContain('var(--color-difficulty-advanced-bg)')
  })

})
