/**
 * スペシャルエンチャントデータ取得スクリプト
 *
 * 使い方: node scripts/scrape-enchant.mjs
 *
 * 公式ページ1枚からスペシャルエンチャントの全データを取得し、
 * public/data/special-enchant.json に出力する。
 */

import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeEnchantMeta } from './enchant-meta.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const URL = 'https://ragnarokonline.gungho.jp/gameguide/system/equip-powerup/special-enchant.html'
const OUTPUT = resolve(__dirname, '..', 'public', 'data', 'special-enchant.json')

function stripTags(html) {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

/** エンチャント効果として有効かチェック */
function isValidEffect(effect) {
  if (!effect || effect.length < 1 || effect.length > 30) return false
  if (effect === '-' || effect === '100%') return false
  // 説明文を除外
  if (effect.includes('エンチャント')) return false
  if (effect.includes('カードスロット')) return false
  if (effect.includes('失敗')) return false
  if (effect.includes('※')) return false
  if (effect.includes('精錬値')) return false
  if (effect.includes('選択')) return false
  if (/^第\d/.test(effect)) return false
  return true
}

function splitEffects(text = '') {
  const normalized = stripTags(text)
    .replace(/(魔力[12]|大聖堂1|攻撃速度[12])\s+(?=先鋭2|消費SP-\d+%)/g, '$1,')

  return normalized
    .split(/[、，,]/)
    .map(e => e.trim())
    .filter(isValidEffect)
}

function parseEnchantPage(html) {
  const npcs = []

  // NPC セクションを分割: <h3 class="hl02" id="xxx">NPC「xxx」</h3>
  const npcRe = /<h3[^>]*id="([^"]*)"[^>]*><span>NPC「([^」]+)」[^<]*<\/span><\/h3>/g
  const npcMatches = []
  let m
  while ((m = npcRe.exec(html)) !== null) {
    npcMatches.push({ id: m[1], name: m[2], start: m.index + m[0].length })
  }

  for (let i = 0; i < npcMatches.length; i++) {
    const npc = npcMatches[i]
    const sectionEnd = i + 1 < npcMatches.length
      ? html.lastIndexOf('<h3', npcMatches[i + 1].start)
      : html.indexOf('id="goTop"', npc.start)
    const section = html.slice(npc.start, sectionEnd > npc.start ? sectionEnd : undefined)

    const npcData = {
      id: npc.id,
      name: npc.name,
      packages: [],
    }

    // パッケージ（h4）で分割
    const pkgRe = /<h4[^>]*>([^<]+)<\/h4>/g
    const pkgMatches = []
    let pm
    while ((pm = pkgRe.exec(section)) !== null) {
      pkgMatches.push({ name: pm[1].trim(), start: pm.index + pm[0].length })
    }

    // パッケージがない場合はセクション全体を1つのパッケージとして扱う
    if (pkgMatches.length === 0) {
      pkgMatches.push({ name: '', start: 0 })
    } else if (pkgMatches[0].start > 0) {
      // 最初の<h4>より前にもエンチャント表がある場合（例: NPC「ミカン」）、
      // h4前の領域を暗黙のパッケージとして先頭に追加し、取りこぼしを防ぐ
      pkgMatches.unshift({ name: '', start: 0 })
    }

    for (let j = 0; j < pkgMatches.length; j++) {
      const pkg = pkgMatches[j]
      const pkgEnd = j + 1 < pkgMatches.length ? pkgMatches[j + 1].start : section.length
      const pkgSection = section.slice(pkg.start, pkgEnd)

      // 費用/説明を取得
      const descMatch = pkgSection.match(/<p>([^]*?)<\/p>/)
      const description = descMatch ? stripTags(descMatch[1]).replace(/\s+/g, ' ') : ''

      // テーブルを解析（装備ごと）
      const tables = []
      const tableRe = /<table[^>]*>([\s\S]*?)<\/table>/gi
      let tm
      while ((tm = tableRe.exec(pkgSection)) !== null) {
        const tableHtml = tm[1]

        // テーブルが3列か2列か判定
        const is3Col = /<th[^>]*>対象アイテム名<\/th>/i.test(tableHtml)
          || /<th[^>]*>対象箇所<\/th>/i.test(tableHtml)

        // 装備名をtheadから取得（2列テーブル用）
        const thMatch = tableHtml.match(/<thead>[\s\S]*?<th>([^<]+)<\/th>/)
        if (!thMatch && !is3Col) continue
        const equipName = thMatch ? thMatch[1].trim() : ''

        // 手数料/説明テーブル・不正な装備名をスキップ（2列テーブルのみ）
        if (!is3Col && (equipName.includes('確定エンチャント') || equipName.includes('通常エンチャント')
          || equipName.includes('手数料') || equipName.includes('成功率')
          || equipName.includes('以下の効果') || equipName.includes('ランダム')
          || equipName.includes('エンチャント可能') || equipName.length > 50)) continue

        // 失敗条件
        const failMatch = tableHtml.match(/失敗すると装備は消滅/)
        const canFail = !!failMatch
        const noFail = !!tableHtml.match(/失敗はありません/)

        // エンチャントスロットを取得
        const slots = []
        let lastEffects = [] // rowspan対応
        let currentEquipName3col = [] // 3列テーブル用の装備名追跡（配列）
        const trRe = /<tr>([\s\S]*?)<\/tr>/gi
        let tr
        while ((tr = trRe.exec(tableHtml)) !== null) {
          const row = tr[1]
          const tds = []
          const tdRe = /<td[^>]*>([\s\S]*?)<\/td>/gi
          let td
          while ((td = tdRe.exec(row)) !== null) {
            tds.push(td[1])
          }
          if (tds.length === 0) continue

          if (is3Col) {
            // 3列テーブル: 装備名(rowspan) | スロットラベル | エンチャント効果
            let slotRaw, effectRaw
            if (tds.length >= 3) {
              // 装備名行（br区切りで複数装備の場合あり）
              const rawEquipNames = tds[0].split(/<br\s*\/?>/i).map(s => stripTags(s)).filter(s => s.length > 0)
              currentEquipName3col = rawEquipNames
              slotRaw = tds[1]
              effectRaw = tds[2]
            } else if (tds.length === 2) {
              // rowspanで装備名省略
              slotRaw = tds[0]
              effectRaw = tds[1]
            } else if (tds.length === 1) {
              // rowspanでスロットラベルのみ
              slotRaw = tds[0]
              effectRaw = null
            } else {
              continue
            }

            // 手数料・成功率行をスキップ
            const slotLabel = stripTags(slotRaw || '')
            if (slotLabel.includes('手数料') || slotLabel.includes('成功率') || slotLabel.includes('成功確率')) continue
            if (currentEquipName3col.includes('手数料') || currentEquipName3col.includes('成功率')) continue

            const refineMatch = (slotRaw || '').match(/精錬値(\d+)以上/)
            const refineReq = refineMatch ? parseInt(refineMatch[1], 10) : 0
            const refineExact = (slotRaw || '').match(/精錬値(\d+)\)/)
            const refineReqExact = refineExact ? parseInt(refineExact[1], 10) : 0

            let effects = []
            if (effectRaw) {
              effects = splitEffects(effectRaw)
              lastEffects = effects
            } else {
              effects = lastEffects
            }

            // currentEquipName3colは配列（br区切りの複数装備）
            const equipNames = Array.isArray(currentEquipName3col) ? currentEquipName3col : [currentEquipName3col]
            const validNames = equipNames.filter(n => n
              && !n.includes('手数料') && !n.includes('成功率')
              && !n.includes('確定エンチャント') && !n.includes('通常エンチャント'))

            if (effects.length > 0 && validNames.length > 0) {
              for (const eqName of validNames) {
                let existing = tables.find(t => t.equipName === eqName)
                if (!existing) {
                  existing = { equipName: eqName, canFail, noFail, slots: [] }
                  tables.push(existing)
                }
                existing.slots.push({
                  label: slotLabel.replace(/\s+/g, ' '),
                  refineRequired: refineReqExact || refineReq,
                  effects,
                })
              }
            }
          } else {
            // 2列テーブル: スロットラベル | エンチャント効果
            const slotLabel = stripTags(tds[0])
            const refineMatch = tds[0].match(/精錬値(\d+)以上/)
            const refineReq = refineMatch ? parseInt(refineMatch[1], 10) : 0
            const refineExact = tds[0].match(/精錬値(\d+)で/)
            const refineReqExact = refineExact ? parseInt(refineExact[1], 10) : 0

            let effects = []
            if (tds.length >= 2) {
              effects = splitEffects(tds[1])
              lastEffects = effects
            } else {
              effects = lastEffects
            }

            if (effects.length > 0) {
              slots.push({
                label: slotLabel.replace(/\s+/g, ' '),
                refineRequired: refineReqExact || refineReq,
                effects,
              })
            }
          }
        }

        if (!is3Col && slots.length > 0) {
          tables.push({
            equipName,
            canFail,
            noFail,
            slots,
          })
        }
      }

      if (tables.length > 0) {
        npcData.packages.push({
          name: pkg.name,
          description,
          equipments: tables,
        })
      }
    }

    if (npcData.packages.length > 0) {
      npcs.push(npcData)
    }
  }

  return npcs
}

async function main() {
  console.log('=== スペシャルエンチャントデータ取得 ===')
  console.log(`取得元: ${URL}`)

  const res = await fetch(URL)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const html = await res.text()
  console.log(`ページ取得完了: ${html.length} bytes`)

  const data = parseEnchantPage(html)

  // 統計
  let totalEquip = 0
  let totalEffects = new Set()
  for (const npc of data) {
    for (const pkg of npc.packages) {
      totalEquip += pkg.equipments.length
      for (const equip of pkg.equipments) {
        for (const slot of equip.slots) {
          for (const effect of slot.effects) {
            totalEffects.add(effect)
          }
        }
      }
    }
  }

  console.log(`NPC: ${data.length}名`)
  console.log(`装備: ${totalEquip}種`)
  console.log(`ユニークなエンチャント効果: ${totalEffects.size}種`)

  writeFileSync(OUTPUT, JSON.stringify(data, null, 2), 'utf-8')
  writeEnchantMeta()
  console.log(`出力: ${OUTPUT}`)
  console.log('=== 完了 ===')
}

main().catch(e => { console.error('エラー:', e); process.exit(1) })
