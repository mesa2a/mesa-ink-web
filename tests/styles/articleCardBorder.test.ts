import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const source = readFileSync('app/components/ArticleList.vue', 'utf8')

describe('article card borders', () => {
  it('limits the article grid to three readable columns on desktop', () => {
    const gridBlock = source.match(/\.masonry-grid\s*\{[\s\S]*?\n\}/)?.[0] || ''
    expect(gridBlock).toContain('grid-template-columns: 1fr')
    expect(source).toContain('@media (min-width: 768px)')
    expect(source).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(source).toContain('@media (min-width: 1024px)')
    expect(source).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))')
    expect(source).not.toContain('grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))')
  })

  it('draws explicit borders around article cards without relying on shadows', () => {
    expect(source).toContain('class="postlistmode article-card-link h-full rounded-lg overflow-hidden block relative"')
    expect(source).toContain('border: 1px solid rgba(255, 169, 190, 0.34)')
    // 2026-11-12: 影を解禁。カードは淡い影で浮かせる
    expect(source).toContain('box-shadow: var(--shadow-soft)')
  })

  it('keeps the thumbnail unframed while preserving the soft card tone', () => {
    expect(source).toContain('.vt-hero {')
    expect(source).toContain('margin: 0')
    expect(source).toContain('border-radius: 8px 8px 0 0')
    expect(source).not.toContain('padding: 0.36rem')
    expect(source).not.toContain('inset: 0.36rem')
    expect(source).not.toContain('width: calc(100% - 0.72rem)')
    expect(source).not.toContain('height: calc(100% - 0.72rem)')
  })

  it('does not draw an unread progress rule between thumbnail and text', () => {
    expect(source).not.toContain('absolute bottom-0 left-0 right-0 h-1 bg-gray-200')
    expect(source).not.toContain('h-full bg-rose-500 transition-all duration-300')
  })

  it('keeps article card tags quiet instead of button-like hashtag chips', () => {
    expect(source).toContain('class="article-tags flex flex-wrap')
    expect(source).toContain('class="article-tag inline-flex items-center"')
    expect(source).not.toContain('<HashIcon class="w-3 h-3 opacity-70" aria-hidden="true" />')

    const tagBlock = source.match(/\.article-tag\s*\{[\s\S]*?\n\}/)?.[0] || ''
    expect(tagBlock).toContain('border-radius: 999px')
    expect(tagBlock).toContain('background-color: #fff8fa')
    expect(tagBlock).toContain('color: #9a7380')
    expect(tagBlock).toContain('border: 1px solid rgba(255, 169, 190, 0.12)')
  })

  it('gives article cards a cute slow-start editorial hierarchy', () => {
    expect(source).toContain('class="article-card-body"')
    expect(source).toContain('class="article-date"')

    const cardBlock = source.match(/\.postlistmode\s*\{[\s\S]*?\n\}/)?.[0] || ''
    const bodyBlock = source.match(/\.article-card-body\s*\{[\s\S]*?\n\}/)?.[0] || ''
    const dateBlock = source.match(/\.article-date\s*\{[\s\S]*?\n\}/)?.[0] || ''
    const titleBlock = source.match(/\.article-title\s*\{[\s\S]*?\n\}/)?.[0] || ''
    const difficultyBlock = source.match(/\.difficulty-overlay\s*\{[\s\S]*?\n\}/)?.[0] || ''

    expect(cardBlock).toContain('display: flex')
    expect(cardBlock).toContain('flex-direction: column')
    expect(cardBlock).toContain('background: #fffafb')
    expect(cardBlock).toContain('isolation: isolate')
    // 2026-11-12: 乗せると持ち上がる
    expect(cardBlock).toContain('transform: translateY(-4px)')
    expect(bodyBlock).toContain('flex: 1')
    expect(bodyBlock).toContain('background: #fffdfd')
    expect(bodyBlock).toContain('padding: 1.15rem 1.25rem 1.35rem')
    expect(bodyBlock).not.toContain('border-left')
    expect(source).not.toContain('.article-card-body::before')
    expect(source).not.toContain('border-top: 2px dotted')
    expect(dateBlock).toContain('display: inline-flex')
    expect(dateBlock).toContain('border-radius: 999px')
    expect(dateBlock).toContain('margin-bottom: 0.7rem')
    expect(dateBlock).toContain('background: #fff8fa')
    expect(dateBlock).toContain('color: #aa6879')
    expect(dateBlock).toContain('font-size: 0.74rem')
    expect(titleBlock).toContain('font-size: 1.06rem')
    expect(titleBlock).toContain('line-height: 1.62')
    expect(titleBlock).toContain('min-height: calc(1.62rem * 2)')
    expect(titleBlock).toContain('text-wrap: pretty')
    expect(difficultyBlock).toContain('box-shadow: none')
    expect(difficultyBlock).toContain('background: #fff8e7')
    expect(source).toContain(':deep(img)')
    expect(source).toContain('filter: saturate(0.9) sepia(0.08) hue-rotate(-6deg) brightness(1.03) contrast(0.98)')
  })
})
