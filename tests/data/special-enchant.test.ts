import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

describe('special enchant data', () => {
  it('has equipment slot metadata for every equipment row', () => {
    const dataPath = path.resolve(__dirname, '../../public/data/special-enchant.json')
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    const missing = []

    for (const npc of data) {
      for (const pkg of npc.packages || []) {
        for (const equip of pkg.equipments || []) {
          if (!equip.equipSlot) {
            missing.push(`${npc.name} / ${pkg.name || '-'} / ${equip.equipName}`)
          }
        }
      }
    }

    expect(missing).toEqual([])
  })

  it('includes the Celestial Ring slot enchant option', () => {
    const dataPath = path.resolve(__dirname, '../../public/data/special-enchant.json')
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    const slots = data
      .flatMap((npc: any) => npc.packages || [])
      .flatMap((pkg: any) => pkg.equipments || [])
      .find((equip: any) => equip.equipName === 'セレスティアルリング[0]')
      ?.slots || []

    expect(slots).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: 'スロットエンチャント (第1スロット)',
          effects: ['カードスロット追加'],
          failureType: 'destroy',
        }),
      ]),
    )
  })

  it('includes every Celestial set initial enchant, including both Ring effects', () => {
    const dataPath = path.resolve(__dirname, '../../public/data/special-enchant.json')
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    const celestial = data.find((npc: any) => npc.id === 'extra_celestial_initial')

    expect(celestial?.packages).toHaveLength(41)
    expect(celestial.packages.flatMap((pkg: any) => pkg.equipments)).toHaveLength(246)

    const rings = celestial.packages.map((pkg: any) => ({
      setName: pkg.name,
      ring: pkg.equipments.find((equip: any) => equip.equipName === 'セレスティアルリング[0]'),
    }))
    expect(rings).toHaveLength(41)
    expect(rings.every(({ ring }: any) => ring?.slots.some((slot: any) => slot.label === '初期付与 第3スロット'))).toBe(true)
    expect(rings.every(({ ring }: any) => ring?.slots.some((slot: any) => slot.label === '初期付与 第4スロット'))).toBe(true)

    const dragonKnightRing = rings.find(({ setName }: any) => setName === 'ドラゴンナイトセットI')?.ring
    expect(dragonKnightRing?.slots).toEqual(expect.arrayContaining([
      expect.objectContaining({
        label: '初期付与 第3スロット',
        effects: ['スキルオーブ(ドラゴンナイトI)'],
      }),
      expect.objectContaining({
        label: '初期付与 第4スロット',
        effects: ['潜在解放(ドラゴンナイトV)'],
      }),
    ]))
  })

  it('classifies Gatling guns as weapons instead of matching the ring suffix', () => {
    const dataPath = path.resolve(__dirname, '../../public/data/special-enchant.json')
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    const equipments = data
      .flatMap((npc: any) => npc.packages || [])
      .flatMap((pkg: any) => pkg.equipments || [])
    const targetNames = new Set([
      'ディムグレイシアガトリングガン[1]',
      'グレイシアガトリングガン[1]',
      'セレスティアルガトリングガン[0]',
    ])
    const targets = equipments.filter((equip: any) => targetNames.has(equip.equipName))

    expect(targets.length).toBeGreaterThan(0)
    expect(targets.every((equip: any) => equip.equipSlot === 'ガトリングガン')).toBe(true)
  })

  it('keeps stored equipment slots consistent with official item series', () => {
    const dataPath = path.resolve(__dirname, '../../public/data/special-enchant.json')
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    const weaponSeries = [
      '片手', '両手', '短剣', '弓', 'カタール', '本', 'ナックル', '楽器', '鞭',
      '手裏剣', '拳銃', 'ライフル', 'ショットガン', 'ガトリングガン',
      'グレネードガン', '鈍器', '爪',
    ]
    const category = (value = '') => {
      if (value.includes('アクセサリー')) return 'accessory'
      if (value.includes('肩にかける物')) return 'garment'
      if (value.includes('兜')) return 'head'
      if (value.includes('鎧')) return 'armor'
      if (value.includes('盾')) return 'shield'
      if (value.includes('靴')) return 'shoes'
      if (value === '武器' || weaponSeries.some(series => value.includes(series))) return 'weapon'
      return ''
    }
    const mismatches: string[] = []

    for (const npc of data) {
      for (const pkg of npc.packages || []) {
        for (const equip of pkg.equipments || []) {
          const series = equip.itemDescription?.match(/^\s*系列\s*[:：]\s*(.+)$/m)?.[1]?.trim() || ''
          const storedCategory = category(equip.equipSlot)
          const officialCategory = category(series)
          if (storedCategory && officialCategory && storedCategory !== officialCategory) {
            mismatches.push(`${equip.equipName}: ${equip.equipSlot} / ${series}`)
          }
        }
      }
    }

    expect(mismatches).toEqual([])
  })

  it('includes the latest House of Mysteries enchant targets', () => {
    const dataPath = path.resolve(__dirname, '../../public/data/special-enchant.json')
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    const house = data.find((npc: any) => npc.id === 'extra_house_of_mysteries')
    const equipments = house?.packages.flatMap((pkg: any) => pkg.equipments) || []
    const abandonedCloak = equipments.find((equip: any) => equip.equipName === 'アバンダンドクローク[0]')
    const princessHeadphones = equipments.find((equip: any) => equip.equipName === 'プリンセスメロンヘッドフォン[0]')

    expect(house?.packages).toHaveLength(4)
    expect(abandonedCloak?.slots).toEqual(expect.arrayContaining([
      expect.objectContaining({ label: '第2スロット', effects: expect.arrayContaining(['厄災の魔将']) }),
    ]))
    expect(princessHeadphones?.slots.length).toBeGreaterThan(0)
  })

  it('includes recent 2026 enchant equipment with item metadata', () => {
    const dataPath = path.resolve(__dirname, '../../public/data/special-enchant.json')
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    const equipments = data
      .flatMap((npc: any) => npc.packages || [])
      .flatMap((pkg: any) => pkg.equipments || [])
    const recentEquipment = [
      'エントワインドマジカルアックス[1]',
      'コールオブテンペスタリー[1]',
      'ローリングアプローズ[1]',
      'ナイトメアチェーン[0]',
      'ナイトメアチェーン[1]',
      'マグヌス・ドミヌス[1]',
      'トゥーサイドウィング[0]',
      'トゥーサイドウィング[1]',
      'ヴェスティギアサーベラス[1]',
      'プライモーディアルウェポンズ[0]',
      'セレスティアルマグナニミティ[0]',
      'セレスティアルマグナニミティ[1]',
      'イクトゥスのロザリオ(銀)[0]',
      'キングオブウェアウルフ[1]',
      'スターシアター[1]',
      'アバンダンドクローク[0]',
    ]

    const missing = recentEquipment.filter((name) => {
      const matches = equipments.filter((equip: any) => equip.equipName === name)
      return !matches.some((equip: any) =>
        equip.itemId && equip.itemIcon && equip.equipSlot && equip.slots?.length > 0)
    })

    expect(missing).toEqual([])
  })
})
