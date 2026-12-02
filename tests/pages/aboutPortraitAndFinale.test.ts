import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const source = readFileSync('app/pages/about.vue', 'utf8')

describe('about character portrait framing', () => {
  // 正方形のキャラ素材がカードの端までべったり貼り付き、頭が枠ギリギリで
  // 「変」に見えていた。角丸の白枠つきフレームとして余白を持って収める契約。
  it('frames the portrait art as a rounded inset picture', () => {
    const block = source.match(/\.about-character-tile__portrait img \{[^}]*\}/)?.[0] ?? ''

    expect(block).toContain('object-fit: cover')
    expect(block).toContain('border-radius')
    expect(block).not.toContain('object-position: center bottom')
  })

  it('gives the portrait frame even padding on all sides', () => {
    const block = source.match(/\.about-character-tile__portrait \{[^}]*\}/)?.[0] ?? ''

    expect(block).toMatch(/padding: 0\.9rem;/)
  })
})

describe('about finale heading line break', () => {
  // モバイルで「少／しずつ」と語の途中で折れていたため、
  // 読点の位置にモバイル専用の改行を入れる契約。
  it('breaks the heading at the comma on mobile only', () => {
    expect(source).toContain('「わかった」を、<br class="about-finale__br">少しずつ増やそう。')
    expect(source).toMatch(/\.about-finale__br \{\s*display: none;/)
    expect(source).toMatch(/@media \(max-width: 640px\) \{[\s\S]*?\.about-finale__br \{\s*display: inline;/)
  })
})
