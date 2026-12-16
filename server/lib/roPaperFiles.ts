import { isUtf8 } from 'node:buffer'
import { createHash, randomUUID } from 'node:crypto'
import { lstat, open, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { isMap, isScalar, isSeq, parseDocument } from 'yaml'
import {
  DEFAULT_RO_PAPER_CONDITION, RO_PAPER_CONDITIONS, type RoPaperCondition,
} from '../../app/utils/roPaper'

export interface RoArticleSummary {
  slug: string
  title: string
  createdAt: string
  isArchived: boolean
  paperCondition: RoPaperCondition
}

export interface RoArticleDetail extends RoArticleSummary {
  revision: string
  description: string
  eyecatch: string
  tags: string[]
  body: string
}

export class RoPaperFileError extends Error {
  constructor(readonly statusCode: 400 | 404 | 409, message: string) {
    super(message)
  }
}

const missing = () => new RoPaperFileError(404, '対象の記事が見つかりません。')
const conflict = () => new RoPaperFileError(409, '記事が変更されました。再読み込みしてください。')
const invalid = () => new RoPaperFileError(400, '記事のフロントマターを確認してください。')
const validPaper = (value: unknown): value is RoPaperCondition =>
  RO_PAPER_CONDITIONS.some(option => option === value)

function articlePath(directory: string, slug: string) {
  if (typeof slug !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(slug)) {
    throw new RoPaperFileError(400, '記事の指定が正しくありません。')
  }
  return join(directory, slug + '.md')
}

async function readSource(path: string) {
  try {
    const info = await lstat(path)
    if (!info.isFile() || info.nlink !== 1) throw missing()
    const handle = await open(path, 'r')
    try {
      const current = await handle.stat()
      if (current.ino !== info.ino || current.dev !== info.dev) throw conflict()
      const bytes = await handle.readFile()
      if (!isUtf8(bytes)) throw invalid()
      return { source: bytes.toString('utf8'), mode: current.mode }
    } finally {
      await handle.close()
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw missing()
    throw error
  }
}

function parseArticle(slug: string, source: string) {
  const match = /^\uFEFF?---[ \t]*(\r?\n)([\s\S]*?\n)---[ \t]*(?:\r?\n|$)/.exec(source)
  if (!match?.[1] || !match[2]) throw invalid()
  const [, newline, header] = match
  const doc = parseDocument(header)
  if (doc.errors.length || doc.warnings.length || !isMap(doc.contents) || doc.contents.flow) throw invalid()

  const title = doc.get('title')
  const createdAt = doc.get('created_at')
  if (typeof title !== 'string' || typeof createdAt !== 'string') throw invalid()

  // YAMLを再出力するとコメントや引用符、複数行の値まで変わるため、値の範囲だけを差し替える。
  const start = source.indexOf('\n') + 1
  let from = start + header.length
  let to = from
  let paperCondition: RoPaperCondition = DEFAULT_RO_PAPER_CONDITION
  const paper = doc.get('paper_condition', true)
  if (paper !== undefined) {
    if (!isScalar(paper) || !validPaper(paper.value) || !paper.range ||
      paper.anchor || paper.type === 'BLOCK_LITERAL' || paper.type === 'BLOCK_FOLDED') throw invalid()
    const quote = paper.type === 'QUOTE_SINGLE' || paper.type === 'QUOTE_DOUBLE' ? 1 : 0
    from = start + paper.range[0] + quote
    to = start + paper.range[1] - quote
    paperCondition = paper.value
  }

  const tags = doc.get('blog_tags')
  const description = doc.get('description')
  const eyecatch = doc.get('eyecatch')
  const detail: RoArticleDetail = {
    slug, title, createdAt,
    isArchived: doc.get('isArchived') === true,
    paperCondition,
    revision: createHash('sha256').update(source).digest('hex'),
    description: typeof description === 'string' ? description : '',
    eyecatch: typeof eyecatch === 'string' ? eyecatch : '',
    tags: isSeq(tags) ? tags.items.flatMap(t => isScalar(t) && typeof t.value === 'string' ? [t.value] : []) : [],
    body: source.slice(match[0].length),
  }

  function withPaper(value: RoPaperCondition) {
    const replacement = paper === undefined ? 'paper_condition: ' + value + newline : value
    return source.slice(0, from) + replacement + source.slice(to)
  }
  return { detail, withPaper }
}

export async function readRoArticle(directory: string, slug: string): Promise<RoArticleDetail> {
  const { source } = await readSource(articlePath(directory, slug))
  return parseArticle(slug, source).detail
}

export async function listRoArticles(directory: string): Promise<RoArticleSummary[]> {
  const files = await readdir(directory, { withFileTypes: true })
  const summaries = await Promise.all(files.filter(f => f.isFile() && f.name.endsWith('.md')).map(async file => {
    try {
      const { slug, title, createdAt, isArchived, paperCondition } = await readRoArticle(directory, file.name.slice(0, -3))
      return { slug, title, createdAt, isArchived, paperCondition }
    } catch (error) {
      // 書きかけのファイルがあっても、他の記事は引き続き選択できるようにする。
      if (error instanceof RoPaperFileError) return null
      throw error
    }
  }))
  return summaries.filter(article => article !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.slug.localeCompare(b.slug))
}

const saving = new Set<string>()

export async function saveRoArticlePaper(
  directory: string, slug: string, paperCondition: RoPaperCondition, revision: string,
): Promise<RoArticleDetail> {
  if (!validPaper(paperCondition)) throw new RoPaperFileError(400, 'ルーズリーフの指定が正しくありません。')
  const path = articlePath(directory, slug)
  if (saving.has(path)) throw conflict()
  saving.add(path)
  try {
    const { source, mode } = await readSource(path)
    const { detail, withPaper } = parseArticle(slug, source)
    if (detail.revision !== revision) throw conflict()
    if (detail.paperCondition === paperCondition) return detail
    const updated = withPaper(paperCondition)
    const result = parseArticle(slug, updated).detail
    if (result.paperCondition !== paperCondition) throw invalid()

    // 元ファイルを切り詰めず、置換の直前に外部エディターで変更されていないか確認する。
    const temp = path + '.' + randomUUID() + '.tmp'
    try {
      await writeFile(temp, updated, { flag: 'wx', mode })
      if ((await readSource(path)).source !== source) throw conflict()
      await rename(temp, path)
    } finally {
      await rm(temp, { force: true })
    }
    return result
  } finally {
    saving.delete(path)
  }
}
