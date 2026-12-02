import { describe, it, expect } from 'vitest'
import type { MapEntry } from '~/data/monster-map/types'
import { filterMaps, sortMaps } from '~/utils/mapFilter'

function mapEntry(over: Partial<MapEntry> = {}): MapEntry {
  return {
    mapFile: 'prt_fild08',
    mapName: 'プロンテラ南',
    monsters: [{ jname: 'ポリン' }] as any,
    totalSpawn: 10,
    totalBaseExp: 100,
    totalJobExp: 50,
    ...over,
  } as MapEntry
}

describe('filterMaps', () => {
  const data = [
    mapEntry({ mapFile: 'prt_fild08', mapName: 'プロンテラ南', monsters: [{ jname: 'ポリン' }] as any }),
    mapEntry({ mapFile: 'gef_fild00', mapName: 'ゲフェン', monsters: [{ jname: 'フェオ' }] as any }),
  ]

  it('空クエリは全件（同一参照を返す）', () => {
    expect(filterMaps(data, '')).toBe(data)
  })

  it('マップ名・ファイル名・モンスター名で絞り込む', () => {
    expect(filterMaps(data, 'プロンテラ').map(m => m.mapFile)).toEqual(['prt_fild08'])
    expect(filterMaps(data, 'gef_fild').map(m => m.mapFile)).toEqual(['gef_fild00'])
    expect(filterMaps(data, 'フェオ').map(m => m.mapFile)).toEqual(['gef_fild00'])
  })
})

describe('sortMaps', () => {
  const data = [
    mapEntry({ mapName: 'い', totalSpawn: 5, monsters: [{ jname: 'a' }, { jname: 'b' }] as any }),
    mapEntry({ mapName: 'あ', totalSpawn: 20, monsters: [{ jname: 'a' }] as any }),
  ]

  it('数値キーで昇順/降順に並ぶ', () => {
    expect(sortMaps(data, 'totalSpawn', 'asc').map(m => m.totalSpawn)).toEqual([5, 20])
    expect(sortMaps(data, 'totalSpawn', 'desc').map(m => m.totalSpawn)).toEqual([20, 5])
  })

  it('monsterCountはmonsters.lengthで並ぶ', () => {
    expect(sortMaps(data, 'monsterCount', 'desc').map(m => m.monsters.length)).toEqual([2, 1])
  })

  it('マップ名は日本語ロケールで並ぶ', () => {
    expect(sortMaps(data, 'mapName', 'asc').map(m => m.mapName)).toEqual(['あ', 'い'])
  })

  it('元配列を破壊しない（空クエリ時のソースsort破壊を防ぐ）', () => {
    const copy = [...data]
    sortMaps(data, 'totalSpawn', 'asc')
    expect(data).toEqual(copy)
  })
})
