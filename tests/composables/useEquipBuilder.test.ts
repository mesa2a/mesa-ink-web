import { beforeEach, describe, expect, it } from 'vitest'
import { computed, toValue } from 'vue'

describe('useEquipBuilder', () => {
  beforeEach(() => {
    ;(globalThis as any).toValue = toValue
  })

  it('infers a head-top slot for hat equipment with missing slot metadata', async () => {
    const equipName = '\u525b\u52c7\u7121\u53cc\u306e\u7d0b\u5e3d\u5b50[1]'
    const npcName = '\u30de\u30a4\u30b1\u30eb'
    const data = [
      {
        name: npcName,
        packages: [
          {
            name: 'test',
            description: '',
            equipments: [
              {
                equipName,
                equipSlot: '',
                equipPosition: '',
                slots: [],
                canFail: false,
                noFail: true,
              },
            ],
          },
        ],
      },
    ] as any

    const { useEquipBuilder } = await import('../../app/composables/useEquipBuilder')
    const builder = useEquipBuilder(computed(() => data))
    const info = builder.findEquipInfo(equipName, npcName)

    expect(info?.equipSlot).toBe('\u515c')
    expect(info?.equipPosition).toBe('\u4e0a\u6bb5')
    expect(info && builder.getSlotCandidatesForEquip(info)).toEqual(['headTop'])
    expect(builder.getEquipmentsForSlot('headTop')).toHaveLength(1)
    expect(builder.getEquipmentsForSlot('headMid')).toHaveLength(0)
  })

  it('merges the same equipment across enchant NPCs and keeps enchant choices separated by NPC', async () => {
    const equipName = '\u30c6\u30b9\u30c8\u30cf\u30c3\u30c8[1]'
    const data = [
      {
        name: 'NPC A',
        packages: [
          {
            name: 'safe',
            description: '',
            equipments: [
              {
                equipName,
                equipSlot: '\u515c',
                equipPosition: '\u4e0a\u6bb5',
                slots: [{ label: '\u7b2c1\u30a8\u30f3\u30c1\u30e3\u30f3\u30c8', refineRequired: 0, effects: ['A\u52b9\u679c'] }],
                canFail: false,
                noFail: true,
              },
            ],
          },
        ],
      },
      {
        name: 'NPC B',
        packages: [
          {
            name: 'risky',
            description: '',
            equipments: [
              {
                equipName,
                equipSlot: '\u515c',
                equipPosition: '\u4e0a\u6bb5',
                slots: [{ label: '\u7b2c1\u30a8\u30f3\u30c1\u30e3\u30f3\u30c8', refineRequired: 0, effects: ['B\u52b9\u679c'] }],
                canFail: true,
                noFail: false,
              },
            ],
          },
        ],
      },
    ] as any

    const { useEquipBuilder } = await import('../../app/composables/useEquipBuilder')
    const builder = useEquipBuilder(computed(() => data))

    const candidates = builder.getEquipmentsForSlot('headTop')
    expect(candidates).toHaveLength(1)
    expect(candidates[0].npcName).toBe('NPC A / NPC B')
    expect(candidates[0].slots).toHaveLength(2)
    expect(candidates[0].slots.map(slot => slot.npcName)).toEqual(['NPC A', 'NPC B'])

    const info = builder.findEquipInfo(equipName, 'NPC A')
    expect(info?.slots.map(slot => slot.effects[0])).toEqual(['A\u52b9\u679c', 'B\u52b9\u679c'])
  })

  it('supplements simulation-only enchants from item slot-count variants', async () => {
    const baseName = '\u30c6\u30b9\u30c8\u30ea\u30f3\u30b0'
    const unslottedName = `${baseName}[0]`
    const slottedName = `${baseName}[1]`
    const normalSlotLabel = '\u7b2c2\u30b9\u30ed\u30c3\u30c8'
    const latentSlotLabel = '\u7b2c1\u30a8\u30f3\u30c1\u30e3\u30f3\u30c8'
    const slotEnchantLabel = '\u30b9\u30ed\u30c3\u30c8\u30a8\u30f3\u30c1\u30e3\u30f3\u30c8 (\u7b2c1\u30b9\u30ed\u30c3\u30c8)'
    const latentEffect = '\u6f5c\u5728\u89e3\u653e(\u30c6\u30b9\u30c8)'
    const data = [
      {
        name: 'NPC A',
        packages: [
          {
            name: 'unslotted',
            description: '',
            equipments: [
              {
                equipName: unslottedName,
                equipSlot: '\u30a2\u30af\u30bb\u30b5\u30ea\u30fc',
                equipPosition: '',
                slots: [
                  { label: latentSlotLabel, refineRequired: 0, effects: [latentEffect] },
                  {
                    label: slotEnchantLabel,
                    refineRequired: 0,
                    effects: ['\u30ab\u30fc\u30c9\u30b9\u30ed\u30c3\u30c8\u8ffd\u52a0'],
                  },
                ],
                canFail: false,
                noFail: true,
              },
            ],
          },
        ],
      },
      {
        name: 'NPC B',
        packages: [
          {
            name: 'slotted',
            description: '',
            equipments: [
              {
                equipName: slottedName,
                equipSlot: '\u30a2\u30af\u30bb\u30b5\u30ea\u30fc',
                equipPosition: '',
                slots: [{ label: normalSlotLabel, refineRequired: 0, effects: ['Cri+10'] }],
                canFail: false,
                noFail: true,
              },
            ],
          },
        ],
      },
    ] as any

    const { useEquipBuilder } = await import('../../app/composables/useEquipBuilder')
    const builder = useEquipBuilder(computed(() => data))
    const info = builder.findEquipInfo(slottedName, 'NPC B')

    expect(info?.slots.map(slot => slot.label)).toEqual([normalSlotLabel, latentSlotLabel])
    expect(info?.slots.find(slot => slot.label === latentSlotLabel)?.simulationOnly).toBe(true)
    expect(info?.slots.find(slot => slot.label === latentSlotLabel)?.effects).toEqual([latentEffect])
    expect(info?.slots.some(slot => slot.label === slotEnchantLabel)).toBe(false)
  })

  it('clears the paired accessory slot when the same accessory is equipped twice', async () => {
    const equipName = '\u30c6\u30b9\u30c8\u30ea\u30f3\u30b0[1]'
    const data = [
      {
        name: 'NPC A',
        packages: [
          {
            name: 'accessory',
            description: '',
            equipments: [
              {
                equipName,
                equipSlot: '\u30a2\u30af\u30bb\u30b5\u30ea\u30fc',
                equipPosition: '',
                slots: [],
                canFail: false,
                noFail: true,
              },
            ],
          },
        ],
      },
    ] as any

    const { useEquipBuilder } = await import('../../app/composables/useEquipBuilder')
    const builder = useEquipBuilder(computed(() => data))

    builder.setEquip('accessory1', equipName, 'NPC A')
    builder.setEquip('accessory2', equipName, 'NPC A')

    expect(builder.build.value.slots.accessory1).toBeNull()
    expect(builder.build.value.slots.accessory2?.equipName).toBe(equipName)
  })

  it('loads a build saved before a new slot key was added, filling the missing slot with null', async () => {
    const { sanitizeBuild, sanitizeBuildList } = await import('../../app/composables/useEquipBuilder')
    const { EQUIP_SLOTS } = await import('../../app/utils/equipSlotInference')

    // 全部位キーを持つ正常なビルドを作り、1キーだけ欠けた「旧スキーマ」データを再現する
    const slots: Record<string, unknown> = {}
    for (const s of EQUIP_SLOTS) slots[s.key] = null
    slots[EQUIP_SLOTS[0].key] = { equipName: 'テスト装備[1]', npcName: 'NPC A', enchants: [] }
    const missingKey = EQUIP_SLOTS[EQUIP_SLOTS.length - 1].key
    delete slots[missingKey]
    const legacyBuild = { name: '旧ビルド', slots }

    // 欠けたキーは null で補完され、ビルド全体が空に戻されない
    const restored = sanitizeBuild(legacyBuild)
    expect(restored.name).toBe('旧ビルド')
    expect(restored.slots[missingKey]).toBeNull()
    expect(restored.slots[EQUIP_SLOTS[0].key]?.equipName).toBe('テスト装備[1]')

    // 一覧側でも同様に補完され、エントリが捨てられない
    const restoredList = sanitizeBuildList([legacyBuild])
    expect(restoredList).toHaveLength(1)
    expect(restoredList[0].slots[missingKey]).toBeNull()
  })

  it('supplements real Celestial skill and latent choices for slotted variants', async () => {
    const enchantData = (await import('../../public/data/special-enchant.json')).default as any
    const equipName = '\u30de\u30b8\u30c3\u30af\u30bb\u30ec\u30b9\u30c6\u30a3\u30a2\u30eb\u30b0\u30ed\u30fc\u30d6[1]'
    const inheritedLabel = '\u7b2c3\u30a8\u30f3\u30c1\u30e3\u30f3\u30c8 (\u7b2c2\u30b9\u30ed\u30c3\u30c8)'

    const { useEquipBuilder } = await import('../../app/composables/useEquipBuilder')
    const builder = useEquipBuilder(computed(() => enchantData))
    const info = builder.findEquipInfo(equipName, '')
    const inheritedSlot = info?.slots.find(slot => slot.label === inheritedLabel)

    expect(inheritedSlot?.simulationOnly).toBe(true)
    expect(inheritedSlot?.effects).toEqual(expect.arrayContaining([
      '\u30be\u30c7\u30a3\u30a2\u30c3\u30af',
      'MaxHP+15%',
      '\u8a60\u5531\u59a8\u5bb3\u4e0d\u53ef',
    ]))
    expect(info?.slots.some(slot => slot.effects.includes('\u30ab\u30fc\u30c9\u30b9\u30ed\u30c3\u30c8\u8ffd\u52a0'))).toBe(false)
  })

  it('exposes the Celestial Ring initial enchants in the equipment builder', async () => {
    const enchantData = (await import('../../public/data/special-enchant.json')).default as any
    const { useEquipBuilder } = await import('../../app/composables/useEquipBuilder')
    const builder = useEquipBuilder(computed(() => enchantData))
    const info = builder.findEquipInfo('セレスティアルリング[0]', '')
    const initialThird = info?.slots.find(slot => slot.label === '初期付与 第3スロット')
    const initialFourth = info?.slots.find(slot => slot.label === '初期付与 第4スロット')

    expect(initialThird?.effects).toContain('スキルオーブ(ドラゴンナイトI)')
    expect(initialFourth?.effects).toContain('潜在解放(ドラゴンナイトV)')
  })

  it('shows the Celestial Gatling Gun only in the weapon slot', async () => {
    const enchantData = (await import('../../public/data/special-enchant.json')).default as any
    const { useEquipBuilder } = await import('../../app/composables/useEquipBuilder')
    const builder = useEquipBuilder(computed(() => enchantData))
    const equipName = 'セレスティアルガトリングガン[0]'

    expect(builder.getEquipmentsForSlot('weapon').some(equip => equip.equipName === equipName)).toBe(true)
    expect(builder.getEquipmentsForSlot('accessory1').some(equip => equip.equipName === equipName)).toBe(false)
    expect(builder.getEquipmentsForSlot('accessory2').some(equip => equip.equipName === equipName)).toBe(false)
  })
})
