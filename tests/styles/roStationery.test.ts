import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { compile, Logger } from 'sass'
import { describe, expect, it } from 'vitest'

const styles = postcss.parse([
  compile('app/assets/css/ro-article.scss', { logger: Logger.silent }).css,
  readFileSync('app/assets/css/game-polish.css', 'utf8'),
].join('\n'))

function decoration(selector: string, mobile = false) {
  const result = new Map<string, string>()
  styles.walkRules(rule => {
    if (!rule.selectors.some(s => s.endsWith(selector))) return
    const media = rule.parent
    if (media?.type === 'atrule' && !(mobile && media.params === '(max-width: 768px)')) return
    rule.walkDecls(decl => { result.set(decl.prop, decl.value) })
  })
  return result
}

describe('RO記事のルーズリーフと付箋', () => {
  it.each([false, true])('本文を切り抜かず、用紙だけに罫線と丸い穴を描く（スマホ %s）', mobile => {
    const sheet = decoration('.article-notebook::before', mobile)
    expect(sheet.get('display')).not.toBe('none')
    expect(sheet.get('background')).toContain('repeating-linear-gradient')
    expect(sheet.get('mask-image')).toContain('radial-gradient')
    expect(sheet.get('mask-repeat')).toBe(mobile ? 'round no-repeat' : 'no-repeat round')
    expect(sheet.get('pointer-events')).toBe('none')
    expect(decoration('.article-notebook', mobile).has('mask-image')).toBe(false)
  })

  it('紙と切り口は同じ間隔で並び、以前のリング画像を読み込まない', () => {
    const sheet = decoration('.article-notebook::before')
    const edge = decoration('.article-notebook::after')
    expect(sheet.get('mask-size')).toContain('var(--punch-step)')
    expect(edge.get('background-size')).toContain('var(--punch-step)')
    expect(edge.get('background-image')).toContain('radial-gradient')
    expect(styles.toString()).not.toContain('spiral-ring-strip')
  })

  it.each([false, true])('付箋は紙面と浮き影を文字の背面に分けて表示する（スマホ %s）', mobile => {
    const paper = decoration('.polaroid-tag-label::before', mobile)
    const shadow = decoration('.polaroid-tag-label::after', mobile)
    for (const layer of [paper, shadow]) {
      expect(layer.get('display')).toBe('block')
      expect(layer.get('pointer-events')).toBe('none')
      expect(Number(layer.get('z-index'))).toBeLessThan(0)
    }
    expect(Number(shadow.get('z-index'))).toBeLessThan(Number(paper.get('z-index')))
    expect(paper.get('background')).toContain('var(--index-paper)')
    expect(paper.get('background')).toContain('var(--paper-grain)')
    expect(shadow.get('transform')).toContain('rotate')
  })
})
