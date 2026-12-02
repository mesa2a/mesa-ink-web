import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeEnchantMeta } from './enchant-meta.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT = resolve(__dirname, '..', 'public', 'data', 'special-enchant.json')
const RELATED_ITEMS = resolve(__dirname, '..', 'public', 'data', 'enchant-related-items.json')
const BASE = 'https://ragnarokonline.gungho.jp/gameguide/system/equip-powerup/'
const EXPAND_BASE = 'https://ragnarokonline.gungho.jp/gameguide/system/expand-item/'

const SOURCES = {
  special: `${BASE}special-enchant.html`,
  glastheim: `${EXPAND_BASE}glastheim.html`,
  oldSeries: `${EXPAND_BASE}old-series.html`,
  whiteknight: `${BASE}whiteknight-enchant.html`,
  rockridge: `${BASE}rockridge.html`,
  illusion: `${BASE}illusion-enchant.html`,
  excelion: `${BASE}excelion-enchant.html`,
  ilusion: `${BASE}ilusion-enchant.html`,
  ex: `${BASE}ex-enchant.html`,
  believers: `${BASE}believers-enchant.html`,
  repairMemory: `${BASE}repair_memory-enchant.html`,
  kris: `${BASE}kris-enchant.html`,
  lova: `${BASE}lova-collabo.html`,
  star: `${EXPAND_BASE}star.html`,
  biosphere: `${EXPAND_BASE}biosphere.html`,
  gluttony: `${EXPAND_BASE}gluttony.html`,
  hallOfLife: `${EXPAND_BASE}hall-of-life.html`,
  dGlacier: `${EXPAND_BASE}d-glacier.html`,
  glacierArmor: `${EXPAND_BASE}glacier-armor.html`,
  glacier: `${EXPAND_BASE}glacier.html`,
  snowflower: `${EXPAND_BASE}snowflower.html`,
  graywolf: `${EXPAND_BASE}graywolf.html`,
  fides: `${EXPAND_BASE}fides.html`,
  geffenNightArena: `${EXPAND_BASE}geffen_night_arena.html`,
  clockTowerUnknown: `${EXPAND_BASE}clock-tower-unknown-space.html`,
  circletOfTime: `${EXPAND_BASE}circlet-of-time.html`,
  fourthLibrary: `${BASE}4th-lib.html`,
  celestialSets: 'https://ragnarokonline.gungho.jp/gameguide/equipment/set/celestial.html',
  houseOfMysteries: `${BASE}house-of-Mysteries.html`,
  heroAirCrashBoots: `${EXPAND_BASE}hero_air_crash_boots.html`,
  poenitentia: `${EXPAND_BASE}poenitentia.html`,
  gaebolg: `${EXPAND_BASE}gaebolg.html`,
  yorscalp: `${EXPAND_BASE}yorscalp.html`,
  sepulchrumHonoris: `${EXPAND_BASE}sepulchrum-honoris.html`,
  tangledMagic: `${EXPAND_BASE}tangled-magic.html`,
  thanatosMemoryAccessories: `${EXPAND_BASE}thanatosmemory-accessories.html`,
  singularityThanatosTower: `${EXPAND_BASE}singularity-thanatos-tower.html`,
  ysf01: `${EXPAND_BASE}robeofawakening/ysf01.html`,
}

function stripTags(html = '') {
  return html
    .replace(/<br\s*\/?>/gi, ' | ')
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseAttrs(attrText = '') {
  const attrs = {}
  for (const m of attrText.matchAll(/([a-z]+)="([^"]*)"/gi)) {
    attrs[m[1].toLowerCase()] = m[2]
  }
  return attrs
}

function parseTables(html) {
  return [...html.matchAll(/<table[^>]*>([\s\S]*?)<\/table>/gi)].map((tableMatch) => {
    const rows = []
    const carry = []

    for (const tr of tableMatch[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const row = []
      let col = 0

      while (carry[col]) {
        row[col] = carry[col].cell
        if (--carry[col].left <= 0) delete carry[col]
        col++
      }

      for (const cell of tr[1].matchAll(/<(td|th)([^>]*)>([\s\S]*?)<\/\1>/gi)) {
        while (carry[col]) {
          row[col] = carry[col].cell
          if (--carry[col].left <= 0) delete carry[col]
          col++
        }

        const attrs = parseAttrs(cell[2])
        const colspan = Number.parseInt(attrs.colspan || '1', 10)
        const rowspan = Number.parseInt(attrs.rowspan || '1', 10)
        const parsed = {
          tag: cell[1].toLowerCase(),
          html: cell[3],
          text: stripTags(cell[3]),
        }

        for (let i = 0; i < colspan; i++) {
          row[col + i] = parsed
          if (rowspan > 1) carry[col + i] = { cell: parsed, left: rowspan - 1 }
        }
        col += colspan
      }

      if (row.some(Boolean)) rows.push(row)
    }

    return rows
  })
}

function splitList(text = '') {
  return text
    .split(/\s*\|\s*|、|，|\n/)
    .map(s => s.trim())
    .filter(Boolean)
}

function cleanEffect(effect) {
  return effect
    .replace(/^※.+$/, '')
    .replace(/^（\d+）/, '')
    .replace(/\.$/, '')
    .trim()
}

function isEffect(effect) {
  if (!effect || effect === '-' || effect === '─' || effect === '何もつけない') return false
  if (/[\u5931\u6557\u6d88\u6ec5]|\u5bfe\u8c61\u30a2\u30a4\u30c6\u30e0|\u30ab\u30fc\u30c9\u30b9\u30ed\u30c3\u30c8|\u9078\u629e\u51fa\u6765\u307e\u3059/.test(effect)) return false
  if (/^\d+$/.test(effect)) return false
  if (effect.includes('手数料') || effect.includes('必要個数')) return false
  if (effect.length > 80) return false
  return true
}

function splitEffects(text = '') {
  return [...new Set(splitList(text)
    .flatMap(effect => effect
      .replace(/(魔力[12]|大聖堂1|攻撃速度[12])\s+(?=先鋭2|消費SP-\d+%)/g, '$1,')
      .split(/[、，,]/))
    .map(cleanEffect)
    .filter(isEffect))]
}

function effectsFromCells(cells = []) {
  return cells.flatMap(cell => splitEffects(cell?.text || ''))
}

function normalizeDigits(text = '') {
  return text.replace(/[０-９]/g, char => String.fromCharCode(char.charCodeAt(0) - 0xFEE0))
}

function normalizePackageName(name = '') {
  return normalizeDigits(name).replace(/\s+/g, '')
}

function namesFromCell(text = '') {
  return splitList(text).filter(name => name.includes('[') || name.includes('シリーズ') || name.includes('時空マント') || name.includes('クリス'))
}

function equipmentNamesFromCell(text = '') {
  const bracketedNames = [...text.matchAll(/[^\s|、，]+?\[\d+\]/g)].map(match => match[0].trim())
  if (bracketedNames.length > 0) return [...new Set(bracketedNames)]

  return splitList(text)
    .map(name => name.trim())
    .filter(name => name.includes('['))
}

function inferEquipmentOptions(equipName = '') {
  if (/クラウン|サークレット|ヘルム/.test(equipName)) {
    return { equipSlot: '兜', equipPosition: '上段' }
  }
  if (/マント|マフラー|スカーフ|ポールドロン/.test(equipName)) {
    return { equipSlot: '肩にかける物' }
  }
  if (/ブーツ|シューズ/.test(equipName)) {
    return { equipSlot: '靴' }
  }
  if (/アーマー|メイル|スーツ|制服|ローブ/.test(equipName)) {
    return { equipSlot: '鎧' }
  }
  // 「ガトリングガン」に含まれる「リング」をアクセサリーと誤判定しないよう、武器を先に判定する。
  if (/ソード|剣|杖|弓|カタール|斧|槍|鈍器|ナックル|楽器|鞭|短剣|ライフル|ショットガン|ガトリングガン|グレネードガン/.test(equipName)) {
    return { equipSlot: '武器' }
  }
  if (/リング|ネックレス|ペンダント|イヤリング|野牛の角/.test(equipName)) {
    return { equipSlot: 'アクセサリー' }
  }
  return {}
}

function makeNpc(id, name, sourceUrl, packages = []) {
  return { id: `extra_${id}`, name, sourceUrl, packages }
}

function makePackage(name, sourceUrl, equipments, description = '') {
  return { name, description, sourceUrl, equipments: equipments.filter(e => e.slots.some(s => s.effects.length > 0)) }
}

function makeEquipment(equipName, { equipSlot = '', equipPosition = '', equipJob = '', canFail = false, noFail = false } = {}) {
  return { equipName, equipSlot, equipPosition, equipJob, canFail, noFail, slots: [] }
}

function addSlot(equipment, label, effects, refineRequired = 0) {
  const uniqueEffects = [...new Set(effects.map(cleanEffect).filter(isEffect))]
  if (uniqueEffects.length === 0) return
  const existing = equipment.slots.find(s => s.label === label && s.refineRequired === refineRequired)
  if (existing) {
    existing.effects = [...new Set([...existing.effects, ...uniqueEffects])]
  } else {
    equipment.slots.push({ label, refineRequired, effects: uniqueEffects })
  }
}

function extractRefineRequired(text = '') {
  const match = normalizeDigits(text).match(/精錬値\s*(\d+)以上|精錬値(\d+)/)
  return match ? Number.parseInt(match[1] || match[2], 10) : 0
}

function extractRuleDescription(table) {
  if (!table) return ''
  const parts = []
  for (const row of table) {
    const label = row[0]?.text || ''
    const values = [...new Set(row.slice(1).map(cell => cell?.text).filter(Boolean))]
    if (/エンチャント手数料|必要な.*精錬値|超越段階|成功率|失敗時/.test(label) && values.length > 0) {
      parts.push(`${label}: ${values.join(' / ')}`)
    }
  }
  return parts.join('、')
}

function findTableHeaderIndex(row, pattern) {
  return row.findIndex(cell => pattern.test(cell?.text || ''))
}

function parseExpandTargetTables(html, { id, name, sourceUrl, packagePrefix, defaultDescription = '' }) {
  const tables = parseTables(html)
  const packages = []
  let lastRuleTable = null

  for (const table of tables) {
    const header = table[0]?.map(cell => cell?.text || '') || []
    const isRuleTable = header.some(text => /エンチャント.*ルール|エンチャント手数料/.test(text))
      || table.some(row => /エンチャント手数料/.test(row[0]?.text || ''))
    if (isRuleTable) {
      lastRuleTable = table
      continue
    }

    const targetIndex = findTableHeaderIndex(table[0] || [], /対象アイテム/)
    const slotIndex = findTableHeaderIndex(table[0] || [], /対象(?:箇所|スロット)/)
    const effectIndex = findTableHeaderIndex(table[0] || [], /^(?:エンチャント)?効果(?:\s|$|（)/)
    if (targetIndex < 0 || slotIndex < 0 || effectIndex < 0) continue

    const equipments = new Map()
    for (const row of table.slice(1)) {
      const equipNames = equipmentNamesFromCell(row[targetIndex]?.text || '')
      const slotText = (row[slotIndex]?.text || '').replace(/\s*\|\s*/g, ' ')
      const normalizedSlotText = normalizeDigits(slotText)
      const label = /^\d+$/.test(normalizedSlotText) ? `第${normalizedSlotText}スロット` : slotText
      const effects = splitEffects(row[effectIndex]?.text || '')
      if (!label || equipNames.length === 0 || effects.length === 0) continue

      for (const equipName of equipNames) {
        const equipment = getOrCreateEquipment(equipments, equipName, { noFail: true, ...inferEquipmentOptions(equipName) })
        addSlot(equipment, label, effects, extractRefineRequired(label))
      }
    }

    if (equipments.size > 0) {
      const description = extractRuleDescription(lastRuleTable) || defaultDescription
      packages.push(makePackage(`${packagePrefix} ${packages.length + 1}`, sourceUrl, [...equipments.values()], description))
    }
  }

  return makeNpc(id, name, sourceUrl, packages)
}

function getOrCreateEquipment(map, equipName, options) {
  if (!map.has(equipName)) map.set(equipName, makeEquipment(equipName, options))
  const equipment = map.get(equipName)
  if (options?.equipSlot && !equipment.equipSlot) equipment.equipSlot = options.equipSlot
  if (options?.equipPosition && !equipment.equipPosition) equipment.equipPosition = options.equipPosition
  if (options?.equipJob && !equipment.equipJob) equipment.equipJob = options.equipJob
  return equipment
}

function equipBaseName(equipName) {
  return equipName.replace(/\[\d+\]/g, '[]')
}

function equipLookupKey(equipName = '') {
  return equipName.replace(/\[\d+\]/g, '').trim()
}

function copyEquipmentDetails(equipment, details) {
  if (!details) return
  if (details.itemId && !equipment.itemId) equipment.itemId = details.itemId
  if (details.itemUrl && !equipment.itemUrl) equipment.itemUrl = details.itemUrl
  if (details.itemIcon && !equipment.itemIcon) equipment.itemIcon = details.itemIcon
  if (details.itemDescription && !equipment.itemDescription) equipment.itemDescription = details.itemDescription
  if (details.itemDescription) {
    const equipSlot = details.itemDescription.match(/^系列\s*:\s*(.+)$/m)?.[1]?.trim() || ''
    const equipPosition = details.itemDescription.match(/^位置\s*:\s*(.+)$/m)?.[1]?.trim() || ''
    const equipJob = details.itemDescription.match(/^装備\s*:\s*(.+)$/m)?.[1]?.trim() || ''
    // 名前からの推測値より、公式アイテム説明のメタデータを常に優先する。
    if (equipSlot) equipment.equipSlot = equipSlot
    if (equipPosition) equipment.equipPosition = equipPosition
    if (equipJob) equipment.equipJob = equipJob
  }
  if (details.itemName && !equipment.equipName.includes('[')) equipment.equipName = details.itemName
}

function hydrateEquipmentDetails(npcs, existing) {
  const detailsByName = new Map()

  for (const npc of existing) {
    for (const pkg of npc.packages || []) {
      for (const equip of pkg.equipments || []) {
        if (!equip.equipName) continue
        detailsByName.set(equip.equipName, equip)
        detailsByName.set(equipLookupKey(equip.equipName), equip)
      }
    }
  }

  try {
    const related = JSON.parse(readFileSync(RELATED_ITEMS, 'utf-8'))
    for (const [name, details] of Object.entries(related)) {
      detailsByName.set(name, details)
      if (details?.itemName) {
        detailsByName.set(details.itemName, details)
        detailsByName.set(equipLookupKey(details.itemName), details)
      }
    }
  } catch (error) {
    console.warn(`Skipped equipment detail hydration: ${error.message}`)
  }

  for (const npc of npcs) {
    for (const pkg of npc.packages || []) {
      for (const equip of pkg.equipments || []) {
        copyEquipmentDetails(equip, detailsByName.get(equip.equipName) || detailsByName.get(equipLookupKey(equip.equipName)))
      }
    }
  }
}

function buildSpecialFailureRules(html) {
  const rules = new Map()
  const npcMatches = [...html.matchAll(/<h3[^>]*>[\s\S]*?NPC「([^」]+)」[\s\S]*?<\/h3>/gi)]

  for (let i = 0; i < npcMatches.length; i++) {
    const npcName = npcMatches[i][1]
    const start = npcMatches[i].index + npcMatches[i][0].length
    const end = i + 1 < npcMatches.length ? npcMatches[i + 1].index : html.length
    const section = stripTags(html.slice(start, end))
    const groupMatches = [...section.matchAll(/グループ([0-9０-９]+)\s+エンチャント手数料/g)]

    for (let j = 0; j < groupMatches.length; j++) {
      const groupStart = groupMatches[j].index
      const groupEnd = j + 1 < groupMatches.length ? groupMatches[j + 1].index : section.length
      const groupText = section.slice(groupStart, groupEnd)
      const ruleText = groupText.slice(0, groupText.indexOf('対象アイテム名') > -1 ? groupText.indexOf('対象アイテム名') : groupText.length)
      const groupName = `グループ${normalizeDigits(groupMatches[j][1])}`
      let failureType = 'unknown'
      const failText = ruleText.match(/エンチャント失敗時\s*(.*?)\s*(?:エンチャント効果|その他|対象アイテム名|$)/)?.[1] || ''

      if (/消滅|破壊/.test(failText)) {
        failureType = 'destroy'
      } else if (/^[ー－-]$/.test(failText.trim()) || /エンチャント成功率\s*100%/.test(ruleText)) {
        failureType = 'safe'
      }

      rules.set(`${npcName}\t${groupName}`, failureType)
    }
  }

  return rules
}

function inferSlotFailureType(npc, pkg, equip, slot, specialFailureRules = new Map()) {
  const text = `${npc.name} ${pkg.name || ''} ${pkg.description || ''} ${equip.equipName} ${slot.label} ${(slot.effects || []).join(' ')}`
  const specialRule = specialFailureRules.get(`${npc.name}\t${normalizePackageName(pkg.name)}`)

  if (npc.id === 'extra_illusion') {
    return /3段階目|第3スロット/.test(slot.label) ? 'safe' : 'destroy'
  }

  // 公式ページに失敗時の明記はありませんが、実プレイ上は破壊なしとして扱います。
  if (npc.id === 'extra_whiteknight') return 'safe'
  if (npc.name === 'マヅナイ') return 'destroy'
  if (npc.name === 'マイケル' && pkg.name === 'ラグナロクオンライン 20thアニバーサリーブック') return 'safe'
  if (npc.id === 'extra_ex') return 'safe'
  if (/カードスロット追加|スロット追加|スロットエンチャント/.test(text)) return 'destroy'
  if (/失敗[^。]*?(?:消失|破壊|なくなってしまいます)/.test(text)) return 'destroy'
  if (equip.noFail) return 'safe'
  if (specialRule === 'safe' || specialRule === 'destroy') return specialRule
  if (equip.canFail) return 'destroy'
  if (/必ず成功|100%成功|成功率\s*100%|エンチャント失敗時\s*[ー－-]/.test(text)) return 'safe'
  return 'unknown'
}

function normalizeFailureData(npcs, specialFailureRules = new Map()) {
  const slotAddedSafeBases = new Set()

  for (const npc of npcs) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        if (equip.canFail && /\[0\]/.test(equip.equipName)) slotAddedSafeBases.add(equipBaseName(equip.equipName))
      }
    }
  }

  for (const npc of npcs) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        if (!equip.canFail && !equip.noFail && /\[1\]/.test(equip.equipName) && slotAddedSafeBases.has(equipBaseName(equip.equipName))) {
          equip.noFail = true
        }

        for (const slot of equip.slots) {
          slot.failureType = inferSlotFailureType(npc, pkg, equip, slot, specialFailureRules)
        }

        const failureTypes = new Set(equip.slots.map(slot => slot.failureType))
        equip.noFail = failureTypes.size > 0 && failureTypes.size === 1 && failureTypes.has('safe')
        equip.canFail = failureTypes.has('destroy')
      }
    }
  }

  return npcs
}

function parseWhiteKnight(html) {
  const table = parseTables(html)[0]
  const row = table?.[1]
  if (!row) return null
  const equipments = new Map()
  const equipNames = namesFromCell(row[0].text)
  const labels = table[0].slice(1).map(c => c.text.replace(/\s*\|\s*/g, ' '))

  for (const equipName of equipNames) {
    const equipment = getOrCreateEquipment(equipments, equipName, { noFail: false })
    for (let i = 1; i < row.length; i++) addSlot(equipment, labels[i - 1] || `エンチャント${i}`, splitEffects(row[i].text))
  }

  return makeNpc('whiteknight', '白の騎士団', SOURCES.whiteknight, [
    makePackage('白の騎士団エンチャント', SOURCES.whiteknight, [...equipments.values()]),
  ])
}

function parseRockridge(html) {
  const [itemTable, effectTable] = parseTables(html)
  const equipments = new Map()

  for (const row of itemTable.slice(1)) {
    const equipName = row[0]?.text
    const equipSlot = row[1]?.text
    if (equipName) getOrCreateEquipment(equipments, equipName, { equipSlot, canFail: true })
  }

  for (const row of effectTable.slice(1)) {
    const targetPart = row[0]?.text
    const slotLabel = row[1]?.text
    const effects = splitEffects(row[2]?.text)
    for (const equipment of equipments.values()) {
      if (equipment.equipSlot === targetPart) addSlot(equipment, slotLabel, effects)
    }
  }

  return makeNpc('rockridge', 'ロックリッジ', SOURCES.rockridge, [
    makePackage('ロックリッジエンチャント', SOURCES.rockridge, [...equipments.values()], 'ロックリッジコインを使用'),
  ])
}

function parseIllusion(html) {
  const tables = parseTables(html)
  const itemTable = tables[1]
  const equipments = new Map()
  const headers = itemTable[0].map(c => c.text.replace(/\s*\|\s*/g, ' '))

  for (const row of itemTable.slice(1)) {
    const equipSlot = row[0]?.text
    const equipNames = namesFromCell(row[1]?.text)
    for (const equipName of equipNames) {
      const equipment = getOrCreateEquipment(equipments, equipName, {
        equipSlot,
        equipPosition: equipSlot === '兜' ? '上段' : '',
        noFail: true,
      })
      for (let i = 2; i < row.length; i++) addSlot(equipment, headers[i] || `段階${i - 1}`, splitEffects(row[i]?.text))
    }
  }

  return makeNpc('illusion', 'イリュージョン', SOURCES.illusion, [
    makePackage('イリュージョンエンチャント', SOURCES.illusion, [...equipments.values()], '幻想の石を使用'),
  ])
}

function parseExcelion(html) {
  const tables = parseTables(html)
  const targetNames = tables[0].map(row => row[0]?.text).filter(Boolean)
  const equipments = new Map(targetNames.map(name => [name, makeEquipment(name, { noFail: true })]))

  const targetMap = new Map([
    ['エクセリオンスーツ', 'エクセリオンスーツ[0]'],
    ['エクセリオンウィング', 'エクセリオンウィング[0]'],
    ['エクセリオンレッグ', 'エクセリオンレッグ[0]'],
    ['エクセリオンシールド', 'エクセリオンシールド[1]'],
  ])

  for (const table of tables.slice(1)) {
    const effectNames = table[0].slice(1).map(c => c.text).filter(isEffect)
    for (const row of table.slice(3)) {
      const label = row[0]?.text || ''
      const targetKey = [...targetMap.keys()].find(key => label.includes(key))
      const equipName = targetKey ? targetMap.get(targetKey) : ''
      if (!equipName || !equipments.has(equipName)) continue
      const equipment = equipments.get(equipName)
      for (let i = 1; i < row.length; i++) {
        const maxCount = Number.parseInt(row[i]?.text || '0', 10)
        if (maxCount > 0) addSlot(equipment, `エクセリオンエンチャント（最大${maxCount}個）`, [effectNames[i - 1]])
      }
    }
  }

  return makeNpc('excelion', 'エクセリオン', SOURCES.excelion, [
    makePackage('エクセリオンエンチャント', SOURCES.excelion, [...equipments.values()], '設計図を装着'),
  ])
}

function parseIlusion(html) {
  const tables = parseTables(html)
  const partNames = {
    '鎧': ['イルシオンスーツI', 'イルシオンスーツII'],
    '肩': ['イルシオンウィングI', 'イルシオンウィングII', 'イルシオンウィングIII'],
    '靴': ['イルシオンレッグI', 'イルシオンレッグII'],
    '盾': ['イルシオンシールドI', 'イルシオンシールドII', 'イルシオンシールドIII'],
    'ア': ['イルシオンチップα-I', 'イルシオンチップα-II', 'イルシオンチップβ-I', 'イルシオンチップβ-II'],
  }
  const equipments = new Map()

  for (const table of tables) {
    const header = table[0].map(c => c.text)
    const packageLabel = header[0]
    for (const row of table.slice(1)) {
      const effect = row[0]?.text
      if (!isEffect(effect)) continue
      for (let i = 1; i < header.length; i++) {
        const maxCount = Number.parseInt(row[i]?.text || '0', 10)
        const equipNames = partNames[header[i]] || []
        if (maxCount <= 0 || equipNames.length === 0) continue
        const equipSlot = header[i] === 'ア' ? 'アクセサリー' : header[i] === '肩' ? '肩にかける物' : header[i]
        for (const equipName of equipNames) {
          const equipment = getOrCreateEquipment(equipments, equipName, { equipSlot, noFail: true })
          addSlot(equipment, `${packageLabel}（最大${maxCount}個）`, [effect])
        }
      }
    }
  }

  return makeNpc('ilusion', 'イルシオン', SOURCES.ilusion, [
    makePackage('イルシオンエンチャント', SOURCES.ilusion, [...equipments.values()], '改造モジュール・設計図を使用'),
  ])
}

function parseExEnchant(html) {
  const tables = parseTables(html)
  const equipment = makeEquipment('時空マント[1]', { equipSlot: '肩にかける物', canFail: false })
  tables.forEach((table, tableIndex) => {
    const material = tableIndex === 0 ? '時の砂 6個' : '巨神蛇の皮'
    const headers = table[0].map(c => c.text.replace(/\s*\|\s*/g, ' '))
    for (const row of table.slice(1)) {
      for (let i = 0; i < row.length; i++) addSlot(equipment, `${material}: ${headers[i] || `第${i + 1}エンチャント`}`, splitEffects(row[i]?.text))
    }
  })

  return makeNpc('ex', 'エクス', SOURCES.ex, [
    makePackage('エクスエンチャント', SOURCES.ex, [equipment], '時の砂または巨神蛇の皮を使用'),
  ])
}

function parseSimpleAccessory(html, id, name, sourceUrl, equipName) {
  const tables = parseTables(html)
  const equipment = makeEquipment(equipName, { equipSlot: 'アクセサリー', noFail: true })
  tables.forEach((table, i) => {
    const effects = table.flat().map(cell => cell?.text).filter(Boolean).filter(isEffect)
    addSlot(equipment, `第${i + 1}エンチャント`, effects)
  })

  return makeNpc(id, name, sourceUrl, [
    makePackage(`${name}エンチャント`, sourceUrl, [equipment]),
  ])
}

function parseKris(html) {
  const table = parseTables(html)[0]
  const equipment = makeEquipment('クリス[1]', { equipSlot: '短剣', canFail: true })
  for (const row of table) {
    addSlot(equipment, row[0]?.text || 'エンチャント', splitEffects(row[1]?.text))
  }

  return makeNpc('kris', 'クリス', SOURCES.kris, [
    makePackage('クリスエンチャント', SOURCES.kris, [equipment], '高級武器の箱産クリスを対象'),
  ])
}

function parseLova(html) {
  const table = parseTables(html)[0]
  const equipment = makeEquipment('幻影の刻印[0]', { equipSlot: 'アクセサリー', noFail: true })
  for (const row of table.slice(1)) {
    const effect = row[0]?.text
    if (isEffect(effect)) addSlot(equipment, '刻印エンチャント', [effect])
  }

  return makeNpc('lova', '刻印', SOURCES.lova, [
    makePackage('刻印エンチャント', SOURCES.lova, [equipment], 'マナの欠片を使用'),
  ])
}

function parseStar() {
  const firstSlotBaseEffects = ['Str+10', 'Agi+10', 'Vit+10', 'Int+10', 'Dex+10', 'Luk+10', '詠唱妨害不可']
  const nebulaEffects = ['力', '俊敏', '体力', '知力', '技巧', '幸運']
    .flatMap(type => [1, 2, 3].map(rank => `星雲の精髄(${type}${rank})`))
  const secondSlotEffects = ['英雄の凱歌', '厄災の魔将', '起源の王', '殺意の怨念', '豊穣の女神', '異境の統轄者', '知識の探求者', '最果ての支配者']
  const thirdSlotEffects = ['魔獣の爪牙', '不滅の肉体', '叡知の王冠', '根源への到達', '蒼穹の覇者', '天与の才']
  const slotDefinitions = [
    {
      label: '第1エンチャント (第4スロット / 星雲アップグレード含む)',
      effects: [...firstSlotBaseEffects, ...nebulaEffects],
    },
    {
      label: '第2エンチャント (第3スロット)',
      effects: secondSlotEffects,
    },
    {
      label: '第3エンチャント (第2スロット)',
      effects: thirdSlotEffects,
    },
  ]

  const makeStarEquipment = (equipName) => {
    const equipment = makeEquipment(equipName, {
      equipSlot: 'アクセサリー(1)',
      equipPosition: '-',
      equipJob: '4次職 拡張4次職',
      noFail: true,
    })
    for (const slot of slotDefinitions) addSlot(equipment, slot.label, slot.effects)
    return equipment
  }

  const group1Names = [
    '星座の印章(力)[1]',
    '星座の印章(体力)[1]',
    '星座の印章(聡明)[1]',
    '星座の印章(魔力)[1]',
    '星座の印章(集中)[1]',
    '星座の印章(創造)[1]',
  ]

  return makeNpc('star', '星座の塔', SOURCES.star, [
    makePackage(
      '星座の塔エンチャント グループ1',
      SOURCES.star,
      group1Names.map(makeStarEquipment),
      '「メテオライトの粉」100個～1000個。第1エンチャントは「生命の光」「生命の真理」による星雲アップグレードを含む'
    ),
    makePackage(
      '星座の塔エンチャント グループ2',
      SOURCES.star,
      [makeStarEquipment('星座の印章[1]')],
      '「メテオライトの粉」100個～1000個。第1エンチャントは「生命の真理」による星雲アップグレードを含む'
    ),
  ])
}

function parseGlastheim(html) {
  const tables = parseTables(html)
  const temporalBoots = [
    '力の時空ブーツ[0]',
    '俊敏の時空ブーツ[0]',
    '体力の時空ブーツ[0]',
    '知力の時空ブーツ[0]',
    '技巧の時空ブーツ[0]',
    '幸運の時空ブーツ[0]',
  ]
  const slottedTemporalBoots = temporalBoots.map(name => name.replace('[0]', '[1]'))

  const makeBoots = (names, options = {}) => names.map(name => makeEquipment(name, {
    equipSlot: '靴',
    equipPosition: '-',
    equipJob: '全ての職業',
    ...options,
  }))

  const normalFirst = makeBoots(temporalBoots)
  const normalFirstEffects = effectsFromCells((tables[0] || []).slice(2).flatMap(row => row.slice(2)))
  for (const equip of normalFirst) {
    addSlot(equip, '第1エンチャント (第4スロット)', normalFirstEffects)
  }

  const normalSecond = makeBoots(temporalBoots, { noFail: true })
  const normalSecondEffects = effectsFromCells((tables[1] || []).slice(1).flatMap(row => row))
  for (const equip of normalSecond) {
    addSlot(equip, '第2エンチャント (第3スロット)', normalSecondEffects)
  }

  const superBoots = makeBoots(slottedTemporalBoots)
  const superSlots = [
    ['第1エンチャント (第4スロット / 超時空)', tables[2]],
    ['第2エンチャント (第3スロット / 超時空)', tables[3]],
    ['第4エンチャント (第2スロット / 超時空)', tables[4]],
  ]
  for (const equip of superBoots) {
    for (const [label, table] of superSlots) {
      addSlot(equip, label, effectsFromCells((table || []).slice(1).flatMap(row => row)))
    }
  }

  return makeNpc('glastheim', '時空ブーツ', SOURCES.glastheim, [
    makePackage('時空ブーツエンチャント 第1', SOURCES.glastheim, normalFirst, '第1エンチャントに失敗した上位の時空ブーツは消失します。'),
    makePackage('時空ブーツエンチャント 第2', SOURCES.glastheim, normalSecond, '第2エンチャントは必ず成功します。'),
    makePackage('超時空エンチャント', SOURCES.glastheim, superBoots, '選択した効果によって成功率が異なります。成否後の装備状態は公式ページ本文からは明確に読み取れないため、未確定として扱います。'),
  ])
}

function parseOldSeries(html) {
  const tables = parseTables(html)
  const oldNames = (tables[8] || [])
    .slice(1)
    .map(row => row[0]?.text)
    .filter(name => name && /\[\d+\]/.test(name))

  const oldEquipments = oldNames.map(name => makeEquipment(name, {
    equipSlot: '兜',
    equipPosition: '上段',
    equipJob: '3次職',
  }))
  for (const equip of oldEquipments) {
    addSlot(equip, '第4スロット (精錬値0～7)', effectsFromCells((tables[0] || []).slice(1).flatMap(row => row)), 0)
    addSlot(equip, '第4スロット (精錬値8)', effectsFromCells((tables[1] || []).slice(1).flatMap(row => row)), 8)
    addSlot(equip, '第4スロット (精錬値9以上)', effectsFromCells((tables[2] || []).slice(1).flatMap(row => row)), 9)
    addSlot(equip, '第2スロット (精錬値0以上)', effectsFromCells((tables[3] || []).slice(1).flatMap(row => row)), 0)
    addSlot(equip, '獄エンチャント (精錬値8以上 / 成功率100%)', ['獄'], 8)
  }

  const ring = makeEquipment('古びた派遣隊の指輪[0]', {
    equipSlot: 'アクセサリー',
    equipPosition: '-',
    equipJob: '全ての職業',
    noFail: true,
  })
  addSlot(ring, '第4スロット', effectsFromCells((tables[4] || []).slice(1).flatMap(row => row)))
  addSlot(ring, '第3スロット', effectsFromCells((tables[5] || []).slice(1).flatMap(row => row)))
  addSlot(ring, '第2スロット', effectsFromCells((tables[6] || []).slice(1).flatMap(row => row)))

  const paradise = makeEquipment('パラダイスロスト[1]', {
    equipSlot: 'アクセサリー',
    equipPosition: '-',
    equipJob: '全ての職業',
    noFail: true,
  })
  for (const row of (tables[7] || []).slice(1)) {
    addSlot(paradise, (row[0]?.text || '').replace(/^エンチャント効果（(.+)）$/, '$1'), splitEffects(row[1]?.text || ''))
  }

  return makeNpc('old_series', '古びたシリーズ', SOURCES.oldSeries, [
    makePackage('古びたシリーズ思念体エンチャント', SOURCES.oldSeries, oldEquipments, '古びたシリーズの第4スロットと第2スロット、精錬値8以上の獄エンチャントを収録。通常の思念体エンチャントの失敗時挙動は公式ページ本文からは明確に読み取れないため未確定として扱います。'),
    makePackage('古びた派遣隊の指輪 思念体エンチャント', SOURCES.oldSeries, [ring], '失敗なし。任意スロット選択・上書き可能。'),
    makePackage('パラダイスロスト 思念体エンチャント', SOURCES.oldSeries, [paradise], '失敗なし。任意スロット選択・上書き可能。'),
  ])
}

function parseBiosphere(html) {
  return parseExpandTargetTables(html, {
    id: 'biosphere',
    name: 'イスガルド生体圏',
    sourceUrl: SOURCES.biosphere,
    packagePrefix: 'イスガルド生体圏エンチャント',
  })
}

function parseGluttony(html) {
  return parseExpandTargetTables(html, {
    id: 'gluttony',
    name: '貪欲の迷宮',
    sourceUrl: SOURCES.gluttony,
    packagePrefix: '貪欲の迷宮エンチャント',
  })
}

function parseHallOfLife(html) {
  return parseExpandTargetTables(html, {
    id: 'hall_of_life',
    name: '生命の殿堂',
    sourceUrl: SOURCES.hallOfLife,
    packagePrefix: '生命の殿堂エンチャント',
  })
}

function parseDGlacier(html) {
  return parseExpandTargetTables(html, {
    id: 'd_glacier',
    name: 'ディムグレイシア',
    sourceUrl: SOURCES.dGlacier,
    packagePrefix: 'ディムグレイシアエンチャント',
  })
}

function parseGlacierArmor(html) {
  return parseExpandTargetTables(html, {
    id: 'glacier_armor',
    name: 'グレイシア防具',
    sourceUrl: SOURCES.glacierArmor,
    packagePrefix: 'グレイシア防具エンチャント',
  })
}

function parseGlacier(html) {
  return parseExpandTargetTables(html, {
    id: 'glacier',
    name: 'グレイシア',
    sourceUrl: SOURCES.glacier,
    packagePrefix: 'グレイシアエンチャント',
  })
}

function parseSnowflower(html) {
  return parseExpandTargetTables(html, {
    id: 'snowflower',
    name: '雪花',
    sourceUrl: SOURCES.snowflower,
    packagePrefix: '雪花エンチャント',
  })
}

function parseGraywolf(html) {
  return parseExpandTargetTables(html, {
    id: 'graywolf',
    name: 'グレイウルフ',
    sourceUrl: SOURCES.graywolf,
    packagePrefix: 'グレイウルフエンチャント',
  })
}

function parseFides(html) {
  return parseExpandTargetTables(html, {
    id: 'fides',
    name: 'フィデス',
    sourceUrl: SOURCES.fides,
    packagePrefix: 'フィデスエンチャント',
  })
}

function parseGeffenNightArena(html) {
  return parseExpandTargetTables(html, {
    id: 'geffen_night_arena',
    name: 'ゲフェン夜間闘技場',
    sourceUrl: SOURCES.geffenNightArena,
    packagePrefix: 'ゲフェン夜間闘技場エンチャント',
  })
}

function parseClockTowerUnknown(html) {
  return parseExpandTargetTables(html, {
    id: 'clock_tower_unknown',
    name: '時計塔未知の空間',
    sourceUrl: SOURCES.clockTowerUnknown,
    packagePrefix: '時計塔未知の空間エンチャント',
  })
}

function parseCircletOfTime(html) {
  return parseExpandTargetTables(html, {
    id: 'circlet_of_time',
    name: '時間のサークレット',
    sourceUrl: SOURCES.circletOfTime,
    packagePrefix: '時間のサークレットエンチャント',
  })
}

function parseHeroAirCrashBoots(html) {
  return parseExpandTargetTables(html, {
    id: 'hero_air_crash_boots',
    name: '未知なるブーツ',
    sourceUrl: SOURCES.heroAirCrashBoots,
    packagePrefix: '未知なるブーツエンチャント',
  })
}

function parsePoenitentia(html) {
  return parseExpandTargetTables(html, {
    id: 'poenitentia',
    name: 'ポエニテンティア',
    sourceUrl: SOURCES.poenitentia,
    packagePrefix: 'ポエニテンティアエンチャント',
  })
}

function parseGaebolg(html) {
  return parseExpandTargetTables(html, {
    id: 'gaebolg',
    name: 'ゲオルグ',
    sourceUrl: SOURCES.gaebolg,
    packagePrefix: 'ゲオルグエンチャント',
  })
}

function parseYorscalp(html) {
  return parseExpandTargetTables(html, {
    id: 'yorscalp',
    name: 'ヨルスキャールヴ',
    sourceUrl: SOURCES.yorscalp,
    packagePrefix: 'ヨルスキャールヴエンチャント',
  })
}

function parseSepulchrumHonoris(html) {
  return parseExpandTargetTables(html, {
    id: 'sepulchrum_honoris',
    name: 'セプルクルム・ホノリス',
    sourceUrl: SOURCES.sepulchrumHonoris,
    packagePrefix: 'セプルクルム・ホノリスエンチャント',
  })
}

function parseTangledMagic(html) {
  return parseExpandTargetTables(html, {
    id: 'tangled_magic',
    name: 'エントワインドマジカル',
    sourceUrl: SOURCES.tangledMagic,
    packagePrefix: 'エントワインドマジカルエンチャント',
  })
}

function parseThanatosMemoryAccessories(html) {
  return parseExpandTargetTables(html, {
    id: 'thanatos_memory_accessories',
    name: 'タナトスの記憶アクセサリー',
    sourceUrl: SOURCES.thanatosMemoryAccessories,
    packagePrefix: 'タナトスの記憶アクセサリーエンチャント',
  })
}

function parseYsf01(html) {
  return parseExpandTargetTables(html, {
    id: 'ysf01',
    name: 'Y.S.F.0.1',
    sourceUrl: SOURCES.ysf01,
    packagePrefix: 'Y.S.F.0.1エンチャント',
  })
}

function parseFourthLibrary(html) {
  const npc = parseExpandTargetTables(html, {
    id: 'fourth_library',
    name: '天体図書館',
    sourceUrl: SOURCES.fourthLibrary,
    packagePrefix: 'セレスティアルエンチャント',
    defaultDescription: 'セレスティアルシリーズエンチャントメダルを使用。成功率100%、対象スロットを選択して効果を選択。',
  })

  const ring = npc.packages
    .flatMap(pkg => pkg.equipments)
    .find(equipment => equipment.equipName === 'セレスティアルリング[0]')

  if (ring && !ring.slots.some(slot => slot.effects.includes('カードスロット追加'))) {
    ring.slots.push({
      label: 'スロットエンチャント (第1スロット)',
      refineRequired: 0,
      effects: ['カードスロット追加'],
    })
  }

  return npc
}

function parseCelestialInitialSets(html) {
  const tableHtml = [...html.matchAll(/<table[^>]*>([\s\S]*?)<\/table>/gi)]
    .map(match => match[1])
    .find(table => /セット名/.test(stripTags(table)) && /アイテム名/.test(stripTags(table)))

  if (!tableHtml) return null

  const rows = []
  const carry = []

  for (const tr of tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const row = []

    for (let col = 0; col < carry.length; col++) {
      if (!carry[col]) continue
      row[col] = carry[col].cell
      if (--carry[col].left <= 0) delete carry[col]
    }

    let col = 0
    for (const cell of tr[1].matchAll(/<(td|th)([^>]*)>([\s\S]*?)<\/\1>/gi)) {
      while (row[col]) col++

      const attrs = parseAttrs(cell[2])
      const colspan = Number.parseInt(attrs.colspan || '1', 10)
      const rowspan = Number.parseInt(attrs.rowspan || '1', 10)
      const parsed = {
        tag: cell[1].toLowerCase(),
        html: cell[3],
        text: stripTags(cell[3]),
      }

      for (let i = 0; i < colspan; i++) {
        row[col + i] = parsed
        if (rowspan > 1) carry[col + i] = { cell: parsed, left: rowspan - 1 }
      }
      col += colspan
    }

    if (row.some(Boolean)) rows.push(row)
  }

  const packages = new Map()
  const normalizeInitialEffect = effect => effect.replace(/^Special\s+(Str|Agi|Vit|Int|Dex|Luk)$/, 'Special$1')

  for (const row of rows) {
    const setName = row[0]?.text || ''
    const equipName = row[1]?.text || ''
    if (!setName || !equipName.includes('[')) continue

    if (!packages.has(setName)) packages.set(setName, [])
    const equipment = makeEquipment(equipName, { noFail: true, ...inferEquipmentOptions(equipName) })

    for (let slotNumber = 1; slotNumber <= 4; slotNumber++) {
      const effect = normalizeInitialEffect(row[slotNumber + 2]?.text || '')
      addSlot(equipment, `初期付与 第${slotNumber}スロット`, [effect])
    }

    packages.get(setName).push(equipment)
  }

  const description = 'セレスティアルシリーズ装備セットチケットで受け取る際に付与済みのエンチャント。'
  return makeNpc('celestial_initial', 'セレスティアル装備セット（初期付与）', SOURCES.celestialSets,
    [...packages].map(([setName, equipments]) => makePackage(setName, SOURCES.celestialSets, equipments, description)))
}

function extractHeadingSection(html, headingTag, headingText) {
  const headingPattern = new RegExp(`<${headingTag}[^>]*>([\\s\\S]*?)<\\/${headingTag}>`, 'gi')
  const heading = [...html.matchAll(headingPattern)]
    .find(match => stripTags(match[1]).includes(headingText))
  if (!heading) return ''

  const start = heading.index + heading[0].length
  const nextHeading = new RegExp(`<${headingTag}[^>]*>`, 'i').exec(html.slice(start))
  return html.slice(start, nextHeading ? start + nextHeading.index : html.length)
}

function parseHouseGroup(sectionHtml, groupNumber, packageName) {
  const groupSection = extractHeadingSection(sectionHtml, 'h5', `グループ${groupNumber}`)
  const table = parseTables(groupSection).find(rows =>
    /エンチャント部位|対象アイテム名/.test(rows[0]?.[0]?.text || '')
      && /対象スロット|対象箇所/.test(rows[0]?.[1]?.text || ''))
  if (!table) return null

  const equipments = new Map()
  for (const row of table.slice(1)) {
    const equipNames = equipmentNamesFromCell(row[0]?.text || '')
    const label = (row[1]?.text || '').replace(/\s*\|\s*/g, ' ')
    const effects = splitEffects(row[2]?.text || '')
    if (equipNames.length === 0 || !label || effects.length === 0) continue

    const equipSlot = (row[0]?.text || '').split('|')[0].trim()
    for (const equipName of equipNames) {
      const equipment = getOrCreateEquipment(equipments, equipName, {
        noFail: true,
        equipSlot,
        ...inferEquipmentOptions(equipName),
      })
      addSlot(equipment, label, effects)
    }
  }

  return makePackage(packageName, SOURCES.houseOfMysteries, [...equipments.values()], 'ランダムで付与。失敗はありません。')
}

function parseHouseOfMysteries(html) {
  const enchantMachine = extractHeadingSection(html, 'h4', 'エンチャントマシーン')
  const royalFruitMaker = extractHeadingSection(html, 'h4', '王宮果実師')
  const packages = [
    parseHouseGroup(enchantMachine, 7, 'エンチャントマシーン グループ7'),
    parseHouseGroup(royalFruitMaker, 1, '王宮果実師 グループ1'),
    parseHouseGroup(royalFruitMaker, 2, '王宮果実師 グループ2'),
    parseHouseGroup(royalFruitMaker, 3, '王宮果実師 グループ3'),
  ].filter(Boolean)

  return makeNpc('house_of_mysteries', '神秘の館', SOURCES.houseOfMysteries, packages)
}

function parseSingularityThanatosTower(html) {
  return parseExpandTargetTables(html, {
    id: 'singularity_thanatos_tower',
    name: '特異点 タナトスタワー',
    sourceUrl: SOURCES.singularityThanatosTower,
    packagePrefix: '特異点 タナトスタワーエンチャント',
  })
}

async function fetchHtml(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  return res.text()
}

async function main() {
  const html = {}
  for (const [key, url] of Object.entries(SOURCES)) {
    html[key] = await fetchHtml(url)
  }

  const extraNpcs = [
    parseGlastheim(html.glastheim),
    parseOldSeries(html.oldSeries),
    parseWhiteKnight(html.whiteknight),
    parseRockridge(html.rockridge),
    parseIllusion(html.illusion),
    parseExcelion(html.excelion),
    parseIlusion(html.ilusion),
    parseExEnchant(html.ex),
    parseSimpleAccessory(html.believers, 'believers', '熱狂信徒', SOURCES.believers, '熱狂信徒ネックレス[1]'),
    parseSimpleAccessory(html.repairMemory, 'repair_memory', 'リペアメモリー', SOURCES.repairMemory, '主記憶装置[1]'),
    parseKris(html.kris),
    parseLova(html.lova),
    parseStar(html.star),
    parseBiosphere(html.biosphere),
    parseGluttony(html.gluttony),
    parseHallOfLife(html.hallOfLife),
    parseDGlacier(html.dGlacier),
    parseGlacierArmor(html.glacierArmor),
    parseGlacier(html.glacier),
    parseSnowflower(html.snowflower),
    parseGraywolf(html.graywolf),
    parseFides(html.fides),
    parseGeffenNightArena(html.geffenNightArena),
    parseClockTowerUnknown(html.clockTowerUnknown),
    parseCircletOfTime(html.circletOfTime),
    parseFourthLibrary(html.fourthLibrary),
    parseCelestialInitialSets(html.celestialSets),
    parseHouseOfMysteries(html.houseOfMysteries),
    parseHeroAirCrashBoots(html.heroAirCrashBoots),
    parsePoenitentia(html.poenitentia),
    parseGaebolg(html.gaebolg),
    parseYorscalp(html.yorscalp),
    parseSepulchrumHonoris(html.sepulchrumHonoris),
    parseTangledMagic(html.tangledMagic),
    parseThanatosMemoryAccessories(html.thanatosMemoryAccessories),
    parseSingularityThanatosTower(html.singularityThanatosTower),
    parseYsf01(html.ysf01),
  ].filter(Boolean)

  const existing = JSON.parse(readFileSync(OUTPUT, 'utf-8'))
  const filtered = existing.filter(npc => !String(npc.id).startsWith('extra_'))
  hydrateEquipmentDetails(extraNpcs, existing)
  const specialFailureRules = buildSpecialFailureRules(html.special)
  const merged = normalizeFailureData([...filtered, ...extraNpcs], specialFailureRules)
  writeFileSync(OUTPUT, `${JSON.stringify(merged, null, 2)}\n`, 'utf-8')
  writeEnchantMeta()

  const stats = merged.reduce((acc, npc) => {
    acc.npcs++
    acc.packages += npc.packages.length
    for (const pkg of npc.packages) {
      acc.equipments += pkg.equipments.length
      for (const equip of pkg.equipments) {
        acc.slots += equip.slots.length
        for (const slot of equip.slots) slot.effects.forEach(e => acc.effects.add(e))
      }
    }
    return acc
  }, { npcs: 0, packages: 0, equipments: 0, slots: 0, effects: new Set() })

  const extraStats = extraNpcs.map(npc => ({
    name: npc.name,
    equipments: npc.packages.reduce((sum, pkg) => sum + pkg.equipments.length, 0),
    slots: npc.packages.reduce((sum, pkg) => sum + pkg.equipments.reduce((s, equip) => s + equip.slots.length, 0), 0),
  }))

  console.log(JSON.stringify({
    output: OUTPUT,
    total: { ...stats, effects: stats.effects.size },
    added: extraStats,
  }, null, 2))
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
