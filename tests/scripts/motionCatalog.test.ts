import { describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { buildMotionCatalog, splitMotionCatalog } from '../../scripts/motion/catalog.mjs'

// motiongraf リポジトリ（CSS モーションのカタログ）から、ブログのギャラリーが読む
// JSON を作る取り込みスクリプトのテスト。fixtures/motiongraf は本物の src/ と同じ形の最小構成。
const fixture = resolve(__dirname, '../fixtures/motiongraf')

describe('buildMotionCatalog', () => {
  const catalog = buildMotionCatalog(fixture)

  it('reads the shared stage CSS as common', () => {
    expect(catalog.common).toContain('.stage {')
    expect(catalog.common).toContain('@property --a')
  })

  it('keeps sections in order and gives them url slugs without the cat- prefix', () => {
    expect(catalog.sections.map((s) => s.id)).toEqual(['cat-hero', 'cat-cards'])
    expect(catalog.sections.map((s) => s.slug)).toEqual(['hero', 'cards'])
    expect(catalog.sections.map((s) => s.letter)).toEqual(['A', 'B'])
    expect(catalog.sections[0]).toMatchObject({ en: 'Hero', title: 'ヒーロー・見出し', accent: 'pink', lead: 'ファーストビューの登場。' })
  })

  it('appends cards-extra*.js cards to the end of their section', () => {
    expect(catalog.sections[0].cards.map((c) => c.id)).toEqual(['reveal', 'neon'])
  })

  it('drops cards listed in EXCLUDE_IDS of build.js', () => {
    const ids = catalog.sections.flatMap((s) => s.cards.map((c) => c.id))
    expect(ids).not.toContain('dup')
  })

  it('numbers the remaining cards continuously across sections', () => {
    const nos = catalog.sections.flatMap((s) => s.cards.map((c) => c.no))
    expect(nos).toEqual([1, 2, 3])
  })

  it('attaches each card its CSS block, split by @@ markers or by file name', () => {
    const [reveal, neon] = catalog.sections[0].cards
    const [lift] = catalog.sections[1].cards

    expect(reveal.css).toContain('.stage.play .fx-reveal i')
    expect(reveal.css).not.toContain('.fx-dup')
    expect(neon.css).toContain('.fx-neon')
    expect(lift.css).toContain('.stage.play .fx-lift')
  })

  it('merges overrides from cards.js onto extracted cards', () => {
    expect(catalog.sections[1].cards[0]).toMatchObject({ id: 'lift', title: '浮くカード', en: 'Card Lift' })
  })

  it('records tone and detected modern CSS features', () => {
    const [reveal, neon] = catalog.sections[0].cards
    const [lift] = catalog.sections[1].cards

    expect(reveal.tone).toBe('cute')
    expect(neon.tone).toBe('cool')
    expect(neon.features.map((f) => f.name)).toContain('@property')
    expect(lift.features.map((f) => f.name)).toContain('backdrop-filter')
    expect(reveal.features).toEqual([])
  })

  it('turns HTML entities in title, english name and tags back into text', () => {
    const neon = catalog.sections[0].cards[1]

    expect(neon.en).toBe('Neon & Glow')
    expect(neon.tags).toEqual(['text-shadow', 'squash & stretch'])
  })

  it('reports the total card count', () => {
    expect(catalog.total).toBe(3)
  })

  it('throws when a card has no CSS block', () => {
    expect(() => buildMotionCatalog(resolve(__dirname, '../fixtures/motiongraf-missing-css'))).toThrow(/nocss/)
  })
})

describe('splitMotionCatalog', () => {
  const { index, sections } = splitMotionCatalog(buildMotionCatalog(fixture))

  it('keeps a light index with one featured card per section', () => {
    expect(index.total).toBe(3)
    expect(index.common).toContain('.stage {')
    expect(index.sections).toHaveLength(2)
    expect(index.sections[0]).toMatchObject({ slug: 'hero', count: 2 })
    expect(index.sections[0].featured.id).toBe('reveal')
    expect(index.sections[0].featured.css).toContain('.fx-reveal')
    expect(index.sections[0]).not.toHaveProperty('cards')
  })

  it('writes one full section file per slug with prev/next links', () => {
    expect(Object.keys(sections)).toEqual(['hero', 'cards'])
    expect(sections.hero.cards).toHaveLength(2)
    expect(sections.hero.common).toContain('.stage {')
    expect(sections.hero.prev).toBeNull()
    expect(sections.hero.next).toMatchObject({ slug: 'cards', title: 'カード・画像' })
    expect(sections.cards.prev).toMatchObject({ slug: 'hero' })
    expect(sections.cards.next).toBeNull()
  })
})
