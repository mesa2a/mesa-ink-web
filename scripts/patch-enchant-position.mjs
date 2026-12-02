/**
 * エンチャントデータに装備の位置・系列情報を追加するパッチスクリプト
 *
 * 使い方: node scripts/patch-enchant-position.mjs
 *
 * アイテム詳細ページから「位置」「系列」「装備」を取得して
 * equipPosition (上段/中段/下段/上中段 等) を追加する
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE_URL = 'https://rotool.gungho.jp'
const DELAY_MS = 2500
const DATA_FILE = resolve(__dirname, '..', 'public', 'data', 'special-enchant.json')
const PROGRESS_FILE = resolve(__dirname, '.patch-position-progress.json')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function parseItemInfo(html) {
  const desc = html.match(/<p class="note">([\s\S]*?)<\/p>/)
  if (!desc) return {}

  const text = desc[1]
  // font要素の中身を取得
  const extract = (label) => {
    const re = new RegExp(label + '\\s*:\\s*<font[^>]*>([^<]*)</font>')
    const m = text.match(re)
    return m ? m[1].trim() : ''
  }

  return {
    equipSlot: extract('系列'),
    equipPosition: extract('位置'),
    equipJob: extract('装備'),
  }
}

async function main() {
  console.log('=== 装備位置情報パッチ ===')

  const data = JSON.parse(readFileSync(DATA_FILE, 'utf-8'))

  // 全装備名を収集
  const allEquips = new Map()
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
      const searchName = name.replace(/\[\d+\]$/, '').trim()
      const searchRes = await fetch(`${BASE_URL}/item/prediction_conversion_search_name/?item_name=${encodeURIComponent(searchName)}`)
      const searchData = await searchRes.json()

      if (searchData === 'none' || !Array.isArray(searchData) || searchData.length === 0) {
        progress[name] = { equipSlot: '', equipPosition: '', equipJob: '' }
        allEquips.set(name, progress[name])
        count++
        if (count % 20 === 0) {
          console.log(`  → ${count}/${allEquips.size}`)
          writeFileSync(PROGRESS_FILE, JSON.stringify(progress), 'utf-8')
        }
        await sleep(DELAY_MS)
        continue
      }

      const itemId = searchData[0].item_id
      const makeFlag = searchData[0].make_flag
      await sleep(DELAY_MS)

      const detailRes = await fetch(`${BASE_URL}/item/${itemId}/${makeFlag}/`)
      const detailHtml = await detailRes.text()
      const info = parseItemInfo(detailHtml)

      progress[name] = info
      allEquips.set(name, info)
      count++
      if (count % 20 === 0) {
        console.log(`  → ${count}/${allEquips.size}`)
        writeFileSync(PROGRESS_FILE, JSON.stringify(progress), 'utf-8')
      }
    } catch (e) {
      console.warn(`  ! ${name}: ${e.message}`)
      progress[name] = { equipSlot: '', equipPosition: '', equipJob: '' }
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
          equip.equipSlot = info.equipSlot || equip.equipSlot || ''
          equip.equipPosition = info.equipPosition || ''
          equip.equipJob = info.equipJob || equip.equipJob || ''
        }
      }
    }
  }

  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8')

  try { const { unlinkSync } = await import('node:fs'); unlinkSync(PROGRESS_FILE) } catch {}

  // 統計
  const positions = {}
  let total = 0
  for (const npc of data) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        total++
        const pos = equip.equipPosition || equip.equipSlot || '不明'
        positions[pos] = (positions[pos] || 0) + 1
      }
    }
  }
  console.log(`\n=== 完了: ${total} 装備 ===`)
  console.log('位置分布:')
  Object.entries(positions).sort((a,b) => b[1]-a[1]).forEach(([k,v]) => console.log(`  ${k}: ${v}`))
}

main().catch(e => { console.error('エラー:', e); process.exit(1) })
