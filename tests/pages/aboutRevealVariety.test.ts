import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const source = readFileSync('app/pages/about.vue', 'utf8')

// 全ブロックが同じフェードアップだと単調なので、
// セクションごとに性格の違う登場アニメーションを割り当てる契約。
describe('about reveal variety', () => {
  it('defines distinct entrance keyframes per section character', () => {
    expect(source).toMatch(/@keyframes about-deal-in/)
    expect(source).toMatch(/@keyframes about-flip-in/)
    expect(source).toMatch(/@keyframes about-pop-bounce/)
    expect(source).toMatch(/@keyframes about-kicker-fade/)
    expect(source).not.toMatch(/@keyframes about-kicker-pop/)
  })

  it('slides news cards in from alternating sides', () => {
    expect(source).toMatch(/about-news-list\.is-revealed > \*:nth-child\(odd\)[\s\S]*?about-slide-from-left/)
    expect(source).toMatch(/about-news-list\.is-revealed > \*:nth-child\(even\)[\s\S]*?about-slide-from-right/)
  })

  it('brings the two characters in from opposite sides', () => {
    expect(source).toMatch(/about-character-list\.is-revealed > \*:first-child[\s\S]*?about-slide-from-left/)
    expect(source).toMatch(/about-character-list\.is-revealed > \*:last-child[\s\S]*?about-slide-from-right/)
  })

  it('assigns deal-in / flip-in / pop-bounce to their sections', () => {
    expect(source).toMatch(/about-information-links\.is-revealed > \*[\s\S]*?about-deal-in/)
    expect(source).toMatch(/about-feature-grid\.is-revealed > \*[\s\S]*?about-flip-in/)
    expect(source).toMatch(/about-course-grid\.is-revealed > \*[\s\S]*?about-pop-bounce/)
    expect(source).toMatch(/about-roadmap-board\.is-revealed > \*[\s\S]*?about-slide-from-left/)
  })

  it('fades the section kicker label in quietly, keeping it stacked above the heading', () => {
    expect(source).toMatch(/about-section-title\.is-revealed (> )?span[\s\S]*?about-kicker-fade/)
    // display上書きで縦並び（span=block）を壊さないこと
    expect(source).not.toMatch(/about-section-title\.is-revealed (> )?span\s*{[^}]*display: inline-block/)
  })
})
