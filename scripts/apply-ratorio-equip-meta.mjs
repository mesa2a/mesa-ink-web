import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = path.join(root, 'public/data/special-enchant.json')
const idMapPath = path.join(root, 'public/data/ratorio-id-map.json')
const ratorioRoot = path.join(process.env.LOCALAPPDATA || '', 'Temp', 'roratorio-hub-ratorio')
const ratorioItemPath = path.join(ratorioRoot, 'roro/m/js/item.dat.js')

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function metaFromKind(kind) {
  if (kind >= 1 && kind <= 22) return { equipSlot: '\u6b66\u5668', equipPosition: '' }
  if (kind === 50) return { equipSlot: '\u515c', equipPosition: '\u4e0a\u6bb5' }
  if (kind === 51) return { equipSlot: '\u515c', equipPosition: '\u4e2d\u6bb5' }
  if (kind === 52) return { equipSlot: '\u515c', equipPosition: '\u4e0b\u6bb5' }
  if (kind === 60) return { equipSlot: '\u93a7', equipPosition: '' }
  if (kind === 61) return { equipSlot: '\u76fe', equipPosition: '' }
  if (kind === 62) return { equipSlot: '\u80a9\u306b\u304b\u3051\u308b\u7269', equipPosition: '' }
  if (kind === 63) return { equipSlot: '\u9774', equipPosition: '' }
  if (kind === 64) return { equipSlot: '\u30a2\u30af\u30bb\u30b5\u30ea\u30fc', equipPosition: '' }
  if (kind === 65) return { equipSlot: '\u30a2\u30af\u30bb\u30b5\u30ea\u30fc(1)', equipPosition: '' }
  if (kind === 66) return { equipSlot: '\u30a2\u30af\u30bb\u30b5\u30ea\u30fc(2)', equipPosition: '' }
  return null
}

export async function applyRatorioEquipMeta(data, options = {}) {
  const itemDataPath = options.ratorioItemPath || ratorioItemPath
  const mapPath = options.idMapPath || idMapPath

  if (!fs.existsSync(itemDataPath)) {
    throw new Error(`Ratorio item data not found: ${itemDataPath}`)
  }

  const idMap = readJson(mapPath)
  const itemModule = await import(pathToFileURL(itemDataPath).href)
  const ratorioItems = new Map()

  for (const item of itemModule.ItemObjNew || []) {
    if (Array.isArray(item)) ratorioItems.set(Number(item[0]), item)
  }

  let filled = 0
  let already = 0
  const missed = []

  for (const npc of data) {
    for (const pkg of npc.packages || []) {
      for (const equip of pkg.equipments || []) {
        if (equip.equipSlot) {
          already++
          continue
        }

        const id = idMap.items?.[equip.equipName]
        const item = ratorioItems.get(Number(id))
        const meta = item ? metaFromKind(Number(item[1])) : null

        if (!meta?.equipSlot) {
          missed.push({ equipName: equip.equipName, id: id || null, kind: item?.[1] ?? null })
          continue
        }

        equip.equipSlot = meta.equipSlot
        equip.equipPosition = meta.equipPosition
        filled++
      }
    }
  }

  return { already, filled, missed }
}

async function main() {
  if (!fs.existsSync(ratorioItemPath)) {
    throw new Error(`Ratorio item data not found: ${ratorioItemPath}`)
  }

  const data = readJson(dataPath)
  const { already, filled, missed } = await applyRatorioEquipMeta(data)

  fs.writeFileSync(dataPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
  console.log(`already=${already}`)
  console.log(`filled=${filled}`)
  console.log(`missed=${missed.length}`)
  if (missed.length > 0) console.log(JSON.stringify(missed.slice(0, 50), null, 2))
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
