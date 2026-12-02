import { describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('static 404 configuration and wiring', () => {
  it('enables prerenderErrorPages and includes /404.html in nuxt.config.ts', () => {
    const config = read('nuxt.config.ts')

    expect(config).toMatch(/prerenderErrorPages:\s*true/)
    expect(config).toMatch(/routes:\s*\[[\s\S]*['"]\/404\.html['"][\s\S]*\]/)
  })

  it('wires server/middleware/static-404.ts to resolveStatic404Response', () => {
    const middlewarePath = 'server/middleware/static-404.ts'

    expect(existsSync(middlewarePath)).toBe(true)
    const middleware = read(middlewarePath)
    expect(middleware).toContain('resolveStatic404Response')
  })
})

describe('resolveStatic404Response', () => {
  const loadResolver = async () => {
    const mod = await import('../../server/utils/static404')
    return mod.resolveStatic404Response
  }

  it('returns null without calling ASSETS.fetch when isDev is true', async () => {
    const resolveStatic404Response = await loadResolver()
    const fetchMock = vi.fn()

    const result = await resolveStatic404Response({
      isDev: true,
      isPrerender: false,
      pathname: '/article/unknown/missing',
      method: 'GET',
      requestUrl: 'https://mesa.ink/article/unknown/missing',
      env: { ASSETS: { fetch: fetchMock } },
    })

    expect(result).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns null without calling ASSETS.fetch when isPrerender is true', async () => {
    const resolveStatic404Response = await loadResolver()
    const fetchMock = vi.fn()

    const result = await resolveStatic404Response({
      isDev: false,
      isPrerender: true,
      pathname: '/article/unknown/missing',
      method: 'GET',
      requestUrl: 'https://mesa.ink/article/unknown/missing',
      env: { ASSETS: { fetch: fetchMock } },
    })

    expect(result).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns null when D1 binding (env.DB) is configured', async () => {
    const resolveStatic404Response = await loadResolver()
    const fetchMock = vi.fn()

    const result = await resolveStatic404Response({
      isDev: false,
      isPrerender: false,
      pathname: '/article/unknown/missing',
      method: 'GET',
      requestUrl: 'https://mesa.ink/article/unknown/missing',
      env: { DB: {}, ASSETS: { fetch: fetchMock } },
    })

    expect(result).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns null when env.ASSETS is unavailable', async () => {
    const resolveStatic404Response = await loadResolver()

    const result = await resolveStatic404Response({
      isDev: false,
      isPrerender: false,
      pathname: '/article/unknown/missing',
      method: 'GET',
      requestUrl: 'https://mesa.ink/article/unknown/missing',
      env: {},
    })

    expect(result).toBeNull()
  })

  it('returns null for /__nuxt_error internal requests', async () => {
    const resolveStatic404Response = await loadResolver()
    const fetchMock = vi.fn()

    const result = await resolveStatic404Response({
      isDev: false,
      isPrerender: false,
      pathname: '/__nuxt_error',
      method: 'GET',
      requestUrl: 'https://mesa.ink/__nuxt_error',
      env: { ASSETS: { fetch: fetchMock } },
    })

    expect(result).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fetches /404.html from ASSETS and returns 404 payload for missing routes', async () => {
    const resolveStatic404Response = await loadResolver()
    const expectedHtml = '<!DOCTYPE html><html><body>おや、道に迷ってしもうたかのう？</body></html>'
    const fetchMock = vi.fn().mockResolvedValue(new Response(expectedHtml, { status: 200 }))

    const result = await resolveStatic404Response({
      isDev: false,
      isPrerender: false,
      pathname: '/ro/blog/nonexistent',
      method: 'GET',
      requestUrl: 'https://mesa.ink/ro/blog/nonexistent',
      env: { ASSETS: { fetch: fetchMock } },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const req = fetchMock.mock.calls[0]?.[0] as Request
    expect(req.url).toBe('https://mesa.ink/404.html')
    expect(req.method).toBe('GET')
    expect(result).toEqual({
      status: 404,
      contentType: 'text/html; charset=utf-8',
      cacheControl: 'no-store',
      body: expectedHtml,
    })
  })

  it('returns status 404 with empty body for HEAD requests', async () => {
    const resolveStatic404Response = await loadResolver()
    const fetchMock = vi.fn().mockResolvedValue(new Response('<html>404</html>', { status: 200 }))

    const result = await resolveStatic404Response({
      isDev: false,
      isPrerender: false,
      pathname: '/article/unknown/missing',
      method: 'HEAD',
      requestUrl: 'https://mesa.ink/article/unknown/missing',
      env: { ASSETS: { fetch: fetchMock } },
    })

    expect(result).toEqual({
      status: 404,
      contentType: 'text/html; charset=utf-8',
      cacheControl: 'no-store',
      body: '',
    })
  })

  it('returns fallback 404 HTML when ASSETS.fetch returns non-ok or throws', async () => {
    const resolveStatic404Response = await loadResolver()

    const notFoundResult = await resolveStatic404Response({
      isDev: false,
      isPrerender: false,
      pathname: '/missing',
      method: 'GET',
      requestUrl: 'https://mesa.ink/missing',
      env: { ASSETS: { fetch: vi.fn().mockResolvedValue(new Response('Not Found', { status: 404 })) } },
    })
    expect(notFoundResult?.status).toBe(404)
    expect(notFoundResult?.contentType).toBe('text/html; charset=utf-8')
    expect(notFoundResult?.cacheControl).toBe('no-store')
    expect(notFoundResult?.body).toContain('404')

    const threwGetResult = await resolveStatic404Response({
      isDev: false,
      isPrerender: false,
      pathname: '/missing',
      method: 'GET',
      requestUrl: 'https://mesa.ink/missing',
      env: { ASSETS: { fetch: vi.fn().mockRejectedValue(new Error('network error')) } },
    })
    expect(threwGetResult?.status).toBe(404)
    expect(threwGetResult?.contentType).toBe('text/html; charset=utf-8')
    expect(threwGetResult?.cacheControl).toBe('no-store')
    expect(threwGetResult?.body).toContain('404')

    const threwHeadResult = await resolveStatic404Response({
      isDev: false,
      isPrerender: false,
      pathname: '/missing',
      method: 'HEAD',
      requestUrl: 'https://mesa.ink/missing',
      env: { ASSETS: { fetch: vi.fn().mockRejectedValue(new Error('network error')) } },
    })
    expect(threwHeadResult).toEqual({
      status: 404,
      contentType: 'text/html; charset=utf-8',
      cacheControl: 'no-store',
      body: '',
    })
  })
})
