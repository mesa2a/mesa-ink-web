import { describe, expect, it } from 'vitest'
import { createRatorioUrl, type RatorioBuildSlotInput, type RatorioIdMap } from '../../app/utils/ratorioUrl'

const idMap: RatorioIdMap = {
  generatedAt: '2026-01-01',
  source: 'test',
  items: { '双刃剣': 1001, '守護の兜': 1002 },
  cards: { 'ポリンカード': 2001, 'マミーカード': 2002, 'A': 2003, 'B': 2004, 'C': 2005, 'D': 2006, 'E': 2007 },
  enchants: { 'ATK+10': 3001 },
}

function slot(overrides: Partial<RatorioBuildSlotInput>): RatorioBuildSlotInput {
  return {
    slotKey: 'weapon',
    slotLabel: '武器',
    equipName: '双刃剣',
    cards: [],
    enchants: [],
    transcendStage: 0,
    ...overrides,
  }
}

describe('createRatorioUrl', () => {
  it('idMap が null なら空の結果を返す', () => {
    const result = createRatorioUrl([slot({})], null)
    expect(result).toEqual({ url: '', reflectedCount: 0, unmappedItems: [], unmappedCards: [], unmappedEnchants: [] })
  })

  it('マッピング済み装備で URL を生成し反映数を返す', () => {
    const result = createRatorioUrl([slot({})], idMap)
    expect(result.url).toContain('roratorio-hub.github.io')
    expect(result.reflectedCount).toBe(1)
    expect(result.unmappedItems).toEqual([])
  })

  it('未マッピングの装備は unmappedItems に記録し URL に含めない', () => {
    const result = createRatorioUrl([slot({ equipName: '存在しない装備' })], idMap)
    expect(result.url).toBe('')
    expect(result.reflectedCount).toBe(0)
    expect(result.unmappedItems).toEqual(['武器: 存在しない装備'])
  })

  it('未マッピングのカードは unmappedCards に記録する', () => {
    const result = createRatorioUrl([slot({ cards: ['未知カード'] })], idMap)
    expect(result.unmappedCards).toEqual(['武器: 未知カード'])
    // 装備自体はマッピング済みなので反映はされる
    expect(result.reflectedCount).toBe(1)
  })

  it('カード＋エンチャントが4枠を超えたら超過分を記録する', () => {
    const result = createRatorioUrl([
      slot({ cards: ['A', 'B', 'C', 'D'], enchants: ['ATK+10'] }),
    ], idMap)
    // 4枠埋まった後の ATK+10 は超過
    expect(result.unmappedEnchants.some(m => m.includes('超過'))).toBe(true)
  })

  it('無視対象のエンチャント（付与なし）はスキップし未マッピング扱いしない', () => {
    const result = createRatorioUrl([slot({ enchants: ['付与なし'] })], idMap)
    expect(result.unmappedEnchants).toEqual([])
    expect(result.reflectedCount).toBe(1)
  })

  it('「カード」接尾辞を除いた名前でもカードを解決する', () => {
    const map: RatorioIdMap = { ...idMap, cards: { 'ポリン': 2001 } }
    const result = createRatorioUrl([slot({ cards: ['ポリンカード'] })], map)
    expect(result.unmappedCards).toEqual([])
  })

  it('装備が1つもマッピングされなければ URL は空だが未マッピングは返す', () => {
    const result = createRatorioUrl([slot({ equipName: 'なし', slotKey: 'weapon' })], idMap)
    expect(result.url).toBe('')
    expect(result.unmappedItems.length).toBe(1)
  })
})
