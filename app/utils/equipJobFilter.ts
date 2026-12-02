import { normalizeSearchText } from '~/utils/searchText'
import { RATORIO_JOB_GROUPS } from '~/utils/ratorioUrl'

type RatorioJob = {
  id: number
  label: string
  groupLabel: string
}

const RATORIO_JOBS: RatorioJob[] = RATORIO_JOB_GROUPS.flatMap(group =>
  group.jobs.map(job => ({ ...job, groupLabel: group.label })),
)

const FOURTH_JOB_FAMILIES: Record<string, string> = {
  ドラゴンナイト: 'ソードマン',
  インペリアルガード: 'ソードマン',
  マイスター: 'マーチャント',
  バイオロ: 'マーチャント',
  シャドウクロス: 'シーフ',
  アビスチェイサー: 'シーフ',
  カーディナル: 'アコライト',
  インクイジター: 'アコライト',
  ウィンドホーク: 'アーチャー',
  トルバドゥール: 'アーチャー',
  トルヴェール: 'アーチャー',
  アークメイジ: 'マジシャン',
  エレメンタルマスター: 'マジシャン',
}

const THIRD_JOB_FAMILIES: Record<string, string> = {
  ルーンナイト: 'ソードマン',
  ロイヤルガード: 'ソードマン',
  メカニック: 'マーチャント',
  ジェネティック: 'マーチャント',
  ギロチンクロス: 'シーフ',
  シャドウチェイサー: 'シーフ',
  アークビショップ: 'アコライト',
  修羅: 'アコライト',
  レンジャー: 'アーチャー',
  ミンストレル: 'アーチャー',
  ワンダラー: 'アーチャー',
  ウォーロック: 'マジシャン',
  ソーサラー: 'マジシャン',
}

function compactJobText(value = '') {
  return normalizeSearchText(value).replace(/\s+/g, '')
}

function jobTerms(value = '') {
  return normalizeSearchText(value).split(/\s+/).map(compactJobText).filter(Boolean)
}

function findRatorioJob(jobId: number | null | undefined) {
  if (typeof jobId !== 'number') return null
  return RATORIO_JOBS.find(job => job.id === jobId) ?? null
}

function jobMatchTokens(job: RatorioJob) {
  const tokens = new Set<string>([
    '全ての職業',
    job.label,
  ])

  if (job.groupLabel === '4次職') {
    tokens.add('4次職 拡張4次職')
    tokens.add('3次職 4次職')
    tokens.add('上位2次職 3次職 4次職')

    const family = FOURTH_JOB_FAMILIES[job.label]
    if (family) tokens.add(`4次職${family}系`)
  }

  if (job.groupLabel === '3次職') {
    tokens.add('3次職 4次職')
    tokens.add('上位2次職 3次職 4次職')
    tokens.add(`${job.label}系`)

    const family = THIRD_JOB_FAMILIES[job.label]
    if (family) tokens.add(`3次職${family}系`)
  }

  if (job.label === 'トルバドゥール' || job.label === 'トルヴェール') {
    tokens.add('トルバドゥール トルヴェール')
  }

  if (job.label === 'ミンストレル' || job.label === 'ワンダラー') {
    tokens.add('ミンストレル系 ワンダラー系')
  }

  if (job.label === '蜃気楼' || job.label === '不知火') {
    tokens.add('蜃気楼 不知火')
  }

  if (job.label === '影狼' || job.label === '朧') {
    tokens.add('影狼系 朧系')
  }

  tokens.add(`${job.label}系`)

  return [...tokens].map(compactJobText).filter(Boolean)
}

function standaloneJobMatchTokens(job: RatorioJob) {
  const tokens = new Set<string>()

  if (job.groupLabel === '4次職') tokens.add('4次職')
  if (job.groupLabel === '3次職') tokens.add('3次職')

  return [...tokens].map(compactJobText).filter(Boolean)
}

export function equipMatchesRatorioJob(equipJob: string | null | undefined, jobId: number | null | undefined) {
  const job = findRatorioJob(jobId)
  if (!job) return true

  const text = compactJobText(equipJob || '')
  const terms = jobTerms(equipJob || '')
  if (!text) return true

  if (text.includes(compactJobText('ノービス系を除く全ての職業'))) {
    return !job.label.includes('ノービス')
  }

  if (jobMatchTokens(job).some(token => text.includes(token))) return true

  return standaloneJobMatchTokens(job).some(token => terms.includes(token))
}
