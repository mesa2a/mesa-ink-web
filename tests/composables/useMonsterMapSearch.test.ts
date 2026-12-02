import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, ref, toValue, watch } from 'vue'
import type { MonsterEntry } from '../../data/monster-map/types'

describe('useMonsterMapSearch', () => {
  beforeEach(() => {
    ;(globalThis as any).computed = computed
    ;(globalThis as any).ref = ref
    ;(globalThis as any).toValue = toValue
    ;(globalThis as any).watch = watch
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('matches drop names when data contains encoded ampersands', async () => {
    const monsters: MonsterEntry[] = [
      {
        name: 'PAYON_GUARD',
        jname: 'フェイヨン警備兵',
        subjname: null,
        level: 260,
        hp: 1000,
        baseExp: 0,
        jobExp: 0,
        element: '無1',
        race: '人間',
        size: '中',
        type: '一般',
        atk: 1,
        matk: 1,
        def: 1,
        mdef: 1,
        res: 0,
        mres: 0,
        flee95: 0,
        hit100: 0,
        range: 1,
        moveSpeed: 100,
        detectRange: 10,
        chaseRange: 12,
        str: 1,
        agi: 1,
        vit: 1,
        int: 1,
        dex: 1,
        luk: 1,
        trait: '',
        aiPattern: '',
        skills: [],
        drops: [
          {
            name: 'フェイヨン警備兵&amp;フェイヨン守護兵カード',
            itemId: 27243,
            rate: 1,
          },
        ],
        mvpDrops: [],
        maps: [],
      },
    ]

    const { useMonsterMapSearch } = await import('../../app/composables/useMonsterMapSearch')
    const search = useMonsterMapSearch(computed(() => monsters))

    search.dropSearch.value = 'フェイヨン警備兵&フェイヨン守護兵カード'

    // テキスト検索はデバウンスされるため、タイマーを進めて反映を待つ
    await vi.runAllTimersAsync()

    expect(search.filteredMonsters.value).toHaveLength(1)
    expect(search.dropMatchInfo.value.get('PAYON_GUARD')).toEqual({
      name: 'フェイヨン警備兵&amp;フェイヨン守護兵カード',
      rate: 1,
    })
  })
})
