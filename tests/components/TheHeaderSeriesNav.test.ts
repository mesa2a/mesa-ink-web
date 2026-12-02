import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { labelMap } from '../../app/utils/courseTitle'

// ヘッダーのメニューに4つの連載を（仮の名前で）載せる。
// 名前は utils/courseTitle.js の labelMap を唯一の置き場にし、ヘッダーはそこから読む。
const header = readFileSync('app/components/TheHeader.vue', 'utf8')

const series = [
  { key: 'it-term', path: '/article/it-term/' },
  { key: 'name-origin', path: '/article/name-origin/' },
  { key: 'security-incident', path: '/article/security-incident/' },
  { key: 'motion', path: '/motion/' },
]

describe('header series navigation', () => {
  it('defines the series links once, from labelMap', () => {
    expect(header).toContain("from '~/utils/courseTitle'")
    expect(header).toMatch(/const seriesLinks\s*=/)
    for (const s of series) {
      expect(header).toContain(`path: '${s.path}'`)
      expect(header).toContain(`segment: '${s.key}'`)
    }
  })

  it('renders the series in both the desktop nav and the mobile menu', () => {
    const desktop = header.match(/<nav class="flex flex-wrap[\s\S]*?<\/nav>/)?.[0] ?? ''
    const mobile = header.match(/<nav class="mobile-nav-menu"[\s\S]*?<\/nav>/)?.[0] ?? ''

    expect(desktop).toMatch(/v-for="link in seriesLinks"/)
    expect(mobile).toMatch(/v-for="link in seriesLinks"/)
    expect(desktop).toContain('{{ link.label }}')
    expect(mobile).toContain('{{ link.label }}')
    // 既存の項目は残す
    expect(desktop).toContain('to="/about"')
    expect(mobile).toContain('to="/about"')
  })

  it('has a provisional Japanese name for every series', () => {
    for (const s of series) {
      expect(labelMap[s.key as keyof typeof labelMap]).toMatch(/[ぁ-んァ-ン一-龠]/)
    }
  })
})
