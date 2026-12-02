import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = resolve(root, 'public/data/special-enchant.json')
const indexPath = resolve(root, 'public/data/special-enchant-client.json')
const detailPath = resolve(root, 'public/data/enchant-equip-details.json')

const source = JSON.parse(await readFile(sourcePath, 'utf8'))
const details = {}

for (const npc of source) {
  for (const pkg of npc.packages) {
    for (const equip of pkg.equipments) {
      const current = details[equip.equipName] ?? { itemName: equip.equipName }
      for (const key of ['itemId', 'itemUrl', 'itemIcon', 'itemDescription']) {
        if (!current[key] && equip[key]) current[key] = equip[key]
      }
      details[equip.equipName] = current

      const series = equip.itemDescription?.match(/^系列\s*:\s*(.+)$/m)?.[0] ?? ''
      delete equip.itemId
      delete equip.itemUrl
      delete equip.itemIcon
      delete equip.itemDescription
      if (series) equip.itemDescription = series
    }
  }
}

await Promise.all([
  writeFile(indexPath, `${JSON.stringify(source)}\n`, 'utf8'),
  writeFile(detailPath, `${JSON.stringify(details)}\n`, 'utf8'),
])

console.log(`Generated ${indexPath}`)
console.log(`Generated ${detailPath}`)
