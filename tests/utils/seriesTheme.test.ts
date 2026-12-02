import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  labelMap,
  descriptionMap,
  seriesOrder,
  seriesPathMap,
  seriesThemeMap,
  getSeriesFromPath,
} from '../../app/utils/courseTitle'

// 2026-11 改装（第2版）: 4つの連載を、色と動くイラスト（モチーフ）で見分ける。
// 漢字1字の印はやめた。連載ごとの動詞・数え方・色・モチーフは utils/courseTitle.js だけに置く。
describe('series theme', () => {
  it('lists the four series in one fixed order', () => {
    expect(seriesOrder).toEqual(['it-term', 'name-origin', 'security-incident', 'motion'])
  })

  it('knows where each series lives', () => {
    expect(seriesPathMap).toEqual({
      'it-term': '/article/it-term/',
      'name-origin': '/article/name-origin/',
      'security-incident': '/article/security-incident/',
      motion: '/motion/',
    })
  })

  it('gives every series a motif, a verb, a counter, three colors and a greeting', () => {
    for (const key of seriesOrder) {
      const theme = seriesThemeMap[key]
      expect(labelMap[key], key).toBeTruthy()
      expect(descriptionMap[key], key).toBeTruthy()
      expect(['bubbles', 'spark', 'shield', 'shapes']).toContain(theme.motif)
      expect(theme.verb, key).toMatch(/[ぁ-ん]$/)
      expect(theme.unit, key).toMatch(/^[一-龠]$/)
      expect(theme.en, key).toMatch(/^[A-Z ]+$/)
      expect(theme.color, key).toMatch(/^#[0-9a-f]{6}$/)
      expect(theme.tint, key).toMatch(/^#[0-9a-f]{6}$/)
      expect(theme.pop, key).toMatch(/^#[0-9a-f]{6}$/)
      expect(['mesa', 'yui2']).toContain(theme.speaker)
      // 吹き出しのルール: 末尾に句点を付けない
      expect(theme.greeting, key).not.toMatch(/。$/)
      expect(theme.greeting.length, key).toBeLessThanOrEqual(40)
    }
  })

  it('no longer stamps the series with a single kanji seal', () => {
    for (const key of seriesOrder) {
      expect(seriesThemeMap[key]).not.toHaveProperty('mark')
    }
    expect(readFileSync('app/utils/courseTitle.ts', 'utf8')).not.toMatch(/mark:\s*'/)
  })

  it('uses a different motif and color for each series', () => {
    const motifs = seriesOrder.map((k) => seriesThemeMap[k].motif)
    const colors = seriesOrder.map((k) => seriesThemeMap[k].color)
    const pops = seriesOrder.map((k) => seriesThemeMap[k].pop)
    expect(new Set(motifs).size).toBe(4)
    expect(new Set(colors).size).toBe(4)
    expect(new Set(pops).size).toBe(4)
  })

  it('keeps the accent colors readable on their own tint (WCAG AA for text)', () => {
    const channel = (v: number) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    }
    const luminance = (hex: string) => {
      const n = parseInt(hex.slice(1), 16)
      return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
    }
    const contrast = (a: string, b: string) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
      return (hi + 0.05) / (lo + 0.05)
    }
    for (const key of seriesOrder) {
      const { color, tint } = seriesThemeMap[key]
      expect(contrast(color, tint), key).toBeGreaterThanOrEqual(4.5)
      expect(contrast('#ffffff', color), key).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('writes Mesania without the old negative and keeps Yui soft', () => {
    for (const key of seriesOrder) {
      const { speaker, greeting } = seriesThemeMap[key]
      if (speaker === 'mesa') {
        expect(greeting, key).toMatch(/じゃ|ぞ|のう/)
        expect(greeting, key).not.toMatch(/ぬ$|ぬ、|かもしれん|わからん/)
      } else {
        expect(greeting, key).toMatch(/ね$|よね$|かな$|なあ$|の$/)
      }
    }
  })

  it('finds the series from an article path', () => {
    expect(getSeriesFromPath('/article/it-term/cloud')).toBe('it-term')
    expect(getSeriesFromPath('/article/name-origin/bluetooth-origin/')).toBe('name-origin')
    expect(getSeriesFromPath('/article/security-incident/order-tampering-stripe')).toBe('security-incident')
    expect(getSeriesFromPath('/motion/hero/')).toBe('motion')
    expect(getSeriesFromPath('/about')).toBe(null)
    expect(getSeriesFromPath(undefined)).toBe(null)
  })

  it('no longer points at placeholder images under blog/test', () => {
    const source = readFileSync('app/utils/courseTitle.ts', 'utf8')
    expect(source).not.toContain('blog/test/')
    expect(source).not.toContain('export const bgMap')
    expect(source).not.toContain('export const thumbnailMap')
  })
})
