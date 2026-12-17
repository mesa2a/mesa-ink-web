import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8')

describe('ROトップのリアル質感と操作アフォーダンスの両立（1+2+4）', () => {
  it('1. 検索欄は生成り机から浮く真っ白な記入面と凹み影、濃いインク色の虫眼鏡アイコンを持つ', () => {
    const polish = read('app/assets/css/game-polish.css')
    const articleList = read('app/components/ro/RoArticleList.vue')

    expect(polish).toMatch(/#article-search\s*\{[\s\S]*?background:\s*#ffffff;[\s\S]*?inset 0 2px 4px/)
    expect(articleList).toMatch(/\.article-search-icon\s*\{[\s\S]*?color:\s*#7d3548;/)
  })

  it('2. 絞り込みタグはチェック印と下辺の押し込み厚みを持ち、カード内タグはフラットな表示ラベルへ分離する', () => {
    const polish = read('app/assets/css/game-polish.css')
    const gameLayout = read('app/layouts/game.vue')

    expect(polish).toMatch(/\[data-testid="filter-tag"\][\s\S]*?border-bottom-width:\s*2px;/)
    expect(polish).toMatch(/\[data-testid="filter-tag"\]::before\s*\{[\s\S]*?width:\s*13px;[\s\S]*?height:\s*13px;[\s\S]*?border:\s*1px solid/)
    expect(polish).not.toMatch(/\[data-testid="filter-tag"\]:hover\s*\{[^}]*transform:/)
    expect(polish).toMatch(/\[data-testid="filter-tag"\]\[aria-pressed="true"\]::before\s*\{[\s\S]*?content:\s*"✓";/)
    expect(polish).toMatch(/\[data-testid="filter-tag"\]\[aria-pressed="true"\][\s\S]*?transform:\s*translateY\(1px\);/)

    expect(gameLayout).toMatch(/\.game-wrapper \.article-tag\s*\{[\s\S]*?box-shadow:\s*none\s*!important;/)
    expect(gameLayout).toMatch(/\.game-wrapper \.article-tag::before\s*\{[\s\S]*?content:\s*"#";/)
  })

  it('4. ヒーロー副ボタンとヘッダー横断ボタンは白地＋下辺の物理エッジで背景に埋もれない', () => {
    const roHome = read('app/pages/ro/index.vue')
    const header = read('app/components/GameHeader.vue')

    expect(roHome).toMatch(/a\.desk-shortcut-primary\s*\{[\s\S]*?border-bottom:\s*2px solid/)
    expect(roHome).toMatch(/a\.desk-shortcut-secondary\s*\{[\s\S]*?#ffffff[\s\S]*?border-bottom:\s*2px solid/)
    expect(header).toMatch(/\.header-nav-link--cross\s*\{[\s\S]*?#ffffff[\s\S]*?border-bottom:\s*2px solid/)
  })
})
