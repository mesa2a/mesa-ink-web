import { resolveStatic404Response, type CloudflareStatic404Env } from '../utils/static404'

export default defineEventHandler(async (event) => {
  const cloudflareContext = (event.context as {
    cloudflare?: { env?: CloudflareStatic404Env }
  }).cloudflare

  const requestUrl = getRequestURL(event)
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
