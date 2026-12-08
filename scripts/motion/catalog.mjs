// motiongraf リポジトリ（CSS モーションのカタログ）の src/ を読んで、
// ブログのギャラリーページが使うデータに変換する。
//
//   buildMotionCatalog(dir)  → { common, total, sections: [{ id, slug, letter, …, cards: [...] }] }
//   splitMotionCatalog(cat)  → { index, sections: { [slug]: … } }   data/motion/ に書く単位
//
// 変換の約束は motiongraf/src/build.js と同じ:
//   - cards.js のカテゴリ順に並べ、cards-extra*.js はファイル名順に各カテゴリ末尾へ足す
//   - build.js の EXCLUDE（カテゴリ）/ EXCLUDE_IDS（カード）に入っているものは外す
//   - CSS は src/blocks/*.css。/* @@ id */ で区切られていれば複数、なければファイル名が id
//   - 新しめの CSS 機能は CSS 文字列から検出して注記を付ける
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

export const FEATURES = [
  { name: '@property', re: /@property\s+--/, note: '登録カスタムプロパティ。Chrome 85+ / Safari 16.4+ / Firefox 128+' },
  { name: 'animation-timeline', re: /animation-timeline\s*:/, note: 'スクロール連動アニメーション。Chrome 115+。未対応では動かない（代替は JS）' },
  { name: 'backdrop-filter', re: /backdrop-filter\s*:/, note: 'Chrome 76+ / Safari 9+（-webkit-）/ Firefox 103+' },
  { name: 'mask', re: /(^|[^-\w])(-webkit-)?mask(-image|-composite|-position|-size)?\s*:/m, note: 'CSS マスク。Chrome 120+ はプレフィックスなしで可。古い Chrome は -webkit-mask' },
  { name: 'color-mix', re: /color-mix\(/, note: 'Chrome 111+ / Safari 16.2+ / Firefox 113+' },
  { name: 'SVG フィルター', re: /filter\s*:\s*url\(#/, note: 'インライン SVG のフィルター参照。ほぼ全ブラウザで可、ただし重い' },
]

const featuresOf = (css) => FEATURES.filter((f) => f.re.test(css)).map(({ name, note }) => ({ name, note }))

// build.js から `const EXCLUDE = [...]` / `const EXCLUDE_IDS = [...]` の配列リテラルだけを読む
// （build.js を require すると index.html を書き出してしまうため）
function readExcludes(buildJsPath) {
  if (!fs.existsSync(buildJsPath)) return { EXCLUDE: [], EXCLUDE_IDS: [] }
  const src = fs.readFileSync(buildJsPath, 'utf8')
  const grab = (name) => {
    const m = src.match(new RegExp(`const\\s+${name}\\s*=\\s*(\\[[\\s\\S]*?\\]);`))
    return m ? Function(`return ${m[1]}`)() : []
  }
  return { EXCLUDE: grab('EXCLUDE'), EXCLUDE_IDS: grab('EXCLUDE_IDS') }
}

// src/blocks/*.css → { id: css }
function readBlocks(blocksDir) {
  const blocks = {}
  for (const f of fs.readdirSync(blocksDir).filter((f) => f.endsWith('.css')).sort()) {
    const src = fs.readFileSync(path.join(blocksDir, f), 'utf8').replace(/\r\n/g, '\n')
    const re = /\/\*\s*@@\s*([\w-]+)\s*\*\//g
    let m
    let prev = null
    let found = false
    while ((m = re.exec(src))) {
      found = true
      if (prev) blocks[prev.id] = src.slice(prev.end, m.index).trim()
      prev = { id: m[1], end: re.lastIndex }
    }
    if (prev) blocks[prev.id] = src.slice(prev.end).trim()
    if (!found) blocks[f.replace(/\.css$/, '')] = src.trim()
  }
  return blocks
}

const clone = (v) => JSON.parse(JSON.stringify(v))

// 題名・英名・タグは元のカタログでは HTML として挿入されるので、実体参照を文字に戻す
const entities = { amp: "&", lt: "<", gt: ">", quot: "\"", "#39": "'", "#x27": "'", nbsp: " " }
const unescapeText = (s) => String(s ?? "").replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (_, k) => entities[k])

function assertSafeMotionHtml(html, contextId) {
  const str = String(html ?? '')
  if (/<script\b|\bon[a-z]+\s*=|javascript\s*:/i.test(str)) {
    throw new Error(`危険なHTMLまたはスクリプト属性が含まれています: ${contextId}`)
  }
  return str
}

export function buildMotionCatalog(dir) {
  const srcDir = path.join(dir, 'src')
  const req = createRequire(path.join(srcDir, 'cards.js'))
  const { EXCLUDE, EXCLUDE_IDS } = readExcludes(path.join(srcDir, 'build.js'))

  // require はキャッシュされるので、元のオブジェクトを壊さないよう複製してから触る
  const sections = clone(req('./cards.js')).filter((s) => !EXCLUDE.includes(s.id))
  sections.forEach((s, i) => { s.letter = String.fromCharCode(65 + i) })

  for (const f of fs.readdirSync(srcDir).filter((f) => /^cards-extra.*\.js$/.test(f)).sort()) {
    for (const [secId, cards] of Object.entries(clone(req('./' + f)))) {
      const sec = sections.find((s) => s.id === secId)
      if (!sec) {
        if (EXCLUDE.includes(secId)) continue
        throw new Error(`カテゴリがありません: ${secId}（${f}）`)
      }
      sec.cards.push(...cards)
    }
  }

  const blocks = readBlocks(path.join(srcDir, 'blocks'))
  const used = new Set(['_common'])
  let no = 0

  const out = sections.map((sec) => {
    const cards = sec.cards
      .filter((c) => !EXCLUDE_IDS.includes(c.id))
      .map((c) => {
        if (!blocks[c.id]) throw new Error(`CSS ブロックがありません: ${c.id}`)
        if (used.has(c.id)) throw new Error(`id が重複しています: ${c.id}`)
        used.add(c.id)
        no += 1
        return {
          id: c.id,
          no,
          accent: c.accent || sec.accent,
          tone: c.tone === 'cool' ? 'cool' : 'cute',
          title: unescapeText(c.title),
          en: unescapeText(c.en),
          tags: (c.tags || []).map(unescapeText),
          desc: assertSafeMotionHtml(c.desc || '', `${c.id}:desc`),
          stage: assertSafeMotionHtml(String(c.stage || ''), `${c.id}:stage`).replace(/\r\n/g, '\n').replace(/\n\s*\n/g, '\n'),
          css: blocks[c.id],
          features: featuresOf(blocks[c.id]),
        }
      })
    return {
      id: sec.id,
      slug: sec.id.replace(/^cat-/, ''),
      letter: sec.letter,
      en: sec.en || '',
      title: sec.title,
      lead: assertSafeMotionHtml(sec.lead || '', `${sec.id}:lead`),
      accent: sec.accent,
      cards,
    }
  })

  return { common: blocks._common || '', total: no, sections: out }
}

// ギャラリーの読み込み単位に分ける。
//   index    … 一覧ページ用。カテゴリの見出しと「代表デモ」1 本だけ（軽い）
//   sections … カテゴリページ用。slug ごとに全カード + 前後のカテゴリ
// featured で { 'cat-hero': 'typewriter' } のように代表デモを指定できる（省略時は先頭）。
export function splitMotionCatalog(catalog, { featured = {} } = {}) {
  const meta = ({ id, slug, letter, en, title, lead, accent, cards }) => ({ id, slug, letter, en, title, lead, accent, count: cards.length })
  const link = (s) => (s ? { slug: s.slug, title: s.title, en: s.en } : null)

  const index = {
    total: catalog.total,
    common: catalog.common,
    sections: catalog.sections.map((s) => ({
      ...meta(s),
      featured: s.cards.find((c) => c.id === featured[s.id]) || s.cards[0] || null,
    })),
  }

  const sections = {}
  catalog.sections.forEach((s, i) => {
    sections[s.slug] = {
      ...meta(s),
      common: catalog.common,
      prev: link(catalog.sections[i - 1]),
      next: link(catalog.sections[i + 1]),
      all: catalog.sections.map((o) => ({ ...link(o), letter: o.letter, count: o.cards.length })),
      cards: s.cards,
    }
  })

  return { index, sections }
}
