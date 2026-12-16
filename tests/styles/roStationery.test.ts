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

  it('横罫線の印刷範囲は綴じ穴の列を避け、用紙の端に余白を残す', () => {
    const sheet = decoration('.article-notebook::before')
    const ruling = sheet.get('background')?.split('repeating-linear-gradient').pop()
    expect(ruling).toContain('var(--rule-left)')
    expect(ruling).toMatch(/calc\(100% - var\(--rule-left\) - var\(--rule-right\)\)/)
    expect(decoration('.article-notebook').get('--rule-left')).toContain('var(--margin-line)')
    expect(decoration('.article-notebook', true).get('--rule-left')).not.toContain('var(--margin-line)')
  })

  it.each([false, true])('付箋の反りを先端と影に反映し、2枚を異なる角度で貼る（スマホ %s）', mobile => {
    const first = decoration('.polaroid-tag-label', mobile)
    const second = decoration('.polaroid-tag-label:nth-child(2)', mobile)
    expect(first.get('transform')).toContain('rotate')
    expect(second.get('transform')).not.toBe(first.get('transform'))
    expect(first.get('--curl')).toBeDefined()
    expect(second.get('--curl')).toBeDefined()
    expect(second.get('--curl')).not.toBe(first.get('--curl'))
    expect(decoration('.polaroid-tag-label::before', mobile).get('clip-path')).toContain('var(--curl)')
    expect(decoration('.polaroid-tag-label::after', mobile).get('transform')).toContain('var(--curl)')
  })

  it('写真を留めるテープは紙の繊維と不揃いな切り口を持ち、写真の上端に沿って折れる', () => {
    const tape = decoration('.polaroid-tape-top')
    expect(tape.get('background')).toContain('var(--paper-grain)')
    expect(tape.get('clip-path')).toContain('polygon')
    expect(decoration('.polaroid-tape').get('border-left') ?? '').not.toMatch(/dashed/)
    const fold = decoration('.polaroid-tape-top::before')
    expect(fold.get('background')).toContain('gradient')
    expect(fold.get('transform')).toContain('rotate')
  })

  it('写真下端の浮き影は画像や付箋を含むフレームの背後に収める', () => {
    const shadow = decoration('.polaroid-stage::before')
    expect(shadow.get('pointer-events')).toBe('none')
    expect(shadow.get('background')).toContain('radial-gradient')
    expect(shadow.get('width')).toContain('var(--article-reading-width)')
    expect(decoration('.detail-polaroid').get('background')).toContain('var(--paper-grain)')
  })
})
