import { resolve } from 'node:path'
import { RO_PAPER_CONDITIONS } from '../../../app/utils/roPaper'
import { listRoArticles, readRoArticle, RoPaperFileError, saveRoArticlePaper } from '../../lib/roPaperFiles'

// Nitro の .dev.ts ルート。公開ビルドには登録せず、開発中もローカルの画面からのみ利用する。
const directory = resolve('content/ro/blog')

async function accessArticle<T>(operation: () => Promise<T>) {
  try {
    return await operation()
  } catch (error) {
    if (error instanceof RoPaperFileError) {
      throw createError({ statusCode: error.statusCode, message: error.message })
    }
    throw createError({ statusCode: 500, message: '記事ファイルを処理できませんでした。' })
  }
}

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'cache-control', 'no-store')
  const host = getRequestHeader(event, 'host') ?? ''
  const origin = getRequestHeader(event, 'origin')
  const site = getRequestHeader(event, 'sec-fetch-site')
  const type = getRequestHeader(event, 'content-type')?.split(';')[0]?.trim()
  const local = /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host)
  const sameOrigin = origin === 'http://' + host || origin === 'https://' + host
  if (!local || (site && site !== 'same-origin') || (origin && !sameOrigin) ||
      (event.method === 'POST' && (!sameOrigin || type !== 'application/json'))) {
    throw createError({ statusCode: 403, message: 'ローカルの執筆画面から操作してください。' })
  }
  if (event.method === 'GET') {
    const { slug } = getQuery(event)
    if (slug === undefined) return accessArticle(() => listRoArticles(directory))
    if (typeof slug !== 'string') throw createError({ statusCode: 400, message: '記事を選んでください。' })
    return accessArticle(() => readRoArticle(directory, slug))
  }
  if (event.method !== 'POST') throw createError({ statusCode: 405 })

  const { slug, paperCondition, revision } = await readBody<Record<string, unknown>>(event) ?? {}
  const condition = RO_PAPER_CONDITIONS.find(option => option === paperCondition)
  if (!condition || typeof slug !== 'string' || typeof revision !== 'string' || !/^[a-f0-9]{64}$/.test(revision)) {
    throw createError({ statusCode: 400, message: '記事と用紙の指定を確認してください。' })
  }
  return accessArticle(() => saveRoArticlePaper(directory, slug, condition, revision))
})
