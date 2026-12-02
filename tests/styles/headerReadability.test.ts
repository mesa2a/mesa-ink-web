import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('header readability', () => {
  it('keeps the fixed header background opaque over article hero images', () => {
    const header = read('app/components/TheHeader.vue')
    const headBlock = header.match(/\.head\s*\{[\s\S]*?\n\}/)?.[0] || ''

    expect(headBlock).toContain('background: #fffaf7')
    expect(headBlock).not.toMatch(/background:\s*rgba\(255,\s*250,\s*247,\s*0\.[0-8]/)
  })

  it('marks the active desktop navigation item with text color only', () => {
    const header = read('app/components/TheHeader.vue')
    const app = read('app/app.vue')

    const activeHeaderBlock = header.match(/nav > a\.router-link-active\s*\{[\s\S]*?\n  \}/)?.[0] || ''
    const activeAppBlock = app.match(/\.header \.head nav > a\.router-link-active\s*\{[\s\S]*?\n  \}/)?.[0] || ''

    expect(activeHeaderBlock).toContain('color: #9f1239')
    expect(activeHeaderBlock).not.toContain('border-color')
    expect(activeHeaderBlock).not.toContain('background')
    expect(activeAppBlock).toContain('color: #9f1239')
    expect(activeAppBlock).not.toContain('border-color')
    expect(activeAppBlock).not.toContain('background')
    expect(header).not.toContain('nav > a.router-link-active::after')
    expect(app).toContain('.header .head nav > a')
    expect(app).toContain('.header .head nav > a.router-link-active')
  })
})
