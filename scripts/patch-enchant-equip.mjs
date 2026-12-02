/**
 * エンチャントデータに装備の部位・職業情報を追加するパッチスクリプト
 *
 * 使い方: node scripts/patch-enchant-equip.mjs
 *
 * 1. special-enchant.jsonの全装備名をアイテム検索APIで検索
 * 2. アイテム詳細ページから「系列」「装備」を取得
 * 3. special-enchant.jsonを上書き
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE_URL = 'https://rotool.gungho.jp'
const DELAY_MS = 2500
const DATA_FILE = resolve(__dirname, '..', 'public', 'data', 'special-enchant.json')
const PROGRESS_FILE = resolve(__dirname, '.patch-enchant-progress.json')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function stripTags(html) {
  return html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').trim()
}

/** アイテム詳細ページから系列と装備職業を取得 */
function parseEquipInfo(html) {
  const desc = html.match(/<p class="note">([\s\S]*?)<\/p>/)
  if (!desc) return { slot: '', job: '' }

  const text = stripTags(desc[1])

  const slotMatch = text.match(/系列\s*:\s*(.+)/)
  const jobMatch = text.match(/装備\s*:\s*(.+)/)

  return {
    slot: slotMatch ? slotMatch[1].trim() : '',
    job: jobMatch ? jobMatch[1].trim() : '',
  }
}

async function main() {
  console.log('=== エンチャント装備情報パッチ ===')

  const data = JSON.parse(readFileSync(DATA_FILE, 'utf-8'))

  // 全装備名を収集（重複排除）
  const allEquips = new Map() // name → { slot, job }
  for (const npc of data) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        if (!allEquips.has(equip.equipName)) {
          allEquips.set(equip.equipName, null)
        }
      }
    }
  }
  console.log(`${allEquips.size} 種の装備`)

  // 進捗読み込み
  const progress = existsSync(PROGRESS_FILE)
    ? JSON.parse(readFileSync(PROGRESS_FILE, 'utf-8'))
    : {}
  let cached = Object.keys(progress).length
  console.log(`${cached} 件は取得済み`)

  let count = cached
  for (const [name] of allEquips) {
    if (progress[name]) {
      allEquips.set(name, progress[name])
      continue
    }

    try {
      // アイテム名で検索（スロット表記を除去）
      const searchName = name.replace(/\[\d+\]$/, '').trim()
      const searchRes = await fetch(`${BASE_URL}/item/prediction_conversion_search_name/?item_name=${encodeURIComponent(searchName)}`)
      const searchData = await searchRes.json()

      if (searchData === 'none' || !Array.isArray(searchData) || searchData.length === 0) {
        progress[name] = { slot: '', job: '' }
        allEquips.set(name, progress[name])
        count++
        if (count % 20 === 0) {
          console.log(`  → ${count}/${allEquips.size}`)
          writeFileSync(PROGRESS_FILE, JSON.stringify(progress), 'utf-8')
        }
        await sleep(DELAY_MS)
        continue
      }

      // 最初にヒットしたアイテムの詳細を取得
      const itemId = searchData[0].item_id
      const makeFlag = searchData[0].make_flag
      await sleep(DELAY_MS)

      const detailRes = await fetch(`${BASE_URL}/item/${itemId}/${makeFlag}/`)
      const detailHtml = await detailRes.text()
      const info = parseEquipInfo(detailHtml)

      progress[name] = info
      allEquips.set(name, info)
      count++
      if (count % 20 === 0) {
        console.log(`  → ${count}/${allEquips.size}`)
        writeFileSync(PROGRESS_FILE, JSON.stringify(progress), 'utf-8')
      }
    } catch (e) {
      console.warn(`  ! ${name}: ${e.message}`)
      progress[name] = { slot: '', job: '' }
      allEquips.set(name, progress[name])
      count++
    }

    await sleep(DELAY_MS)
  }

  // データに反映
  for (const npc of data) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        const info = allEquips.get(equip.equipName)
        if (info) {
          equip.equipSlot = info.slot
          equip.equipJob = info.job
        }
      }
    }
  }

  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8')

  // 進捗削除
  try { const { unlinkSync } = await import('node:fs'); unlinkSync(PROGRESS_FILE) } catch {}

  // 統計
  let withSlot = 0, total = 0
  for (const npc of data) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        total++
        if (equip.equipSlot) withSlot++
      }
    }
  }
  console.log(`\n=== 完了: ${withSlot}/${total} 装備に部位情報あり ===`)
}

main().catch(e => { console.error('エラー:', e); process.exit(1) })
