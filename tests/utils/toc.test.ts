import { describe, it, expect } from 'vitest'
import { buildTocTree, calcScrollProgress, estimateReadingTime, type TocHeading } from '~/utils/toc'

function h(id: string, level: number): TocHeading {
  return { id, text: id, level }
}

describe('buildTocTree', () => {
  it('下位レベルを親にネストする', () => {
    const tree = buildTocTree([h('a', 2), h('b', 3), h('c', 3), h('d', 2)])
    expect(tree.map(t => t.id)).toEqual(['a', 'd'])
    expect(tree[0].children?.map(c => c.id)).toEqual(['b', 'c'])
    expect(tree[1].children).toEqual([])
  })

  it('同レベル・上位レベルでスタックを巻き戻す', () => {
    const tree = buildTocTree([h('a', 3), h('b', 2)])
    // bはaより上位なのでトップレベルに2件並ぶ
    expect(tree.map(t => t.id)).toEqual(['a', 'b'])
  })

  it('深いネスト', () => {
    const tree = buildTocTree([h('a', 1), h('b', 2), h('c', 3)])
    expect(tree[0].children?.[0].id).toBe('b')
    expect(tree[0].children?.[0].children?.[0].id).toBe('c')
  })

  it('空入力は空配列', () => {
    expect(buildTocTree([])).toEqual([])
  })
})

describe('estimateReadingTime', () => {
  it('300文字/分で切り上げ、最低1分', () => {
    expect(estimateReadingTime('')).toBe(1)
    expect(estimateReadingTime('a'.repeat(300))).toBe(1)
    expect(estimateReadingTime('a'.repeat(301))).toBe(2)
    expect(estimateReadingTime('a'.repeat(900))).toBe(3)
  })
})

describe('calcScrollProgress', () => {
  const base = { windowHeight: 100, mainContentEnd: 1100, relatedSectionHeight: 100 }
  // contentHeight=1000, scrollable=900

  it('先頭は0%・末尾は100%', () => {
    expect(calcScrollProgress({ ...base, scrollTop: 0 })).toBe(0)
    expect(calcScrollProgress({ ...base, scrollTop: 900 })).toBe(100)
  })

  it('中間は割合で算出', () => {
    expect(calcScrollProgress({ ...base, scrollTop: 450 })).toBe(50)
  })

  it('スクロール不可ならスクロール有無で0/100', () => {
    const noScroll = { windowHeight: 1000, mainContentEnd: 500, relatedSectionHeight: 0 }
    expect(calcScrollProgress({ ...noScroll, scrollTop: 0 })).toBe(0)
    expect(calcScrollProgress({ ...noScroll, scrollTop: 10 })).toBe(100)
  })

  it('範囲外でも0〜100にクランプ', () => {
    expect(calcScrollProgress({ ...base, scrollTop: 5000 })).toBe(100)
  })
})
