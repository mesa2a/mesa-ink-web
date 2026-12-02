import { describe, it, expect } from 'vitest'
import type { MonsterEntry } from '~/data/monster-map/types'
import { filterMonsters, findMonsterDrop, sortMonsters, type MonsterFilterCriteria } from '~/utils/monsterFilter'

function monster(over: Partial<MonsterEntry> = {}): MonsterEntry {
  return {
    name: 'Poring',
    jname: 'ポリン',
    subjname: null,
    level: 1,
    hp: 50,
    baseExp: 2,
    jobExp: 1,
    element: '水1',
    race: '植物',
    size: '小',
    type: '通常',
    atk: 7,
    matk: 0,
    def: 0,
    mdef: 5,
    flee95: 10,
    hit100: 5,
    drops: [{ name: 'ジェリピース', rate: 5000 }],
    mvpDrops: [],
    maps: [{ mapName: 'prt_fild08', spawn: 10 }],
    ...over,
  } as MonsterEntry
}

const emptyCriteria: MonsterFilterCriteria = {
  query: '', drop: '', dropExact: false, map: '', element: '', race: '', size: '', type: '',
}

describe('filterMonsters', () => {
  const data = [
    monster({ name: 'Poring', jname: 'ポリン', element: '水1', race: '植物', size: '小' }),
    monster({ name: 'Fabre', jname: 'フェオ', element: '地1', race: '虫', size: '小', drops: [{ name: 'やわらかい毛', itemId: 1, rate: 9000 }] }),
  ]

  it('名前検索（日本語/英名）でフィルタ', () => {
    expect(filterMonsters(data, { ...emptyCriteria, query: 'ポリン' }).map(m => m.name)).toEqual(['Poring'])
    expect(filterMonsters(data, { ...emptyCriteria, query: 'fabre' }).map(m => m.name)).toEqual(['Fabre'])
  })

  it('全角＆を含む検索でも正規化して一致する', () => {
    const amp = [monster({ name: 'A&B', jname: 'エーアンドビー' })]
    expect(filterMonsters(amp, { ...emptyCriteria, query: 'a＆b' })).toHaveLength(1)
  })

  it('ドロップ部分一致と完全一致を切り替えられる', () => {
    expect(filterMonsters(data, { ...emptyCriteria, drop: 'やわ' }).map(m => m.name)).toEqual(['Fabre'])
    expect(filterMonsters(data, { ...emptyCriteria, drop: 'やわ', dropExact: true })).toHaveLength(0)
    expect(filterMonsters(data, { ...emptyCriteria, drop: 'やわらかい毛', dropExact: true })).toHaveLength(1)
  })

  it('属性・種族・サイズで絞り込む', () => {
    expect(filterMonsters(data, { ...emptyCriteria, element: '水' }).map(m => m.name)).toEqual(['Poring'])
    expect(filterMonsters(data, { ...emptyCriteria, race: '虫' }).map(m => m.name)).toEqual(['Fabre'])
    expect(filterMonsters(data, { ...emptyCriteria, size: '小' })).toHaveLength(2)
  })

  it('マップ名で絞り込む', () => {
    const data2 = [monster({ name: 'X', maps: [{ mapName: 'gef_fild00', spawn: 1 }] as any })]
    expect(filterMonsters(data2, { ...emptyCriteria, map: 'gef' })).toHaveLength(1)
    expect(filterMonsters(data2, { ...emptyCriteria, map: 'prt' })).toHaveLength(0)
  })
})

describe('sortMonsters', () => {
  const data = [monster({ jname: 'い', hp: 100 }), monster({ jname: 'あ', hp: 50 })]

  it('数値キーは昇順/降順で並ぶ', () => {
    expect(sortMonsters(data, 'hp', 'asc').map(m => m.hp)).toEqual([50, 100])
    expect(sortMonsters(data, 'hp', 'desc').map(m => m.hp)).toEqual([100, 50])
  })

  it('名前は日本語ロケールで並ぶ', () => {
    expect(sortMonsters(data, 'jname', 'asc').map(m => m.jname)).toEqual(['あ', 'い'])
  })

  it('元配列を破壊しない', () => {
    const copy = [...data]
    sortMonsters(data, 'hp', 'asc')
    expect(data).toEqual(copy)
  })
})

describe('findMonsterDrop', () => {
  it('通常ドロップとMVPドロップの両方を探す', () => {
    const m = monster({ drops: [{ name: '通常品', itemId: 1, rate: 100 }], mvpDrops: [{ name: 'MVP品', itemId: 2, rate: 50 }] })
    expect(findMonsterDrop(m, '通常', false)?.name).toBe('通常品')
    expect(findMonsterDrop(m, 'MVP', false)?.name).toBe('MVP品')
    expect(findMonsterDrop(m, '無い', false)).toBeNull()
  })

  it('検索語が空ならnull', () => {
    expect(findMonsterDrop(monster(), '', false)).toBeNull()
  })
})
