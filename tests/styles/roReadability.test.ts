import { readFileSync } from 'node:fs'
import { compileString } from 'sass'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(path, 'utf8')

describe('ROの見出しの配色', () => {
  it('共通の選択色より優先して、ROの選択中リンクを白文字のローズ色ボタンにする', () => {
    const scss = read('app/components/GameHeader.vue').split('<style lang="scss" scoped>')[1]!.split('</style>')[0]!
    const css = compileString(scss).css
    // Vue の scoped 属性を加えたとき、共通の .header .head nav > a.router-link-active より強い指定にする。
    const active = css.match(/\.header-nav \.header-nav-link\.router-link-exact-active\s*\{([^}]+)\}/)?.[1] ?? ''
    expect(active).toContain('color: #fff;')
    expect(active).toContain('background-color: var(--color-primary);')
  })

  it('記事の表は薄いピンクの背景に本文の濃い文字色を使う', () => {
    const article = read('app/assets/css/ro-article.scss')
    const header = article.match(/\bth\s*\{([^}]+)\}/)?.[1] ?? ''
    expect(header).toContain('color: var(--color-text);')
    expect(read('app/layouts/game.vue')).toMatch(/\.game-wrapper table\s*\{\s*th\s*\{\s*background-color: #f6a8c0/)
  })
})
