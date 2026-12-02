import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const source = readFileSync('app/pages/about.vue', 'utf8')

describe('about playful motion', () => {
  it('reactivates the dormant petal and sparkle layers in the markup', () => {
    expect(source).toContain('class="about-petals"')
    expect(source).toContain('class="about-sparkles"')
    expect(source).toContain('about-petals--pink')
  })

  it('does not show the stats numbers block (removed by user request)', () => {
    expect(source).not.toContain('about-stats-grid')
    expect(source).not.toContain('animateStatCount')
    expect(source).not.toContain('about-stat-card')
  })

  it('tilts character tiles toward the pointer', () => {
    expect(source).toMatch(/--tilt-x/)
    expect(source).toMatch(/--tilt-y/)
    expect(source).toMatch(/perspective\(/)
  })

  it('adds a gentle mouse parallax to the hero logo', () => {
    expect(source).toMatch(/--kv-px/)
    expect(source).toMatch(/--kv-py/)
  })

  it('does not include the marquee band (removed by user request)', () => {
    expect(source).not.toContain('about-marquee')
    expect(source).not.toMatch(/@keyframes about-marquee-scroll/)
  })

  it('sweeps a shine across pill links on hover', () => {
    expect(source).toMatch(/\.about-pill-link::after[\s\S]*?translateX/)
  })

  it('keeps every playful effect off for prefers-reduced-motion users', () => {
    const reduceBlocks = source.match(/@media \(prefers-reduced-motion: reduce\)\s*{[\s\S]*?\n}/g)?.join('\n') ?? ''

    expect(reduceBlocks).toContain('.about-character-tile')
    expect(source).toMatch(/prefersReducedMotion/)
  })

  it('floats the character portraits softly', () => {
    expect(source).toMatch(/@keyframes about-float/)
  })
})
