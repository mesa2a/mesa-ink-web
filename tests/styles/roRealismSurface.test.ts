import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8')

describe('ROセクション全体のリアル志向（実物の机・紙・写真・マステ・付箋・インク）', () => {
  it('layouts/game.vue の机サーフェスから水玉模様を廃し、共通の紙繊維テクスチャとリアルなポラロイド＋ちぎりマステを使う', () => {
    const gameLayout = read('app/layouts/game.vue')

    expect(gameLayout).toContain('--paper-grain:')
    expect(gameLayout).toContain('ro-paper-grain.svg')
    expect(gameLayout).not.toContain('rgba(247, 155, 180, 0.12) 2px')

    // ポラロイド記事カードが紙繊維と紙厚エッジを持つこと
    expect(gameLayout).toMatch(/\.game-wrapper \.postlistmode\s*\{[\s\S]*?var\(--paper-grain\)/)
    expect(gameLayout).toContain('#c7c3b8')

    // 記事カードのマステが破線ではなく、ちぎった clip-path と紙繊維を持つこと
    const cardTape = gameLayout.match(/\.game-wrapper \.postlistmode::before\s*\{[\s\S]*?\}/)?.[0] ?? ''
    expect(cardTape).toContain('var(--paper-grain)')
    expect(cardTape).toContain('clip-path: polygon(')
    expect(cardTape).not.toContain('dashed')
  })

  it('GameHeader と GameFooter がピンクのドット線を廃し、紙繊維を使った上質紙・奥付調の質感を持つ', () => {
    const header = read('app/components/GameHeader.vue')
    const footer = read('app/components/GameFooter.vue')

    expect(header).not.toContain('border-bottom: 2px dotted #ffd9e2')
    expect(header).toContain('var(--paper-grain)')
    expect(header).not.toMatch(/\.header-nav-link\s*\{[^}]*border-radius:\s*999px/)

    expect(footer).not.toContain('border-top: 2px dotted #ffd9e2')
    expect(footer).not.toContain('background-color: #fff2f5')
    expect(footer).toContain('var(--paper-grain)')
  })

  it('ROトップが机の質感を透過させ、表紙ボード・紙片ボタン・ゴム印スタンプ件数で統一される（ヒーロー画像にマステを載せない）', () => {
    const roHome = read('app/pages/ro/index.vue')

    expect(roHome).toMatch(/\.game-top-page\s*\{[^}]*background-color:\s*transparent;/)
    expect(roHome).toContain('var(--paper-grain)')
    expect(roHome).not.toContain('clip-path: polygon(')
    expect(roHome).toMatch(/\.home-articles-count\s*\{[\s\S]*?mix-blend-mode:\s*multiply;/)
    expect(roHome).not.toMatch(/\.desk-shortcuts\.is-articles-only a\.desk-shortcut-primary\s*\{[^}]*border-radius:\s*999px/)
    expect(roHome).not.toMatch(/\.home-articles-count\s*\{[^}]*border-radius:\s*999px/)
  })

  it('RoArticleList と game-polish.css のタグフィルターが丸ピルではなく紙片・付箋の質感を持つ', () => {
    const articleList = read('app/components/ro/RoArticleList.vue')
    const polish = read('app/assets/css/game-polish.css')

    expect(articleList + polish).toMatch(/\[data-testid="filter-tag"\][\s\S]*?var\(--paper-grain\)/)
    expect(articleList).not.toMatch(/\.tag-chip\s*\{[^}]*border-radius:\s*9999px/)
  })

  it('ROアバウトページ（/ro/about）が机の上の案内状・ルーズリーフ紙面として表現される', () => {
    const roAbout = read('app/pages/ro/about.vue')

    expect(roAbout).toContain('about-sheet')
    expect(roAbout).toMatch(/\.about-page\s*\{[^}]*background:\s*transparent;/)
    expect(roAbout).toContain('var(--paper-grain)')
    expect(roAbout).toContain('clip-path: polygon(')
    expect(roAbout).toContain('#c7c3b8')
  })

  it('RoMobileFixedMenu が厚手の生成り紙とセピア系インク枠で机上の紙盤に馴染む', () => {
    const mobileMenu = read('app/components/ro/RoMobileFixedMenu.vue')

    expect(mobileMenu).not.toContain('rgba(185, 68, 102, 0.22)')
    expect(mobileMenu).toContain('rgba(122, 92, 72,')
  })

  it('RO記事ページの .main-container がIT記事側の白背景漏れを防いで机背景を透かし、本文インク濃度と可読性を保つ', () => {
    const gameLayout = read('app/layouts/game.vue')
    const roArticle = read('app/assets/css/ro-article.scss')
    const roPaper = read('app/assets/css/_ro-paper.scss')

    expect(gameLayout).toMatch(/\.game-wrapper \.main-container\s*\{[\s\S]*?background:\s*transparent/)
    expect(roArticle).toMatch(/\.game-wrapper \.main-container\s*\{[\s\S]*?background:\s*transparent/)
    expect(roArticle).toMatch(/main \.article \.article-paper > div\s*\{[\s\S]*?color:\s*#2f2629;/)
    expect(roPaper).toContain('--ink-floor: .92;')
    expect(roPaper).toContain('--ink-floor: .95;')
  })
})
