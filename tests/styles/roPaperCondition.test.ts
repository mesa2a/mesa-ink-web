import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { compile, Logger } from 'sass'
import { describe, expect, it } from 'vitest'

const page = readFileSync('app/pages/ro/blog/[slug].vue', 'utf8')
const styles = postcss.parse(compile('app/assets/css/ro-article.scss', { logger: Logger.silent }).css)

describe('ルーズリーフ選択の適用範囲', () => {
  it('記事の写真と本文だけを選択式の紙に載せる', () => {
    expect(page).toMatch(/<RoArticleNotebook>[\s\S]*?id="eyecatch"[\s\S]*?<ContentRenderer[\s\S]*?<\/RoArticleNotebook>[\s\S]*?<RoAuthorCard/)
  })

  it('新品はよれと文字のかすれを省き、涙の跡は操作を妨げない', () => {
    const fresh = new Map<string, string>()
    const tears = new Map<string, string>()
    styles.walkRules(rule => {
      if (/\[data-paper=["']?fresh["']?\]::before$/.test(rule.selector)) {
        rule.walkDecls(d => { fresh.set(d.prop, d.value) })
      }
      if (/\[data-paper=["']?tears["']?\]/.test(rule.selector)) {
        rule.walkDecls(d => { tears.set(d.prop, d.value) })
      }
      rule.walkDecls('mask-image', d => {
        if (d.value.includes('ro-dry-ink.svg')) {
          for (const selector of rule.selectors) expect(selector).toContain(':not([data-paper=')
        }
      })
    })
    expect(fresh.get('clip-path')).toBe('none')
    expect(fresh.get('--paper-wear')).toBe('none')
    expect([...tears.values()].join(' ')).toContain('ro-tear-stains.svg')
    expect(tears.get('pointer-events')).toBe('none')
  })
})
