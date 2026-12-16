import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { compile, Logger } from 'sass'
import { describe, expect, it } from 'vitest'

const css = postcss.parse(compile('app/assets/css/ro-article.scss', { logger: Logger.silent }).css)
const page = readFileSync('app/pages/ro/blog/[slug].vue', 'utf8')

describe('RO記事の紙のよれとインクのかすれ', () => {
  it('長い記事でもよれを紙面のみに描き、記事や写真の外形は切らない', () => {
    const sheet = new Map<string, string>()
    css.walkRules(/\.article-notebook::before$/, rule => {
      rule.walkDecls(decl => { sheet.set(decl.prop, decl.value) })
    })
    expect(sheet.get('background')).toContain('ro-paper-wrinkles.svg')
    expect(sheet.get('clip-path')).toContain('polygon')
    expect(sheet.get('pointer-events')).toBe('none')
    css.walkRules(/\.article-notebook$/, rule => {
      rule.walkDecls(/^(filter|clip-path)$/, decl => { throw new Error(decl.toString()) })
    })
  })

  it('付箋の紙と影は残し、文字だけにかすれを適用する', () => {
    expect(page).toMatch(/<span class="polaroid-tag-ink">\s*\{\{ tag \}\}\s*<\/span>/)
    css.walkRules(/\.polaroid-tag-label$/, rule => {
      rule.walkDecls('mask-image', decl => { throw new Error(decl.toString()) })
    })
  })

  it('通常表示に限って文字に濃淡を加え、画像を含む段落やリンクは除外する', () => {
    const selectors: string[] = []
    css.walkDecls('mask-image', decl => {
      if (!decl.value.includes('ro-dry-ink.svg')) return
      const rule = decl.parent
      if (rule?.type !== 'rule' || rule.parent?.type !== 'atrule') throw new Error('画面用の指定が必要')
      expect(rule.parent.params).toContain('screen')
      expect(rule.parent.params).toContain('forced-colors: none')
      expect(rule.parent.params).toContain('prefers-contrast: no-preference')
      expect(decl.value).toContain('linear-gradient')
      selectors.push(...rule.selectors)
    })
    expect(selectors.some(s => s.endsWith('.article-title'))).toBe(true)
    expect(selectors.some(s => s.endsWith('.polaroid-tag-ink'))).toBe(true)
    expect(selectors.some(s => s.endsWith('> p:not(:has(*))'))).toBe(true)
  })
})
