import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf-8')

describe('about page design placement', () => {
  it('keeps the about tone while preserving the shared site chrome', () => {
    const source = read('app/pages/about.vue')

    expect(source).toContain('about-slow-start-page')
    expect(source).toContain('about-kv about-kv--extended')
    expect(source).not.toContain('about-kv__slogan')
    expect(source).toContain('/about/about-hero-duo-4x5.png')
    expect(source).toContain('about-character-list')
    expect(source).toContain('about-character-tile')
    expect(source).toContain('about-course-lineup')
    expect(source).toContain('about-roadmap-board')
    expect(source).not.toContain(':global(body.about-slow-start-route .wrap)')
    expect(source).not.toContain(':global(body.about-slow-start-route .header)')
    expect(source).not.toContain(':global(body.about-slow-start-route .footer)')
  })
})
