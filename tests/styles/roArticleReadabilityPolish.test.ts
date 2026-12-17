import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8')

describe('RO記事の長文可読性（タイポグラフィ・背景ノイズ抑制・階層コントラスト）', () => {
  it('本文の行長・文字色・字間・強調(strong)を長文向けに設定する', () => {
    const roArticle = read('app/assets/css/ro-article.scss')
    const polish = read('app/assets/css/game-polish.css')

    expect(roArticle).toMatch(/\.game-wrapper main \.article \.article-paper > div\s*\{[\s\S]*?max-width:\s*40rem;/)
    expect(roArticle).toMatch(/main \.article \.article-paper > div\s*\{[\s\S]*?color:\s*#2f2629;/)
    expect(roArticle + polish).toContain('letter-spacing: 0.025em')
    expect(roArticle + polish).toMatch(/\.article-paper strong\s*\{[\s\S]*?color:\s*#20191c;/)
  })

  it('ルーズリーフの横罫線・シワ・本文インクかすれを抑え、紙の質感を保ちつつ文字をくっきりさせる', () => {
    const roPaper = read('app/assets/css/_ro-paper.scss')
    const wrinkles = read('app/assets/css/ro-paper-wrinkles.svg')

    expect(roPaper).toContain('rgba(81, 137, 162, .085)')
    expect(roPaper).toContain('--ink-floor: .92;')
    expect(roPaper).toContain('--ink-floor: .95;')
    expect(wrinkles).toContain('stop-opacity=".09"')
  })

  it('タイトルと見出しは Yusei Magic の疑似太字を防ぎ、明確なサイズ階層と視認性の高いリストマーカー色を持つ', () => {
    const roArticle = read('app/assets/css/ro-article.scss')
    const gameLayout = read('app/layouts/game.vue')

    expect(roArticle).toMatch(/#eyecatch\.article-desk-hero \.article-title\s*\{[\s\S]*?font-weight:\s*400\s*!important;[\s\S]*?font-synthesis-weight:\s*none;/)
    expect(roArticle).toMatch(/main \.article \.article-paper h2\s*\{[\s\S]*?font-size:\s*clamp\(1\.22rem[\s\S]*?font-weight:\s*400;[\s\S]*?font-synthesis-weight:\s*none;/)
    expect(roArticle).toMatch(/main \.article \.article-paper h3\s*\{[\s\S]*?font-size:\s*clamp\(1\.06rem[\s\S]*?font-weight:\s*400;[\s\S]*?font-synthesis-weight:\s*none;/)
    expect(gameLayout).not.toMatch(/\.game-wrapper \.content_doc ul li::before\s*\{[^}]*#f6a8c0/)
  })

  it('目次カードと書き手カードはテキストの滲みを防ぐため本体を回転させず、見出しの疑似太字も防ぐ', () => {
    const sideTocStyles = read('app/assets/css/sidetoc.scss')
    const roArticle = read('app/assets/css/ro-article.scss')
    const authorCard = read('app/components/ro/RoAuthorCard.vue')

    expect(sideTocStyles).not.toContain('rotate(0.25deg)')
    expect(roArticle).not.toContain('rotate(0.2deg)')
    expect(authorCard).not.toContain('rotate(-0.25deg)')
    expect(sideTocStyles).toMatch(/\.sidetoc-header \.toc-title[\s\S]*?h3\s*\{[\s\S]*?font-weight:\s*400;[\s\S]*?font-synthesis-weight:\s*none;/)
    expect(sideTocStyles).not.toMatch(/\.sidetoc-header \.reading-time\s*\{[^}]*Yusei Magic/)
  })
})
