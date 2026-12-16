import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { compile, Logger } from 'sass'
import { describe, expect, it } from 'vitest'

const article = postcss.parse(compile('app/assets/css/ro-article.scss', { logger: Logger.silent }).css)
const polish = postcss.parse(readFileSync('app/assets/css/game-polish.css', 'utf8'))

describe('RO記事の写真・付箋・関連記事', () => {
  it('IT記事の登場演出用スタイルが残ってもタイトルと付箋の端を隠さない', () => {
    const title = new Map<string, string>()
    const frame = new Map<string, string>()
    article.walkRules(rule => {
      if (rule.parent?.type !== 'root') return
      if (rule.selector === 'main .article #eyecatch.article-desk-hero .article-title') {
        rule.walkDecls(decl => { title.set(decl.prop, decl.value) })
      }
      if (rule.selector === '.game-wrapper main .article') {
        rule.walkDecls(decl => { frame.set(decl.prop, decl.value) })
      }
    })
    expect(title.get('opacity')).toBe('1')
    expect(title.get('min-height')).toBe('0')
    expect(title.get('box-shadow')).toBe('none')
    expect(frame.get('overflow-x')).toBe('visible')
  })

  it('PCの目次はカードの上端をまたぐテープを切り取らない', () => {
    const toc = postcss.parse(compile('app/assets/css/sidetoc.scss', { logger: Logger.silent }).css)
    const card = new Map<string, string>()
    toc.walkRules(rule => {
      if (rule.selector !== '.sidetoc' || rule.parent?.type !== 'root') return
      rule.walkDecls(decl => { card.set(decl.prop, decl.value) })
    })
    expect(card.get('overflow')).toBe('visible')
    expect(card.get('contain') ?? '').not.toMatch(/paint|strict|content/)
  })

  it('本文写真の枠とスマホ用の中央寄せを会話アイコンに適用しない', () => {
    const main = document.createElement('main')
    main.innerHTML = `
      <article class="article"><div class="content_doc article-paper">
        <ul><li>
          <img alt="写真">
          <div class="ro-balloon"><span class="ro-balloon-icon"><img alt="se"></span></div>
        </li></ul>
      </div></article>`
    const photo = main.querySelector('img[alt="写真"]')!
    const avatar = main.querySelector('img[alt="se"]')!
    const photoRules: string[] = []
    article.walkRules(/\bimg\b/, rule => {
      if (photo.matches(rule.selector)) photoRules.push(rule.selector)
    })
    expect(photoRules.length).toBeGreaterThan(0)
    expect(photoRules.filter(selector => avatar.matches(selector))).toEqual([])
  })

  it('タブレットでは付箋の張り出しを写真右側の余白内に収める', () => {
    let right = ''
    article.walkAtRules('media', media => {
      if (!media.params.includes('min-width: 769px') || !media.params.includes('max-width: 1023px')) return
      media.walkRules(/\.polaroid-tag-note$/, rule => {
        rule.walkDecls('right', decl => { right = decl.value })
      })
    })
    // 769px幅で写真右端から画面端まで約54px。傾きと影のため余白を残す。
    expect(right).toMatch(/^-[\d.]+rem$/)
    expect(parseFloat(right)).toBeGreaterThanOrEqual(-3)
  })

  it('関連記事の行数制限を保ち、タイトルの高さは折り返しに合わせる', () => {
    const styles = new Map<string, string>()
    polish.walkRules(/\.related-card \.card-title/, rule => {
      rule.walkDecls(decl => { styles.set(decl.prop, decl.value) })
    })
    expect(styles.get('-webkit-line-clamp')).toBe('3')
    expect(styles.get('height')).toBe('auto')
  })
})
