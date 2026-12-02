import type { MapEntry } from '~/data/monster-map/types'
import { normalizeSearchText } from '~/utils/searchText'

export type MapSortKey = 'mapName' | 'totalSpawn' | 'totalBaseExp' | 'totalJobExp' | 'monsterCount'
export type MapSortOrder = 'asc' | 'desc'

/** マップ名・ファイル名・出現モンスター名で絞り込む（モンスター検索と同じ正規化を使用） */
export function filterMaps(data: MapEntry[], query: string) {
  const q = normalizeSearchText(query)
  if (!q) return data
  return data.filter((m) => {
    if (normalizeSearchText(m.mapName).includes(q)) return true
    if (normalizeSearchText(m.mapFile).includes(q)) return true
    return m.monsters.some(mon => normalizeSearchText(mon.jname).includes(q))
  })
}

/** 欠損値を末尾に固定するための数値正規化（NaN/undefined を安全に扱う） */
function numericValue(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/** 指定キー・順序でソートした新しい配列を返す */
export function sortMaps(list: MapEntry[], key: MapSortKey, order: MapSortOrder) {
  const dir = order === 'asc' ? 1 : -1
  return [...list].sort((a, b) => {
    if (key === 'mapName') return dir * a.mapName.localeCompare(b.mapName, 'ja')
    if (key === 'monsterCount') return dir * (a.monsters.length - b.monsters.length)
    return dir * (numericValue(a[key]) - numericValue(b[key]))
  })
}
