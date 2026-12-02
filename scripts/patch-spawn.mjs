/**
 * マップ配置数・再出現秒数を修正するパッチスクリプト
 *
 * 使い方: node scripts/patch-spawn.mjs
 *
 * 公式HTMLのテーブルではモンスター名が<th>、配置数以降が<td>で、
 * 元のパーサーが<td>のみを拾っていたため列がずれていた問題を修正。
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE_URL = 'https://rotool.gungho.jp'
const DELAY_MS = 2500
const MONSTER_FILE = resolve(__dirname, '..', 'public', 'data', 'monster-map.json')
const PROGRESS_FILE = resolve(__dirname, '.patch-spawn-progress.json')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function stripTags(html) {
  return html.replace(/<[^>]*>/g, '').trim()
}

/** 修正版: <th>と<td>の両方からセルを抽出 */
function parseMapSpawns(html) {
  const spawns = []
  // 簡易テーブルのヘッダー行を探してモンスターテーブルの位置を特定
  const tableStart = html.indexOf('モンスター名</th>')
  if (tableStart === -1) return spawns

  const tableHtml = html.slice(tableStart)
  const rowRe = /<tr>([\s\S]*?)<\/tr>/gi
  let rowMatch
  while ((rowMatch = rowRe.exec(tableHtml)) !== null) {
    const row = rowMatch[1]
    const linkMatch = row.match(/<a\s+href="\/monster\/([^"]+)\/?"[^>]*>/)
    if (!linkMatch) continue

    // <th>と<td>両方をセルとして順番に取得
    const cells = []
    const cellRe = /<(?:th|td)[^>]*>([\s\S]*?)<\/(?:th|td)>/gi
    let cellMatch
    while ((cellMatch = cellRe.exec(row)) !== null) {
      cells.push(stripTags(cellMatch[1]))
    }

    // cells[0] = モンスター名, [1] = 配置数, [2] = 再出現秒数, ...
    if (cells.length >= 3) {
      spawns.push({
        monsterName: linkMatch[1],
        spawnCount: parseInt(cells[1].replace(/,/g, ''), 10) || 0,
        respawnSeconds: parseInt(cells[2].replace(/,/g, ''), 10) || 0,
      })
    }
  }
  return spawns
}

async function main() {
  console.log('=== 配置数修正パッチ ===')

  const monsters = JSON.parse(readFileSync(MONSTER_FILE, 'utf-8'))

  // 全マップファイルを収集
  const allMaps = new Map()
  monsters.forEach(m => {
    m.maps.forEach(s => {
      if (!allMaps.has(s.mapFile)) {
        allMaps.set(s.mapFile, s.mapFile)
      }
    })
  })

  const mapFiles = [...allMaps.keys()]
  console.log(`${mapFiles.length} マップを再取得します`)

  // 進捗読み込み
  const completed = new Set()
  const spawnData = {}
  if (existsSync(PROGRESS_FILE)) {
    const progress = JSON.parse(readFileSync(PROGRESS_FILE, 'utf-8'))
    progress.completed.forEach(n => completed.add(n))
    Object.assign(spawnData, progress.spawnData)
    console.log(`${completed.size} マップは取得済み`)
  }

  let count = completed.size

  for (const mapFile of mapFiles) {
    if (completed.has(mapFile)) continue

    try {
      const res = await fetch(`${BASE_URL}/map/${mapFile}/`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const html = await res.text()
      const spawns = parseMapSpawns(html)
      spawnData[mapFile] = spawns

      completed.add(mapFile)
      count++

      if (count % 20 === 0 || count === mapFiles.length) {
        console.log(`  → ${count}/${mapFiles.length} マップ完了`)
        writeFileSync(PROGRESS_FILE, JSON.stringify({ completed: [...completed], spawnData }), 'utf-8')
      }
    } catch (e) {
      console.warn(`  ! エラー: ${mapFile} - ${e.message}`)
      completed.add(mapFile)
    }

    await sleep(DELAY_MS)
  }

  // モンスターデータに反映
  console.log('モンスターデータに反映中...')
  let fixed = 0
  monsters.forEach(m => {
    m.maps.forEach(map => {
      const spawns = spawnData[map.mapFile]
      if (!spawns) return
      const found = spawns.find(s => s.monsterName === m.name)
      if (found) {
        if (map.spawnCount !== found.spawnCount || map.respawnSeconds !== found.respawnSeconds) {
          fixed++
        }
        map.spawnCount = found.spawnCount
        map.respawnSeconds = found.respawnSeconds
      }
    })
  })

  writeFileSync(MONSTER_FILE, JSON.stringify(monsters), 'utf-8')

  // map-monsters.jsonも再生成
  const maps = new Map()
  const mvpNames = new Set()
  monsters.forEach(m => { if (m.mvpDrops && m.mvpDrops.length > 0) mvpNames.add(m.name) })
  monsters.forEach(m => {
    m.maps.forEach(s => {
      if (!maps.has(s.mapFile)) {
        maps.set(s.mapFile, { mapFile: s.mapFile, mapName: s.mapName, monsters: [] })
      }
      maps.get(s.mapFile).monsters.push({
        name: m.name, jname: m.jname, level: m.level, hp: m.hp,
        atk: m.atk, def: m.def, element: m.element, race: m.race,
        size: m.size, type: m.type, baseExp: m.baseExp, jobExp: m.jobExp,
        spawnCount: s.spawnCount, respawnSeconds: s.respawnSeconds,
        isMvp: mvpNames.has(m.name),
      })
    })
  })
  const mapResult = [...maps.values()].map(m => {
    const totalSpawn = m.monsters.reduce((s, mon) => s + mon.spawnCount, 0)
    const totalBaseExp = m.monsters.reduce((s, mon) => s + mon.baseExp * mon.spawnCount, 0)
    const totalJobExp = m.monsters.reduce((s, mon) => s + mon.jobExp * mon.spawnCount, 0)
    return { ...m, totalSpawn, totalBaseExp, totalJobExp }
  }).sort((a, b) => a.mapName.localeCompare(b.mapName, 'ja'))

  writeFileSync(resolve(__dirname, '..', 'public', 'data', 'map-monsters.json'), JSON.stringify(mapResult))

  // 進捗ファイル削除
  try { const { unlinkSync } = await import('node:fs'); unlinkSync(PROGRESS_FILE) } catch {}

  console.log(`\n=== 完了: ${fixed} 件の配置数を修正 ===`)
}

main().catch(e => { console.error('致命的エラー:', e); process.exit(1) })
