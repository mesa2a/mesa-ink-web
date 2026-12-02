import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const source = readFileSync('app/pages/about.vue', 'utf8')

// 「セクション単位」の監視だと、背の高いセクションでは上端が見えた瞬間に
// 内部ブロック全部が発火し、下のブロックは画面に入る前にアニメが終わってしまう。
// 各ブロックを個別に監視し、実際に見えたときに動き始める契約。
describe('about reveal timing', () => {
  it('observes each animated block individually instead of whole sections', () => {
    expect(source).toMatch(/const REVEAL_TARGET_SELECTORS/)
    expect(source).toContain("'.about-feature-grid'")
    expect(source).toContain("'.about-character-list'")
    expect(source).toContain("'.about-profile-card'")
  })

  it('keys reveal CSS off the block itself, not the section', () => {
    expect(source).not.toContain('.about-section.is-revealed .about-news-list')
    expect(source).not.toContain('.about-section.is-revealed .about-section-title')
    expect(source).toContain('.about-section .about-news-list.is-revealed')
    expect(source).toContain('.about-section .about-section-title.is-revealed')
  })

  it('no longer references the removed stats grid', () => {
    expect(source).not.toContain('about-stats-grid')
  })
})
