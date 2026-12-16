import { readFileSync } from 'node:fs'
import { compile, Logger } from 'sass'
import postcss from 'postcss'
import { expect, it } from 'vitest'

it('狭いプレビューは公開記事用の画像の横移動を避け、画像と表を紙幅に収める', () => {
  const preview = readFileSync('app/components/ro/ArticleWriterPreview.vue', 'utf8')
  expect(preview).not.toContain('draft-preview-content content_doc')
  const css = postcss.parse(compile('app/assets/css/article-writer.scss', { logger: Logger.silent }).css)
  const image = new Map<string, string>()
  const table = new Map<string, string>()
  css.walkRules(rule => {
    if (rule.selectors.includes('.draft-preview-content img')) {
      rule.walkDecls(d => { image.set(d.prop, d.value) })
    }
    if (rule.selectors.includes('.draft-preview-content .article-table-block')) {
      rule.walkDecls(d => { table.set(d.prop, d.value) })
    }
  })
  expect(image.get('max-width')).toBe('100%')
  expect(table.get('overflow-x')).toBe('auto')
})
