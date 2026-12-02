import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('article sidebar TOC positioning', () => {
  it('keeps the sidebar column sticky instead of nesting sticky positions inside a short parent', () => {
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')
    const articleStyles = read('app/assets/css/article.scss')
    const sideToc = read('app/components/SideToc.vue')

    expect(articlePage).toContain('position: sticky;')
    expect(articlePage).toContain('.sidebar-content')
    expect(articleStyles).toContain('.sidebar-content')
    expect(articlePage).toContain('.sticky-container')
    expect(articlePage).toContain('position: static;')
    expect(sideToc).toContain('position: static;')
  })

  it('keeps the sidebar TOC quiet without warm yellow highlights or heavy shadows', () => {
    const sideToc = read('app/components/SideToc.vue')
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')

    expect(sideToc).not.toMatch(/255,\s*212,\s*81/)
    expect(articlePage).not.toMatch(/255,\s*212,\s*81/)
    expect(sideToc).not.toContain('#ffd')
    expect(sideToc).toContain('box-shadow: none')
    expect(articlePage).not.toContain('box-shadow: 0 18px 42px rgba(89, 89, 111, 0.12)')
  })

  it('keeps the TOC body neutral with a restrained rose color scale', () => {
    const sideToc = read('app/components/SideToc.vue')
    const articlePage = read('app/pages/[type]/[category]/[slug].vue')

    expect(sideToc).not.toMatch(/155,\s*223,\s*243/)
    expect(articlePage).not.toMatch(/155,\s*223,\s*243/)
    expect(articlePage).not.toContain('var(--tone-about-blue)')
    expect(articlePage).not.toContain('#5baec9')
    expect(sideToc).not.toContain('#f4fbfd')
    expect(sideToc).not.toContain('#f8fcfd')
    expect(sideToc).not.toContain('#5baec9')
    expect(sideToc).toContain('--toc-surface: #fffaf8')
    expect(sideToc).toContain('--toc-rose-surface: #fff6f7')
    expect(sideToc).toContain('--toc-rose-selected: #ffedf2')
    expect(sideToc).toContain('background: var(--toc-surface)')
    expect(sideToc).toMatch(/\.sidetoc-header\s*{\s*padding: 12px 16px;\s*border-bottom:[^;]+;\s*background: var\(--toc-rose-surface\);/)
    expect(sideToc).toContain('.keyboard-shortcuts')
    expect(sideToc).toContain('background: var(--toc-rose-surface)')
    expect(sideToc).toContain('border-radius: 0 0 8px 8px')
    expect(sideToc).toContain('rgba(244, 124, 158, 0.18)')
    expect(articlePage).toContain('border-left: 2px solid var(--tone-about-rose)')
  })
})
