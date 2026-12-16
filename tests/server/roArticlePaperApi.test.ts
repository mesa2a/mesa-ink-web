import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const files = vi.hoisted(() => ({
  listRoArticles: vi.fn(),
  readRoArticle: vi.fn(),
  saveRoArticlePaper: vi.fn(),
  RoPaperFileError: class extends Error { statusCode = 409 },
}))
vi.mock('../../server/lib/roPaperFiles', () => files)

const directory = resolve('content/ro/blog')
const request = { slug: '2026-03-19', paperCondition: 'tears', revision: 'a'.repeat(64) }
const headers = {
  host: '127.0.0.1:3000',
  origin: 'http://127.0.0.1:3000',
  'sec-fetch-site': 'same-origin',
  'content-type': 'application/json',
}

async function call(method: string, body: unknown = request, overrides: Record<string, string> = {}, query = {}) {
  const incoming: Record<string, string> = { ...headers, ...overrides }
  vi.stubGlobal('getRequestHeader', (_event: unknown, name: string) => incoming[name])
  vi.stubGlobal('getQuery', () => query)
  vi.stubGlobal('readBody', async () => body)
  const { default: handler } = await import('../../server/api/ro/article-paper.dev')
  return handler({ method } as Parameters<typeof handler>[0])
}

describe('開発用のRO記事用紙API', () => {
  beforeEach(() => {
    vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
    vi.stubGlobal('setResponseHeader', vi.fn())
    vi.stubGlobal('createError', (data: object) => Object.assign(new Error(), data))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('記事一覧と選択した記事を固定のディレクトリから取得する', async () => {
    files.listRoArticles.mockResolvedValueOnce([{ slug: request.slug }])
    files.readRoArticle.mockResolvedValueOnce(request)
    expect(await call('GET', null, { origin: '' })).toEqual([{ slug: request.slug }])
    expect(await call('GET', null, {}, { slug: request.slug })).toEqual(request)
    expect(files.listRoArticles).toHaveBeenCalledWith(directory)
    expect(files.readRoArticle).toHaveBeenCalledWith(directory, request.slug)
  })

  it('ローカルの同一オリジンから、指定した記事の紙だけを保存する', async () => {
    files.saveRoArticlePaper.mockResolvedValueOnce(request)
    expect(await call('POST')).toEqual(request)
    expect(files.saveRoArticlePaper).toHaveBeenCalledWith(directory, request.slug, 'tears', request.revision)
  })

  it.each([
    { origin: 'https://example.org' },
    { origin: '' },
    { host: 'example.org', origin: 'https://example.org' },
    { 'sec-fetch-site': 'cross-site' },
    { 'content-type': 'text/plain' },
  ])('外部や不正な形式のリクエストを遮断する %j', async headers => {
    await expect(call('POST', request, headers)).rejects.toMatchObject({ statusCode: 403 })
    expect(files.saveRoArticlePaper).not.toHaveBeenCalled()
  })

  it.each([null, {}, { ...request, paperCondition: 'old' }, { ...request, revision: '' }, { ...request, slug: 1 }])(
    '無効な変更を保存しない %j', async body => {
      await expect(call('POST', body)).rejects.toMatchObject({ statusCode: 400 })
      expect(files.saveRoArticlePaper).not.toHaveBeenCalled()
    },
  )

  it('競合は409として伝え、内部エラーではパスを公開しない', async () => {
    files.saveRoArticlePaper.mockRejectedValueOnce(new files.RoPaperFileError())
    await expect(call('POST')).rejects.toMatchObject({ statusCode: 409 })
    files.saveRoArticlePaper.mockRejectedValueOnce(new Error('secret-path'))
    await expect(call('POST')).rejects.toMatchObject({ statusCode: 500, message: expect.not.stringContaining('secret-path') })
  })
})
