/**
 * 既存データに「特性(trait)」フィールドを追加するパッチスクリプト
 *
 * 使い方: node scripts/patch-trait.mjs
 *
 * public/data/monster-map.json を読み込み、
 * 各モンスターの詳細ページから特性を取得して上書き保存する。
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE_URL = 'https://rotool.gungho.jp'
const DELAY_MS = 2500
const DATA_FILE = resolve(__dirname, '..', 'public', 'data', 'monster-map.json')
const PROGRESS_FILE = resolve(__dirname, '.patch-trait-progress.json')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function stripTags(html) {
  return html.replace(/<[^>]*>/g, '').trim()
}

function parseTrait(html) {
  const m = html.match(/<div class="ex">\s*<dl><dt>特性<\/dt><dd>([\s\S]*?)<\/dd><\/dl>/i)
  if (!m) return ''
  const titleMatch = m[1].match(/title="([^"]*)"/)
  return titleMatch ? titleMatch[1].trim() : stripTags(m[1])
}

async function main() {
  console.log('=== 特性(trait)パッチ ===')

  const data = JSON.parse(readFileSync(DATA_FILE, 'utf-8'))
  console.log(`${data.length} 件のモンスターデータを読み込み`)

  // 進捗読み込み
  const completed = new Set()
  if (existsSync(PROGRESS_FILE)) {
    const progress = JSON.parse(readFileSync(PROGRESS_FILE, 'utf-8'))
    progress.forEach((n) => completed.add(n))
    console.log(`${completed.size} 件は取得済み`)
  }

  let count = completed.size
  let updated = 0

  for (const monster of data) {
    if (completed.has(monster.name)) continue

    try {
      const res = await fetch(`${BASE_URL}/monster/${monster.name}/`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const html = await res.text()
      const trait = parseTrait(html)

      monster.trait = trait
      if (trait) updated++

      completed.add(monster.name)
      count++

      if (count % 20 === 0 || count === data.length) {
        console.log(`  → ${count}/${data.length} 完了 (特性あり: ${updated})`)
        // 進捗保存
        writeFileSync(PROGRESS_FILE, JSON.stringify([...completed]), 'utf-8')
        // データも途中保存
        writeFileSync(DATA_FILE, JSON.stringify(data), 'utf-8')
      }
    } catch (e) {
      console.warn(`  ! エラー: ${monster.name} - ${e.message}`)
      monster.trait = ''
      completed.add(monster.name)
    }

    await sleep(DELAY_MS)
  }

  // 最終保存
  writeFileSync(DATA_FILE, JSON.stringify(data), 'utf-8')

  // 進捗ファイル削除
  try {
    const { unlinkSync } = await import('node:fs')
    unlinkSync(PROGRESS_FILE)
  } catch { /* ignore */ }

  console.log('')
  console.log(`=== 完了: ${updated} 件に特性データあり ===`)
}

main().catch((e) => {
  console.error('致命的エラー:', e)
  process.exit(1)
})
