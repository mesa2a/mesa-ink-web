export interface CloudflareAssetsBinding {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
}

export interface CloudflareStatic404Env {
  DB?: unknown
  ASSETS?: CloudflareAssetsBinding
}

export interface ResolveStatic404Options {
  isDev: boolean
  isPrerender: boolean
  pathname: string
  method: string
  requestUrl: string | URL
  env?: CloudflareStatic404Env
}

export interface Static404Result {
  status: 404
  contentType: string
  cacheControl: string
  body: string
}

const FALLBACK_404_HTML =
  '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>404 Not Found | めされよ！</title></head><body><h1>404 Not Found</h1><p>お探しのページは見つかりませんでした。</p><p><a href="/">ホームに戻る</a></p></body></html>'

/**
 * D1 未接続の本番 Cloudflare Workers で未プリレンダリング URL へアクセスされた際、
 * 静的生成済みの /404.html を 404 ステータスで返すレスポンスを組み立てる。
 */
export async function resolveStatic404Response(
  options: ResolveStatic404Options
): Promise<Static404Result | null> {
  if (options.isDev || options.isPrerender) return null
  if (!options.env?.ASSETS || options.env.DB) return null
  if (options.pathname.startsWith('/__nuxt_error')) return null

  const isHead = options.method.toUpperCase() === 'HEAD'
  let body = FALLBACK_404_HTML

  try {
    const assetUrl = new URL('/404.html', options.requestUrl)
    const response = await options.env.ASSETS.fetch(new Request(assetUrl, { method: 'GET' }))
    if (response.ok) {
      body = await response.text()
    }
  } catch {
    // 404.html の取得に失敗しても 500 には落とさずフォールバック HTML を返す
  }

  return {
    status: 404,
    contentType: 'text/html; charset=utf-8',
    cacheControl: 'no-store',
    body: isHead ? '' : body,
  }
}
