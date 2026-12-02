// motiongraf リポジトリから data/motion/ を作る。
//
//   npm run import:motion                      … ../motiongraf（隣のフォルダ）から
//   npm run import:motion -- path/to/motiongraf
//   MOTIONGRAF_DIR=... npm run import:motion
//
// 出力（コミットする。Cloudflare のビルドでは motiongraf を参照しない）:
//   data/motion/index.json            一覧ページ用（カテゴリ + 代表デモ）
//   data/motion/sections/<slug>.json  カテゴリページ用（全カード）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildMotionCatalog, splitMotionCatalog } from './catalog.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const source = path.resolve(process.argv[2] || process.env.MOTIONGRAF_DIR || path.join(root, '..', 'motiongraf'))
const outDir = path.join(root, 'data', 'motion')

if (!fs.existsSync(path.join(source, 'src', 'cards.js'))) {
  console.error(`motiongraf が見つかりません: ${source}\n  npm run import:motion -- <motiongraf のパス> で指定してください。`)
  process.exit(1)
}

// 一覧ページの代表デモ。カテゴリ id → カード id（未指定は先頭のカード）
const FEATURED = {}

const catalog = buildMotionCatalog(source)
const { index, sections } = splitMotionCatalog(catalog, { featured: FEATURED })

fs.rmSync(path.join(outDir, 'sections'), { recursive: true, force: true })
fs.mkdirSync(path.join(outDir, 'sections'), { recursive: true })
const write = (file, data) => fs.writeFileSync(path.join(outDir, file), JSON.stringify(data, null, 1) + '\n')

write('index.json', index)
for (const [slug, section] of Object.entries(sections)) write(path.join('sections', `${slug}.json`), section)

console.log(`data/motion/ を更新しました: ${catalog.total} 本 / ${catalog.sections.length} カテゴリ（${path.relative(root, source) || '.'} から）`)
for (const s of index.sections) console.log(`  ${s.letter} ${s.slug.padEnd(8)} ${String(s.count).padStart(3)} 本  ${s.title}`)
