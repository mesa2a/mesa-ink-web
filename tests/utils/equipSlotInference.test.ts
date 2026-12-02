import { describe, it, expect } from 'vitest'
import {
  getSlotCandidatesForEquipInfo,
  inferEquipSlotMeta,
  isTwoHandWeapon,
  matchesEquipSlot,
} from '~/utils/equipSlotInference'

describe('inferEquipSlotMeta', () => {
  it('明示の部位・位置があればそのまま使う', () => {
    expect(inferEquipSlotMeta({ equipName: '何か', equipSlot: '鎧', equipPosition: '' }))
      .toEqual({ equipSlot: '鎧', equipPosition: '' })
  })

  it('部位なしでも装備名から兜と位置を推定する', () => {
    expect(inferEquipSlotMeta({ equipName: '剛勇無双の紋帽子[1]' }))
      .toEqual({ equipSlot: '兜', equipPosition: '上段' })
  })

  it('説明文の「系列」「位置」フィールドから補完する', () => {
    const description = '系列: 鎧\n位置: -'
    expect(inferEquipSlotMeta({ equipName: '謎の装備', itemDescription: description }).equipSlot).toBe('鎧')
  })

  it('下段語（口）を含む名前は兜・下段になる', () => {
    expect(inferEquipSlotMeta({ equipName: '謎の口枷' }))
      .toEqual({ equipSlot: '兜', equipPosition: '下段' })
  })

  it('ガトリングガン内の「リング」をアクセサリーと誤判定しない', () => {
    expect(inferEquipSlotMeta({ equipName: 'セレスティアルガトリングガン[0]' }).equipSlot).toBe('武器')
  })
})

describe('matchesEquipSlot', () => {
  it('アクセサリーは(1)/(2)を束ねて判定する', () => {
    expect(matchesEquipSlot('accessory1', 'アクセサリー(1)')).toBe(true)
    expect(matchesEquipSlot('accessory1', 'アクセサリー(2)')).toBe(false)
    expect(matchesEquipSlot('accessory2', 'アクセサリー')).toBe(true)
  })

  it('武器スロットは武器系の部位名に一致する', () => {
    expect(matchesEquipSlot('weapon', '両手剣')).toBe(true)
    expect(matchesEquipSlot('weapon', '鎧')).toBe(false)
  })
})

describe('isTwoHandWeapon', () => {
  it('部位名が両手武器なら真', () => {
    expect(isTwoHandWeapon({ equipSlot: '両手剣' })).toBe(true)
  })
  it('説明文の系列が両手武器でも真', () => {
    expect(isTwoHandWeapon({ equipSlot: '武器', itemDescription: '系列: 両手槍' })).toBe(true)
  })
  it('片手武器は偽', () => {
    expect(isTwoHandWeapon({ equipSlot: '短剣' })).toBe(false)
  })
})

describe('getSlotCandidatesForEquipInfo', () => {
  it('兜・上段の装備はheadTopのみ候補になる', () => {
    expect(getSlotCandidatesForEquipInfo({ equipSlot: '兜', equipPosition: '上段' })).toEqual(['headTop'])
  })

  it('上中下段の兜は3部位すべて候補になる', () => {
    expect(getSlotCandidatesForEquipInfo({ equipSlot: '兜', equipPosition: '上中下段' }))
      .toEqual(['headTop', 'headMid', 'headLow'])
  })
})
