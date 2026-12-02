import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const aboutSource = readFileSync(resolve(process.cwd(), 'app/pages/about.vue'), 'utf8')

describe('about character section layout', () => {
  it('uses a lightweight official-site inspired character introduction', () => {
    expect(aboutSource).toContain('about-character-lead')
    expect(aboutSource).toContain('about-character-list')
    expect(aboutSource).toContain('about-character-tile')
    expect(aboutSource).toContain('about-character-tile__portrait')
    expect(aboutSource).not.toContain('about-character-roster')
    expect(aboutSource).not.toContain('about-character-showcase')
    expect(aboutSource).not.toContain('about-character-keyvisual')
    expect(aboutSource).not.toContain('about-character-card')
    expect(aboutSource).not.toContain('about-character-points')
    expect(aboutSource).toContain('nameEn')
    expect(aboutSource).not.toContain('points')
  })
})
