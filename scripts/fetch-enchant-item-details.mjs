import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { applyRatorioEquipMeta } from './apply-ratorio-equip-meta.mjs'
import { writeEnchantMeta } from './enchant-meta.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_PATH = resolve(__dirname, '..', 'public', 'data', 'special-enchant.json')
const RELATED_OUTPUT = resolve(__dirname, '..', 'public', 'data', 'enchant-related-items.json')
const EFFECT_OUTPUT = resolve(__dirname, '..', 'public', 'data', 'enchant-effect-details.json')
const CARD_OUTPUT = resolve(__dirname, '..', 'public', 'data', 'enchant-card-details.json')
// カード名の収集元。実データは public/data/monster-map.json に一本化済み（同じ "name":"…カード" 形式）。
const MONSTER_DATA_PATH = resolve(__dirname, '..', 'public', 'data', 'monster-map.json')
const CACHE_PATH = resolve(__dirname, '..', '.data', 'enchant-item-details-cache.json')
const ITEM_SEARCH_URL = 'https://rotool.gungho.jp/item/prediction_conversion_search_name/'
const ITEM_BASE_URL = 'https://rotool.gungho.jp/item'
const FETCH_TIMEOUT_MS = 15000
const FETCH_RETRIES = 2

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

function decodeEntities(text = '') {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

function stripTags(html = '') {
  return decodeEntities(html)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<font[^>]*>/gi, '')
    .replace(/<\/font>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\r/g, '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .join('\n')
}

function normalizeName(name = '') {
  return name
    .replace(/&amp;/gi, '&')
    .replace(/＆/g, '&')
    .replace(/[［]/g, '[')
    .replace(/[］]/g, ']')
    .replace(/\s+/g, '')
    .trim()
}

function baseName(name = '') {
  return normalizeName(name).replace(/\[\d+\]$/g, '')
}

function pickCandidate(candidates, equipName) {
  if (!Array.isArray(candidates)) return null
  const normalized = normalizeName(equipName)
  const exact = candidates.find(item => normalizeName(item.item_name) === normalized)
  if (exact) return exact

  const base = baseName(equipName)
  const baseMatches = candidates.filter(item => baseName(item.item_name) === base)
  return baseMatches.length === 1 ? baseMatches[0] : null
}

async function fetchText(url) {
  let lastError

  for (let attempt = 0; attempt <= FETCH_RETRIES; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

    try {
      const res = await fetch(url, {
        headers: {
          'user-agent': 'ro-mesa-ink data updater',
        },
        signal: controller.signal,
      })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      return await res.text()
    } catch (error) {
      lastError = error
      if (attempt >= FETCH_RETRIES) break
      await wait(500 * (attempt + 1))
    } finally {
      clearTimeout(timeout)
    }
  }

  throw lastError instanceof Error ? lastError : new Error(String(lastError))
}

function writeJsonFile(path, value, spaces = 2) {
  const tempPath = `${path}.tmp`
  const body = spaces === 0 ? JSON.stringify(value) : JSON.stringify(value, null, spaces)
  writeFileSync(tempPath, `${body}\n`)
  renameSync(tempPath, path)
}

async function searchOfficialItem(equipName) {
  const search = new URL(ITEM_SEARCH_URL)
  search.searchParams.set('item_name', equipName)
  const text = await fetchText(search)
  if (text === '"none"' || text === 'none') return null

  const data = JSON.parse(text)
  let candidate = pickCandidate(data, equipName)
  if (candidate) return candidate

  const retryName = baseName(equipName)
  if (retryName && retryName !== normalizeName(equipName)) {
    const retry = new URL(ITEM_SEARCH_URL)
    retry.searchParams.set('item_name', retryName)
    const retryText = await fetchText(retry)
    if (retryText !== '"none"' && retryText !== 'none') {
      candidate = pickCandidate(JSON.parse(retryText), equipName)
    }
  }
  return candidate
}

async function fetchOfficialDetail(item) {
  const itemUrl = `${ITEM_BASE_URL}/${item.item_id}/${item.make_flag}/`
  const html = await fetchText(itemUrl)
  const note = html.match(/<p class="note">([\s\S]*?)<\/p>/)?.[1] || ''
  const itemDescription = stripTags(note)
  if (!itemDescription) throw new Error('item note not found')

  return {
    itemName: item.item_name || '',
    itemId: String(item.item_id),
    itemUrl,
    itemIcon: item.item_icon || '',
    itemDescription,
  }
}

function collectEquipNames(data) {
  const names = new Set()
  for (const npc of data) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        names.add(equip.equipName)
      }
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b, 'ja'))
}

function collectReferenceNames(data) {
  const names = new Set()
  for (const npc of data) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        const description = equip.itemDescription || ''
        for (const match of description.matchAll(/\[([^\]\n]{2,60})\]/g)) {
          names.add(match[1].trim())
        }
      }
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b, 'ja'))
}

function collectEffectNames(data) {
  const names = new Set()
  for (const npc of data) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        for (const slot of equip.slots) {
          for (const effect of slot.effects || []) {
            names.add(effect)
          }
        }
      }
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b, 'ja'))
}

function collectCardNames() {
  if (!existsSync(MONSTER_DATA_PATH)) return []

  const text = readFileSync(MONSTER_DATA_PATH, 'utf8')
  const names = [...text.matchAll(/"name"\s*:\s*"([^"]*カード)"/g)]
    .map(match => decodeEntities(match[1]))
    .filter(name => !/カード帖$/.test(name))

  return [...new Set(names)].sort((a, b) => a.localeCompare(b, 'ja'))
}

function parseCardSlot(description = '') {
  return description.match(/^装備\s*:\s*(.+)$/m)?.[1]?.trim() || ''
}

function parseEquipMeta(description = '') {
  return {
    equipSlot: description.match(/^系列\s*:\s*(.+)$/m)?.[1]?.trim() || '',
    equipPosition: description.match(/^位置\s*:\s*(.+)$/m)?.[1]?.trim() || '',
    equipJob: description.match(/^装備\s*:\s*(.+)$/m)?.[1]?.trim() || '',
  }
}

function findCachedDetail(cache, itemName) {
  const exact = cache[itemName]
  if (exact?.status === 'ok') return exact

  const normalized = normalizeName(itemName)
  const base = baseName(itemName)
  const matches = Object.entries(cache)
    .filter(([, detail]) => detail?.status === 'ok')
    .filter(([name]) => normalizeName(name) === normalized || baseName(name) === base)
    .map(([, detail]) => detail)

  return matches.length === 1 ? matches[0] : null
}

function readCache() {
  if (!existsSync(CACHE_PATH)) return {}
  return JSON.parse(readFileSync(CACHE_PATH, 'utf8'))
}

function writeCache(cache) {
  mkdirSync(dirname(CACHE_PATH), { recursive: true })
  writeJsonFile(CACHE_PATH, cache)
}

function buildRelatedDetails(data, cache) {
  const related = {}
  for (const name of collectReferenceNames(data)) {
    const detail = findCachedDetail(cache, name)
    if (!detail) continue
    related[name] = {
      itemName: detail.itemName || name,
      itemId: detail.itemId,
      itemUrl: detail.itemUrl,
      itemIcon: detail.itemIcon,
      itemDescription: detail.itemDescription,
    }
  }
  return related
}

function buildEffectDetails(data, cache) {
  const effects = {}
  for (const name of collectEffectNames(data)) {
    const detail = findCachedDetail(cache, name)
    if (!detail) continue
    effects[name] = {
      itemName: detail.itemName || name,
      itemId: detail.itemId,
      itemUrl: detail.itemUrl,
      itemIcon: detail.itemIcon,
      itemDescription: detail.itemDescription,
    }
  }
  return effects
}

function buildCardDetails(cache, cardNames) {
  const cards = {}
  for (const name of cardNames) {
    const detail = findCachedDetail(cache, name)
    if (!detail) continue
    cards[name] = {
      itemName: detail.itemName || name,
      itemId: detail.itemId,
      itemUrl: detail.itemUrl,
      itemIcon: detail.itemIcon,
      itemDescription: detail.itemDescription,
      cardSlot: parseCardSlot(detail.itemDescription),
    }
  }
  return cards
}

function applyDetails(data, cache) {
  let applied = 0
  for (const npc of data) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        const detail = cache[equip.equipName]
        if (!detail || detail.status !== 'ok') continue
        const meta = parseEquipMeta(detail.itemDescription)
        equip.itemId = detail.itemId
        equip.itemUrl = detail.itemUrl
        equip.itemIcon = detail.itemIcon
        equip.itemDescription = detail.itemDescription
        equip.equipSlot = meta.equipSlot || equip.equipSlot || ''
        equip.equipPosition = meta.equipPosition || equip.equipPosition || ''
        equip.equipJob = meta.equipJob || equip.equipJob || ''
        applied++
      }
    }
  }
  return applied
}

async function main() {
  const refresh = process.argv.includes('--refresh')
  const cardsOnly = process.argv.includes('--cards-only')
  // ネットワーク取得をスキップし、既存キャッシュからデータ再生成のみ行う。
  // スクレイプ後に装備説明（itemDescription）を再適用したいときに使う。
  const offline = process.argv.includes('--offline')
  const limitArg = process.argv.find(arg => arg.startsWith('--limit='))
  const limit = limitArg ? Number.parseInt(limitArg.split('=')[1], 10) : 0

  const data = JSON.parse(readFileSync(DATA_PATH, 'utf8'))
  const cache = readCache()
  const cardNames = collectCardNames()
  const names = cardsOnly
    ? cardNames
    : [...new Set([...collectEquipNames(data), ...collectReferenceNames(data), ...collectEffectNames(data), ...cardNames])]
  const targets = offline ? [] : names.filter(name => refresh || !cache[name])
  const limitedTargets = limit > 0 ? targets.slice(0, limit) : targets

  let ok = 0
  let missed = 0
  let failed = 0

  for (let i = 0; i < limitedTargets.length; i++) {
    const name = limitedTargets[i]
    try {
      const item = await searchOfficialItem(name)
      if (!item) {
        cache[name] = { status: 'missed' }
        missed++
        console.log(`[${i + 1}/${limitedTargets.length}] missed: ${name}`)
        await wait(150)
        continue
      }

      const detail = await fetchOfficialDetail(item)
      cache[name] = { status: 'ok', ...detail }
      ok++
      console.log(`[${i + 1}/${limitedTargets.length}] ok: ${name}`)
      await wait(150)
    } catch (error) {
      cache[name] = { status: 'failed', message: error instanceof Error ? error.message : String(error) }
      failed++
      console.log(`[${i + 1}/${limitedTargets.length}] failed: ${name} (${cache[name].message})`)
      await wait(500)
    }

    if ((i + 1) % 25 === 0) writeCache(cache)
  }

  const applied = applyDetails(data, cache)
  // ROラトリオのローカルデータ（item.dat.js）がない環境でも、装備説明の取得結果を保存できるようにする。
  // equipSlotは説明文（系列）から既に補完されるため、ここで失敗しても致命的ではない。
  let ratorioMeta = { filled: 0, missed: [] }
  try {
    ratorioMeta = await applyRatorioEquipMeta(data)
  } catch (error) {
    console.warn(`skip ratorio equip meta: ${error instanceof Error ? error.message : String(error)}`)
  }
  const related = buildRelatedDetails(data, cache)
  const effects = buildEffectDetails(data, cache)
  const cards = buildCardDetails(cache, cardNames)
  writeCache(cache)
  if (!cardsOnly) writeJsonFile(DATA_PATH, data, 0)
  writeJsonFile(RELATED_OUTPUT, related)
  writeJsonFile(EFFECT_OUTPUT, effects)
  writeJsonFile(CARD_OUTPUT, cards)
  writeEnchantMeta()

  const totalOk = Object.values(cache).filter(entry => entry?.status === 'ok').length
  const totalMissed = Object.values(cache).filter(entry => entry?.status === 'missed').length
  const totalFailed = Object.values(cache).filter(entry => entry?.status === 'failed').length
  console.log(`done: fetched ok=${ok}, missed=${missed}, failed=${failed}`)
  console.log(`cache: ok=${totalOk}, missed=${totalMissed}, failed=${totalFailed}`)
  console.log(`applied equipment rows=${applied}`)
  console.log(`ratorio equipment meta: filled=${ratorioMeta.filled}, missed=${ratorioMeta.missed.length}`)
  console.log(`related item refs=${Object.keys(related).length}`)
  console.log(`effect details=${Object.keys(effects).length}`)
  console.log(`card details=${Object.keys(cards).length}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
