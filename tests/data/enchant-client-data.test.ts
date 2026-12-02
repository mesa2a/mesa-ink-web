import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const dataPath = (name: string) => resolve(process.cwd(), 'public/data', name)
const readJson = (name: string) => JSON.parse(readFileSync(dataPath(name), 'utf8'))

function equipmentSignature(data: any[]) {
  return data.flatMap(npc => npc.packages.flatMap((pkg: any) =>
    pkg.equipments.map((equip: any) => ({
      npcId: npc.id,
      packageName: pkg.name,
      equipName: equip.equipName,
      slots: equip.slots,
    }))
  ))
}

describe('enchant client data', () => {
  it('keeps all searchable equipment and enchant slots in the lightweight index', () => {
    const source = readJson('special-enchant.json')
    const client = readJson('special-enchant-client.json')

    expect(equipmentSignature(client)).toEqual(equipmentSignature(source))
  })

  it('moves full equipment descriptions out of the initial payload', () => {
    const sourceSize = statSync(dataPath('special-enchant.json')).size
    const clientSize = statSync(dataPath('special-enchant-client.json')).size
    const client = readJson('special-enchant-client.json')
    const details = readJson('enchant-equip-details.json')

    expect(clientSize).toBeLessThan(sourceSize * 0.5)
    for (const npc of client) {
      for (const pkg of npc.packages) {
        for (const equip of pkg.equipments) {
          expect(equip.itemUrl).toBeUndefined()
          expect(equip.itemIcon).toBeUndefined()
          if (equip.itemDescription) expect(equip.itemDescription).toMatch(/^系列\s*:/)
        }
      }
    }

    expect(details['セレスティアルリング[0]']?.itemDescription).toBeTruthy()
    expect(details['アバンダンドクローク[0]']?.itemDescription).toBeTruthy()
  })
})
