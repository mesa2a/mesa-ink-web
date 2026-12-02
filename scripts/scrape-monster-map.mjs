/**
 * モンスター逆引きマップ検索用データ生成スクリプト
 *
 * 使い方: node scripts/scrape-monster-map.mjs
 *
 * Phase 1: モンスター検索APIでひらがな・カタカナ・英字で検索 → 全モンスター英名を収集
 * Phase 2: 各モンスターの詳細ページをスクレイピング → ステータス・ドロップ・出現マップ
 * Phase 3: 出現マップの詳細ページから配置数・再出現秒数を取得
 * Phase 4: 全データを結合して data/monster-map/monsters.ts に出力
 *
 * 公式の注意喚起に従い、リクエスト間隔2.5秒を確保
 * 中断しても .scrape-progress.json から再開可能
 */

import { writeFileSync, readFileSync, existsSync, unlinkSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE_URL = 'https://rotool.gungho.jp'
const DELAY_MS = 2500
const PROGRESS_FILE = resolve(__dirname, '.scrape-progress.json')
const OUTPUT_FILE = resolve(__dirname, '..', 'data', 'monster-map', 'monsters.ts')

// --- ユーティリティ ---

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function loadProgress() {
  if (existsSync(PROGRESS_FILE)) {
    return JSON.parse(readFileSync(PROGRESS_FILE, 'utf-8'))
  }
  return {
    phase: 'collect',
    allMonsterNames: [],       // [{ Name, JName }]
    completedMonsters: [],     // スクレイピング済みモンスター英名
    monsters: {},              // { Name: MonsterEntry }
    mapsToScrape: [],          // 配置数取得が必要なマップファイル名
    completedMaps: [],         // スクレイピング済みマップファイル名
    mapSpawnData: {},          // { mapFile: [{ monsterName, spawnCount, respawnSeconds }] }
  }
}

function saveProgress(data) {
  writeFileSync(PROGRESS_FILE, JSON.stringify(data), 'utf-8')
}

async function fetchText(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`)
  return await res.text()
}

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`)
  return await res.json()
}

function stripTags(html) {
  return html.replace(/<[^>]*>/g, '').trim()
}

function extractDd(html, dtLabel) {
  const re = new RegExp(`<dt>${dtLabel}</dt>\\s*<dd>([\\s\\S]*?)</dd>`, 'i')
  const m = html.match(re)
  return m ? stripTags(m[1]) : ''
}

function extractNum(html, dtLabel) {
  const val = extractDd(html, dtLabel)
  const num = parseInt(val.replace(/,/g, ''), 10)
  return isNaN(num) ? 0 : num
}

// --- Phase 1: 全モンスター名を収集 ---

async function collectAllMonsterNames(progress) {
  console.log('[Phase 1] 全モンスター名を収集中...')

  // ひらがな・カタカナ・英字・数字で検索して全モンスターを収集
  const searchChars = [
    ...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ'.split(''),
    ...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン'.split(''),
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
    ...'0123456789'.split(''),
    '無限', '混沌', '覚醒', '暴走', '深海', '怨霊', '迷宮', '真理', '不吉',
  ]

  const seen = new Set(progress.allMonsterNames.map((m) => m.Name))
  let newCount = 0

  for (const char of searchChars) {
    try {
      const data = await fetchJson(
        `${BASE_URL}/monster_filtered_search/?name=${encodeURIComponent(char)}`
      )
      for (const m of data) {
        if (!seen.has(m.Name)) {
          seen.add(m.Name)
          progress.allMonsterNames.push({ Name: m.Name, JName: m.JName, SubJName: m.SubJName })
          newCount++
        }
      }
    } catch (e) {
      console.warn(`  ! "${char}" の検索でエラー: ${e.message}`)
    }
    await sleep(DELAY_MS)
  }

  console.log(`  → ${progress.allMonsterNames.length} 種のモンスターを収集 (新規: ${newCount})`)
  progress.phase = 'monsters'
  saveProgress(progress)
}

// --- Phase 2: 各モンスターの詳細を取得 ---

function parseMonsterDetail(html) {
  // 特性 (img title属性またはテキスト)
  const traitMatch = html.match(/<div class="ex">\s*<dl><dt>特性<\/dt><dd>([\s\S]*?)<\/dd><\/dl>/i)
  let trait = ''
  if (traitMatch) {
    const titleMatch = traitMatch[1].match(/title="([^"]*)"/)
    trait = titleMatch ? titleMatch[1].trim() : stripTags(traitMatch[1])
  }

  const aiMatch = html.match(
    /<div class="pattern">\s*<dl[^>]*>\s*<dt>基本行動パターン<\/dt>\s*<dd>\s*<p>\s*([\s\S]*?)\s*<\/p>/i
  )
  const aiPattern = aiMatch ? stripTags(aiMatch[1]) : ''

  const skillMatch = html.match(
    /<div class="mons-skill">\s*<dl[^>]*>\s*<dt>使用するスキル<\/dt>\s*<dd>\s*<p>\s*([\s\S]*?)\s*<\/p>/i
  )
  const skillText = skillMatch ? stripTags(skillMatch[1]) : ''
  const skills = skillText ? skillText.split(/[、,]/).map((s) => s.trim()).filter(Boolean) : []

  const drops = parseDropSection(html, 'ドロップアイテム')
  const mvpDrops = parseDropSection(html, 'MVPアイテム')
  const maps = parseSpawnMaps(html)

  return {
    trait,
    level: extractNum(html, 'Lv'),
    hp: extractNum(html, 'HP'),
    baseExp: extractNum(html, 'BaseExp'),
    jobExp: extractNum(html, 'JobExp'),
    element: extractDd(html, '属性'),
    race: extractDd(html, '種族'),
    size: extractDd(html, 'サイズ'),
    type: extractDd(html, '種類'),
    atk: extractNum(html, 'Atk'),
    matk: extractNum(html, 'Matk'),
    def: extractNum(html, 'Def'),
    mdef: extractNum(html, 'Mdef'),
    res: extractNum(html, 'Res'),
    mres: extractNum(html, 'Mres'),
    flee95: extractNum(html, '95%FLEE'),
    hit100: extractNum(html, '100%HIT'),
    range: extractNum(html, '射程'),
    moveSpeed: extractNum(html, '移動速度'),
    detectRange: extractNum(html, '感知範囲'),
    chaseRange: extractNum(html, '追跡範囲'),
    str: extractNum(html, 'Str'),
    agi: extractNum(html, 'Agi'),
    vit: extractNum(html, 'Vit'),
    int: extractNum(html, 'Int'),
    dex: extractNum(html, 'Dex'),
    luk: extractNum(html, 'Luk'),
    aiPattern,
    skills,
    drops,
    mvpDrops,
    maps,
  }
}

function parseDropSection(html, sectionTitle) {
  const items = []
  const sectionRe = new RegExp(
    `<h3[^>]*>${sectionTitle}</h3>\\s*(?:<ul>([\\s\\S]*?)</ul>|<p class="alert_msg">)`,
    'i'
  )
  const m = html.match(sectionRe)
  if (!m || !m[1]) return items

  const liRe = /<li\s+class="rate(\d+)">\s*<a\s+href="\/item\/(\d+)"[^>]*>([^<]+)<\/a>/gi
  let li
  while ((li = liRe.exec(m[1])) !== null) {
    items.push({ name: li[3], itemId: parseInt(li[2], 10), rate: parseInt(li[1], 10) })
  }
  return items
}

function parseSpawnMaps(html) {
  const maps = []
  const sectionRe = /<h3[^>]*>出現マップ<\/h3>\s*(?:<ul>([\s\S]*?)<\/ul>|<p class="alert_msg">)/i
  const m = html.match(sectionRe)
  if (!m || !m[1]) return maps

  const liRe = /<li>\s*<a\s+href="\/map\/([^"\/]+)\/?"[^>]*>([^<]+)<\/a>\s*\(([^)]+)\)/gi
  let li
  while ((li = liRe.exec(m[1])) !== null) {
    maps.push({
      mapFile: li[1],
      mapName: li[2],
      spawnCount: 0,      // Phase 3で埋める
      respawnSeconds: 0,   // Phase 3で埋める
    })
  }
  return maps
}

async function scrapeAllMonsters(progress) {
  const total = progress.allMonsterNames.length
  const completed = new Set(progress.completedMonsters)
  console.log(`[Phase 2] モンスター詳細をスクレイピング中... (${total} 種, ${completed.size} 完了済み)`)

  let count = completed.size

  for (const { Name, JName, SubJName } of progress.allMonsterNames) {
    if (completed.has(Name)) continue

    try {
      const html = await fetchText(`${BASE_URL}/monster/${Name}/`)
      const detail = parseMonsterDetail(html)

      progress.monsters[Name] = {
        name: Name,
        jname: JName,
        subjname: SubJName || null,
        ...detail,
      }

      progress.completedMonsters.push(Name)
      count++
      if (count % 20 === 0 || count === total) {
        console.log(`  → ${count}/${total} モンスター完了`)
        saveProgress(progress)
      }
    } catch (e) {
      console.warn(`  ! エラー: ${Name} - ${e.message}`)
    }

    await sleep(DELAY_MS)
  }

  // Phase 3用: 配置数が必要な全マップを収集
  const mapSet = new Set()
  for (const monster of Object.values(progress.monsters)) {
    for (const map of monster.maps) {
      mapSet.add(map.mapFile)
    }
  }
  progress.mapsToScrape = [...mapSet]

  progress.phase = 'spawn'
  saveProgress(progress)
  console.log(`  → モンスタースクレイピング完了 (配置数取得が必要なマップ: ${progress.mapsToScrape.length})`)
}

// --- Phase 3: マップ詳細から配置数・再出現秒数を取得 ---

function parseMapSpawns(html) {
  const spawns = []
  const rowRe = /<tr>([\s\S]*?)<\/tr>/gi
  let rowMatch
  while ((rowMatch = rowRe.exec(html)) !== null) {
    const row = rowMatch[1]
    const linkMatch = row.match(/<a\s+href="\/monster\/([^"]+)\/?"[^>]*>/)
    if (!linkMatch) continue

    const tds = []
    const tdRe = /<td[^>]*>([\s\S]*?)<\/td>/gi
    let td
    while ((td = tdRe.exec(row)) !== null) {
      tds.push(stripTags(td[1]))
    }

    if (tds.length >= 3) {
      spawns.push({
        monsterName: linkMatch[1],
        spawnCount: parseInt(tds[1], 10) || 0,
        respawnSeconds: parseInt(tds[2], 10) || 0,
      })
    }
  }
  return spawns
}

async function scrapeMapSpawns(progress) {
  const total = progress.mapsToScrape.length
  const completed = new Set(progress.completedMaps)
  console.log(`[Phase 3] マップから配置数を取得中... (${total} マップ, ${completed.size} 完了済み)`)

  let count = completed.size

  for (const mapFile of progress.mapsToScrape) {
    if (completed.has(mapFile)) continue

    try {
      const html = await fetchText(`${BASE_URL}/map/${mapFile}/`)
      const spawns = parseMapSpawns(html)
      progress.mapSpawnData[mapFile] = spawns

      progress.completedMaps.push(mapFile)
      count++
      if (count % 20 === 0 || count === total) {
        console.log(`  → ${count}/${total} マップ完了`)
        saveProgress(progress)
      }
    } catch (e) {
      console.warn(`  ! エラー: ${mapFile} - ${e.message}`)
    }

    await sleep(DELAY_MS)
  }

  progress.phase = 'done'
  saveProgress(progress)
  console.log('  → マップ配置数の取得完了')
}

// --- Phase 4: データ結合＆出力 ---

function writeOutput(progress) {
  console.log('[Phase 4] データを結合して出力中...')

  // マップの配置数をモンスターデータに埋め込む
  for (const monster of Object.values(progress.monsters)) {
    for (const map of monster.maps) {
      const spawns = progress.mapSpawnData[map.mapFile]
      if (!spawns) continue
      const found = spawns.find((s) => s.monsterName === monster.name)
      if (found) {
        map.spawnCount = found.spawnCount
        map.respawnSeconds = found.respawnSeconds
      }
    }
  }

  const monsters = Object.values(progress.monsters)
  monsters.sort((a, b) => a.jname.localeCompare(b.jname, 'ja'))

  const lines = [
    "import type { MonsterEntry } from './types'",
    '',
    '/** 自動生成データ — scripts/scrape-monster-map.mjs で生成 */',
    `/** 生成日時: ${new Date().toISOString()} */`,
    `/** モンスター数: ${monsters.length} */`,
    `export const monsterMapData: MonsterEntry[] = ${JSON.stringify(monsters, null, 2)}`,
    '',
  ]

  writeFileSync(OUTPUT_FILE, lines.join('\n'), 'utf-8')
  console.log(`  → ${OUTPUT_FILE} に ${monsters.length} 件のモンスターデータを出力`)

  // メタデータ更新
  const metaFile = resolve(__dirname, '..', 'public', 'data', 'monster-map-meta.json')
  const today = new Date().toISOString().slice(0, 10)
  writeFileSync(metaFile, JSON.stringify({ updatedAt: today, source: 'rotool.gungho.jp' }), 'utf-8')
  console.log(`  → メタデータ更新: ${today}`)
}

// --- メイン ---

async function main() {
  const startTime = Date.now()
  console.log('=== モンスター逆引きマップデータ生成 ===')
  console.log(`リクエスト間隔: ${DELAY_MS}ms`)
  console.log('')

  const progress = loadProgress()

  if (progress.phase === 'collect') {
    await collectAllMonsterNames(progress)
  }

  if (progress.phase === 'monsters') {
    await scrapeAllMonsters(progress)
  }

  if (progress.phase === 'spawn') {
    await scrapeMapSpawns(progress)
  }

  if (progress.phase === 'done') {
    writeOutput(progress)
    try { unlinkSync(PROGRESS_FILE) } catch { /* ignore */ }

    const elapsed = ((Date.now() - startTime) / 1000 / 60).toFixed(1)
    console.log('')
    console.log(`=== 完了 (${elapsed} 分) ===`)
  }
}

main().catch((e) => {
  console.error('致命的エラー:', e)
  process.exit(1)
})
