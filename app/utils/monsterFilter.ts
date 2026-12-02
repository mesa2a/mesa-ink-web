import type { MonsterEntry } from '~/data/monster-map/types'
import { normalizeSearchText } from '~/utils/searchText'

export type SortKey = 'jname' | 'level' | 'hp' | 'atk' | 'matk' | 'def' | 'mdef' | 'baseExp' | 'jobExp' | 'flee95' | 'hit100'
export type SortOrder = 'asc' | 'desc'

export type MonsterFilterCriteria = {
  query: string
  drop: string
  dropExact: boolean
  map: string
  element: string
  race: string
  size: string
  type: string
}

type DropMatcher = (name: string) => boolean

/** ドロップ名の照合関数（検索語が空なら null） */
function dropMatcher(drop: string, exact: boolean): DropMatcher | null {
  const dq = normalizeSearchText(drop)
  if (!dq) return null
  return exact
    ? (name: string) => normalizeSearchText(name) === dq
    : (name: string) => normalizeSearchText(name).includes(dq)
}

/** 通常ドロップ・MVPドロップから検索語に一致する最初のドロップを返す */
export function findMonsterDrop(monster: MonsterEntry, drop: string, exact: boolean) {
  const match = dropMatcher(drop, exact)
  if (!match) return null
  return monster.drops.find(d => match(d.name))
    || monster.mvpDrops.find(d => match(d.name))
    || null
}

/** 検索語・ドロップ・マップ・属性/種族/サイズ/種類でモンスターを絞り込む */
export function filterMonsters(data: MonsterEntry[], criteria: MonsterFilterCriteria) {
  const q = normalizeSearchText(criteria.query)
  const matchDrop = dropMatcher(criteria.drop, criteria.dropExact)
  const mq = criteria.map.trim() ? normalizeSearchText(criteria.map) : ''

  return data.filter((m) => {
    // テキスト検索: 日本語名・英名・サブ名
    if (q) {
      const searchable = normalizeSearchText([m.jname, m.name, m.subjname || ''].join(' '))
      if (!searchable.includes(q)) return false
    }
    // ドロップアイテム検索
    if (matchDrop) {
      const hasItem = m.drops.some(d => matchDrop(d.name)) || m.mvpDrops.some(d => matchDrop(d.name))
      if (!hasItem) return false
    }
    // マップフィルタ
    if (mq) {
      const hasMap = m.maps.some(map => normalizeSearchText(map.mapName).includes(mq))
      if (!hasMap) return false
    }
    if (criteria.element && !m.element.startsWith(criteria.element)) return false
    if (criteria.race && m.race !== criteria.race) return false
    if (criteria.size && m.size !== criteria.size) return false
    if (criteria.type && m.type !== criteria.type) return false
    return true
  })
}

/** 欠損値(NaN/undefined)を 0 として扱い、ソート結果が不定にならないようにする */
function numericValue(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/** 指定キー・順序でソートした新しい配列を返す（名前は日本語ロケール比較） */
export function sortMonsters(list: MonsterEntry[], key: SortKey, order: SortOrder) {
  const dir = order === 'asc' ? 1 : -1
  return [...list].sort((a, b) => {
    if (key === 'jname') {
      return dir * a.jname.localeCompare(b.jname, 'ja')
    }
    return dir * (numericValue(a[key]) - numericValue(b[key]))
  })
}
