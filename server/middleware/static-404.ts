import { resolveStatic404Response, type CloudflareStatic404Env } from '../utils/static404'

export default defineEventHandler(async (event) => {
  const requestUrl = getRequestURL(event)

  // /search/<keyword> の動的リダイレクトルートを static-404 より先に解決する
  const searchMatch = requestUrl.pathname.match(/^\/search\/([^/]+)\/?$/)
  if (searchMatch?.[1]) {
    let keyword = searchMatch[1]
    try {
      keyword = decodeURIComponent(keyword)
    } catch {
      // 不正なエンコーディング時はそのまま扱う
    }
    const trimmed = keyword.trim().slice(0, 200)
    const location = trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search'
    return sendRedirect(event, location, 301)
  }

  const cloudflareContext = (event.context as {
    cloudflare?: { env?: CloudflareStatic404Env }
  }).cloudflare

  const result = await resolveStatic404Response({
    isDev: Boolean(import.meta.dev),
    isPrerender: Boolean(import.meta.prerender),
    pathname: requestUrl.pathname,
    method: event.method || 'GET',
    requestUrl,
    env: cloudflareContext?.env,
  })

  if (!result) return

  setResponseStatus(event, result.status, 'Not Found')
  setHeader(event, 'content-type', result.contentType)
  setHeader(event, 'cache-control', result.cacheControl)
  return result.body
})
