/**
 * ファロスエンチャントデータ取得スクリプト
 *
 * 使い方: node scripts/scrape-enchant-pharos.mjs
 *
 * 既存のspecial-enchant.jsonにファロスエンチャントのデータを追加する
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeEnchantMeta } from './enchant-meta.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const URL = 'https://ragnarokonline.gungho.jp/gameguide/system/equip-powerup/pharos-enchant.html'
const OUTPUT = resolve(__dirname, '..', 'public', 'data', 'special-enchant.json')

function stripTags(html) {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

function isValidEffect(effect) {
  if (!effect || effect.length < 1 || effect.length > 30) return false
  if (effect === '-' || effect === '100%') return false
  if (effect.includes('エンチャント')) return false
  if (effect.includes('カードスロット')) return false
  if (effect.includes('失敗')) return false
  if (effect.includes('※')) return false
  if (effect.includes('精錬値')) return false
  if (effect.includes('選択')) return false
  if (/^第\d/.test(effect)) return false
  return true
}

function parsePharosPage(html) {
  const npcs = []

  // NPC「遺跡細工師」と NPC「ベテラン遺跡細工師」
  const npcPatterns = [
    { re: /NPC「遺跡細工師」で可能なエンチャント/, name: '遺跡細工師', id: 'pharos_artisan' },
    { re: /NPC「ベテラン遺跡細工師」で可能なエンチャント/, name: 'ベテラン遺跡細工師', id: 'pharos_veteran' },
  ]

  // NPC セクションを分割
  const h3Re = /<h3[^>]*><span[^>]*>([^<]+)<\/span><\/h3>/g
  const h3Matches = []
  let m
  while ((m = h3Re.exec(html)) !== null) {
    h3Matches.push({ text: m[1], start: m.index + m[0].length })
  }

  for (let i = 0; i < h3Matches.length; i++) {
    const npcMatch = npcPatterns.find(p => p.re.test(h3Matches[i].text))
    if (!npcMatch) continue

    const sectionEnd = i + 1 < h3Matches.length ? h3Matches[i + 1].start : html.length
    const section = html.slice(h3Matches[i].start, sectionEnd)

    const npcData = { id: npcMatch.id, name: npcMatch.name, packages: [] }

    // グループ(h4)で分割
    const pkgRe = /<h4[^>]*>([^<]+)<\/h4>/g
    const pkgMatches = []
    let pm
    while ((pm = pkgRe.exec(section)) !== null) {
      pkgMatches.push({ name: pm[1].trim(), start: pm.index + pm[0].length })
    }
    if (pkgMatches.length === 0) pkgMatches.push({ name: '', start: 0 })

    for (let j = 0; j < pkgMatches.length; j++) {
      const pkg = pkgMatches[j]
      const pkgEnd = j + 1 < pkgMatches.length ? pkgMatches[j + 1].start : section.length
      const pkgSection = section.slice(pkg.start, pkgEnd)

      const tables = []

      // テーブル解析（4列: 装備種別/対象アイテム/対象箇所/エンチャント効果）
      const tableRe = /<table[^>]*>([\s\S]*?)<\/table>/gi
      let tm
      while ((tm = tableRe.exec(pkgSection)) !== null) {
        const tableHtml = tm[1]

        // 手数料テーブルをスキップ
        if (tableHtml.includes('確定エンチャント') || tableHtml.includes('手数料')) continue

        let lastEquipNames = []
        let lastEffects = []
        const trRe = /<tr>([\s\S]*?)<\/tr>/gi
        let tr
        while ((tr = trRe.exec(tableHtml)) !== null) {
          const row = tr[1]
          // th/tdを全て取得
          const cells = []
          const cellRe = /<(?:th|td)[^>]*>([\s\S]*?)<\/(?:th|td)>/gi
          let cell
          while ((cell = cellRe.exec(row)) !== null) {
            cells.push(cell[1])
          }
          if (cells.length < 2) continue

          // ヘッダー行スキップ
          if (stripTags(cells[0]).includes('装備種別') || stripTags(cells[0]).includes('対象アイテム')) continue

          let equipNamesRaw, slotRaw, effectRaw

          if (cells.length >= 4) {
            // 4列: 装備種別 | 対象アイテム | 対象箇所 | エンチャント効果
            equipNamesRaw = cells[1]
            slotRaw = cells[2]
            effectRaw = cells[3]
          } else if (cells.length === 3) {
            // rowspanで装備種別省略
            equipNamesRaw = cells[0]
            slotRaw = cells[1]
            effectRaw = cells[2]
          } else if (cells.length === 2) {
            // rowspanで装備名も省略
            slotRaw = cells[0]
            effectRaw = cells[1]
          } else {
            continue
          }

          // 装備名抽出（読点/br区切り）
          if (equipNamesRaw) {
            const names = equipNamesRaw.split(/[、，,]|<br\s*\/?>/).map(s => stripTags(s)).filter(s => s.length > 0 && s.length < 50)
            if (names.length > 0) lastEquipNames = names
          }

          const slotLabel = stripTags(slotRaw || '')
          if (slotLabel.includes('手数料') || slotLabel.includes('成功率')) continue

          const refineMatch = (slotRaw || '').match(/精錬値(\d+)以上/)
          const refineReq = refineMatch ? parseInt(refineMatch[1], 10) : 0
          const refineExact = (slotRaw || '').match(/精錬値(\d+)\)/)
          const refineReqExact = refineExact ? parseInt(refineExact[1], 10) : 0

          let effects = []
          if (effectRaw) {
            effects = stripTags(effectRaw).split(/[、，,]/).map(e => e.trim()).filter(isValidEffect)
            if (effects.length > 0) lastEffects = effects
          } else {
            effects = lastEffects
          }

          if (effects.length > 0 && lastEquipNames.length > 0) {
            for (const eqName of lastEquipNames) {
              let existing = tables.find(t => t.equipName === eqName)
              if (!existing) {
                existing = { equipName: eqName, canFail: false, noFail: true, slots: [] }
                tables.push(existing)
              }
              existing.slots.push({
                label: slotLabel.replace(/\s+/g, ' '),
                refineRequired: refineReqExact || refineReq,
                effects,
              })
            }
          }
        }
      }

      if (tables.length > 0) {
        npcData.packages.push({
          name: pkg.name,
          description: '',
          equipments: tables,
        })
      }
    }

    if (npcData.packages.length > 0) npcs.push(npcData)
  }

  return npcs
}

async function main() {
  console.log('=== ファロスエンチャントデータ取得 ===')

  const res = await fetch(URL)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const html = await res.text()
  console.log(`ページ取得完了: ${html.length} bytes`)

  const pharosNpcs = parsePharosPage(html)

  let totalEquip = 0
  for (const npc of pharosNpcs) {
    for (const pkg of npc.packages) totalEquip += pkg.equipments.length
    console.log(`${npc.name}: ${npc.packages.length}グループ`)
  }
  console.log(`ファロス装備: ${totalEquip}種`)

  // 既存データに追加
  const existing = JSON.parse(readFileSync(OUTPUT, 'utf-8'))
  // ファロス系NPCを除去（再実行対応）
  const filtered = existing.filter(n => !n.id.startsWith('pharos_'))
  const merged = [...filtered, ...pharosNpcs]

  writeFileSync(OUTPUT, JSON.stringify(merged, null, 2), 'utf-8')
  writeEnchantMeta()
  console.log(`出力: ${OUTPUT} (合計 ${merged.length} NPC)`)
  console.log('=== 完了 ===')
}

main().catch(e => { console.error('エラー:', e); process.exit(1) })
