import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

// サイトの2本柱「調べる（IT用語）／読む（名前の由来）」を
// トップの導線で明示する契約。
describe('two-lane navigation', () => {
  it('offers both lanes from the home hero', () => {
    const hero = read('app/components/HomeHeroSection.vue')

    expect(hero).toContain('IT用語を調べる')
    expect(hero).toContain('名前の由来を読む')
    expect(hero).toContain('to="/article/name-origin/"')
  })
})
