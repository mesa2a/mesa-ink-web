import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const META_OUTPUT = resolve(__dirname, '..', 'public', 'data', 'enchant-meta.json')

export function todayInTokyo() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function writeEnchantMeta(source = 'RO公式 装備品強化') {
  writeFileSync(
    META_OUTPUT,
    `${JSON.stringify({ updatedAt: todayInTokyo(), source }, null, 2)}\n`,
    'utf-8',
  )
}
