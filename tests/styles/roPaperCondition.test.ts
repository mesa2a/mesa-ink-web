import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { compile, Logger } from 'sass'
import { describe, expect, it } from 'vitest'

const page = readFileSync('app/pages/ro/blog/[slug].vue', 'utf8')
const styles = postcss.parse(compile('app/assets/css/ro-article.scss', { logger: Logger.silent }).css)

describe('ルーズリーフ選択の適用範囲', () => {
  it('公開ページは記事ごとの用紙を固定し、読者側の選択や保存を使わない', () => {
    expect(page).toMatch(/class="article-notebook"\s+:data-paper="[^"]*articleData\.paper_condition[^"]*"/)
    expect(page).not.toMatch(/RoArticleNotebook|RoPaperPicker|ro-paper-condition/)
    const writer = readFileSync('app/pages/ro/tool/article-writer/index.vue', 'utf8')
    expect(writer).toContain('<RoPaperPicker v-model="draft.paperCondition"')
    expect(writer).toContain(':paper-condition="draft.paperCondition"')
  })

  it('プレビューでも公開記事と同じよれ・涙の跡・かすれを描く', () => {
    const preview = compile('app/assets/css/article-writer.scss', { logger: Logger.silent }).css
    for (const asset of ['ro-tear-stains.svg', 'ro-paper-wrinkles.svg', 'ro-dry-ink.svg']) {
      expect(preview.includes(asset)).toBe(true)
    }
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
