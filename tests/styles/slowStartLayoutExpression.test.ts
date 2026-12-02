import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('slow-start inspired layout expression', () => {
  it('keeps the home hero as one visual scene instead of splitting image and copy', () => {
    const homeHero = read('app/components/HomeHeroSection.vue')

    // 2026-11-12: 表示速度のため、絵は css の背景ではなく img にした
    expect(homeHero).toContain('object-fit: cover')
    expect(homeHero).toContain('align-items: center')
    expect(homeHero).not.toContain('background-size: auto 58%')
    expect(homeHero).not.toContain('align-items: flex-end')
  })

  // 2026-11-12: 影と動きを解禁。カードは乗せると持ち上がる
  it('lifts article cards on hover', () => {
    const articleList = read('app/components/ArticleList.vue')

    expect(articleList).toContain('transform: translateY(-4px)')
  })
})
