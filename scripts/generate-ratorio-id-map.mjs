import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ratorioRoot = path.join(process.env.LOCALAPPDATA || '', 'Temp', 'roratorio-hub-ratorio')

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function normalizeName(name = '') {
  return String(name)
    .replace(/&amp;/gi, '&')
    .replace(/＆/g, '&')
    .replace(/[［]/g, '[')
    .replace(/[］]/g, ']')
    .replace(/[（]/g, '(')
    .replace(/[）]/g, ')')
    .replace(/[＜]/g, '<')
    .replace(/[＞]/g, '>')
    .replace(/\[\d+\]$/g, '')
    .replace(/\s+/g, '')
    .trim()
}

function buildAliases(name = '') {
  const aliases = new Set([name])
  let changed = true

  while (changed) {
    changed = false
    for (const value of [...aliases]) {
      const nextValues = [
        value.replace(/カード$/u, ''),
        value.replace(/^[[].*?[\]]/u, ''),
        value.replace(/のカード$/u, ''),
        value.replace(/ジュニア/u, 'Jr'),
        value.includes('.Jr') ? value : value.replace(/Jr/u, '.Jr'),
        value.replace(/（エフェクトオフ）/u, ''),
        value.replace(/\(エフェクトオフ\)/u, ''),
        value.replace(/\s*※\d+$/u, ''),
        value.replace(/^[<＜](.*)[>＞]$/u, '$1'),
        value.replace(/変動詠唱時間/u, '詠唱時間'),
        value.replace(/熱狂信徒ネックレス/u, '熱狂信徒のネックレス'),
        value.replace(/^Atk\+(\d+)%$/u, 'Atk$1'),
        value.replace(/^Matk(\d)$/u, 'Matk+$1%'),
        value.replace(/^HP\+(\d+)$/u, 'MaxHP+$1'),
        value.replace(/^MaxSP\s*\+\s*(\d+)$/u, 'SP+$1'),
        value.replace(/^クリティカル率\s*\+(\d+)$/u, 'Cri+$1'),
        value.replace(/^Matk\s*\+\s*(\d+)%\s*と\s*固定キャスティングタイム\s*-1%$/u, 'Matk+$1%&固定詠唱-1%'),
      ]
      for (const next of nextValues) {
        if (next && next !== value && !aliases.has(next)) {
          aliases.add(next)
          changed = true
        }
      }
    }
  }

  return [...aliases]
}

function addIfFound(target, name, sourceMap, aliases = []) {
  if (!name || target[name]) return
  const candidates = [name, ...aliases].flatMap(buildAliases).map(normalizeName)
  for (const candidate of candidates) {
    const id = sourceMap.get(candidate)
    if (Number.isFinite(id)) {
      target[name] = id
      return
    }
  }
}

async function main() {
  const ignoredEnchantNames = new Set(['付与なし'])
  const itemModule = await import(pathToFileURL(path.join(ratorioRoot, 'roro/m/js/item.dat.js')).href)
  const cardModule = await import(pathToFileURL(path.join(ratorioRoot, 'roro/m/js/card.dat.js')).href)

  const itemSource = new Map()
  for (const item of itemModule.ItemObjNew || []) {
    if (!Array.isArray(item) || typeof item[8] !== 'string') continue
    itemSource.set(normalizeName(item[8]), Number(item[0]))
  }

  const cardSource = new Map()
  for (const card of cardModule.CardObjNew || []) {
    if (!Array.isArray(card) || typeof card[2] !== 'string') continue
    cardSource.set(normalizeName(card[2]), Number(card[0]))
  }

  const enchantData = readJson(path.join(root, 'public/data/special-enchant.json'))
  const cardDetails = readJson(path.join(root, 'public/data/enchant-card-details.json'))

  const equipNames = new Set()
  const enchantNames = new Set()
  for (const npc of enchantData) {
    for (const pkg of npc.packages || []) {
      for (const equip of pkg.equipments || []) {
        if (equip.equipName) equipNames.add(equip.equipName)
        for (const slot of equip.slots || []) {
          for (const effect of slot.effects || []) {
            if (!ignoredEnchantNames.has(effect)) enchantNames.add(effect)
          }
        }
      }
    }
  }

  const items = {}
  for (const name of equipNames) addIfFound(items, name, itemSource)

  const cards = {}
  for (const name of Object.keys(cardDetails)) {
    addIfFound(cards, name, cardSource, [name.replace(/カード$/, '')])
  }

  const enchants = {}
  for (const name of enchantNames) addIfFound(enchants, name, cardSource)

  const output = {
    generatedAt: new Date().toISOString(),
    source: 'https://github.com/roratorio-hub/ratorio',
    items,
    cards,
    enchants,
  }

  fs.writeFileSync(
    path.join(root, 'public/data/ratorio-id-map.json'),
    `${JSON.stringify(output, null, 2)}\n`,
    'utf8'
  )

  console.log(`items ${Object.keys(items).length}/${equipNames.size}`)
  console.log(`cards ${Object.keys(cards).length}/${Object.keys(cardDetails).length}`)
  console.log(`enchants ${Object.keys(enchants).length}/${enchantNames.size}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
