import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const aboutSource = readFileSync(resolve(process.cwd(), 'app/pages/about.vue'), 'utf8')

describe('about page content direction', () => {
  it('uses generated about visuals for the hero, story, and characters', () => {
    expect(aboutSource).toContain('/about/about-hero-duo-4x5.png')
    expect(aboutSource).not.toContain('/about/about-hero-slowstyle.png')
    expect(aboutSource).toContain('/about/about-story-official.png')
    expect(aboutSource).toContain('/about/about-character-mesania-soft.png')
    expect(aboutSource).toContain('/about/about-character-yui-soft.png')
    expect(aboutSource).not.toContain('/about/about-hero-duo-v2.png')
  })

  it('keeps generated image assets in the public about folder', () => {
    const assetNames = [
      'about-hero-duo-4x5.png',
      'about-character-mesania-soft.png',
      'about-character-yui-soft.png',
      'about-ornaments-sheet.png',
      'about-divider-pink.png',
      'about-divider-blue.png',
      'about-wave-yellow.png',
    ]

    assetNames.forEach((name) => {
      expect(existsSync(resolve(process.cwd(), 'public/about', name))).toBe(true)
    })
  })

  it('uses the requested Slow Start style tokens without taking over the whole site chrome', () => {
    expect(aboutSource).toContain('--slow-pink: #F8C8DC')
    expect(aboutSource).toContain('--slow-cream: #FFF8E7')
    expect(aboutSource).toContain('--slow-beige: #E8D5B7')
    expect(aboutSource).toContain('--slow-radius: 16px')
    expect(aboutSource).toContain('--about-pink')
    expect(aboutSource).toContain('--about-blue')
    expect(aboutSource).toContain('font-family: "M PLUS Rounded 1c"')
    expect(aboutSource).not.toContain(':global(body.about-slow-start-route .wrap)')
  })

  it('keeps the official-site inspired sections aligned to this blog instead of anime package labels', () => {
    expect(aboutSource).toContain('IT WORDS')
    expect(aboutSource).toContain('はじめての人向けガイド')
    expect(aboutSource).toContain('ことば検索')
    expect(aboutSource).toContain('よく聞くIT用語を、会話と身近な例で。')
    expect(aboutSource).not.toContain('学習ロードマップ')
    expect(aboutSource).not.toContain('IT WORDS GUIDE')
    expect(aboutSource).not.toContain('Blu-ray')
    expect(aboutSource).not.toContain('On Air')
    expect(aboutSource).not.toContain('Staff & Cast')
    expect(aboutSource).not.toContain('Official Links')
  })

  it('does not duplicate the character introduction component inside the about page', () => {
    expect(aboutSource).not.toContain('<CharacterIntroduction')
    expect(aboutSource).not.toContain('キャラクター一覧</h')
  })
})
