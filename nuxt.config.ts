// https://v3.nuxtjs.org/api/configuration/nuxt.config
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const npmLifecycleEvent = process.env.npm_lifecycle_event || ''
const isDev = npmLifecycleEvent.startsWith('dev') || process.env.NODE_ENV === 'development'

type ToolCatalogEntry = { path: string; public?: boolean; developmentOnly?: boolean }
const toolCatalog = JSON.parse(readFileSync(join(process.cwd(), 'data', 'tool-catalog.json'), 'utf8')) as ToolCatalogEntry[]
const publicToolRoutes = toolCatalog.filter(tool => tool.public).map(tool => tool.path)
const hiddenToolRoutes = toolCatalog
  .filter(tool => !tool.public && !(isDev && tool.developmentOnly))
  .map(tool => tool.path)
const retiredToolRoutes = ['/ro/tool/equip-builder']

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'X-Frame-Options': 'DENY',
  ...(isDev ? {} : {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  }),
}

export default defineNuxtConfig({
  devServer: {
    host: '127.0.0.1'
  },

  features: {
    // 日本語フォントの巨大な @font-face 定義を各HTMLへ重複インライン化しない
    inlineStyles: false
  },

  runtimeConfig: {
    public: {
      siteName: 'めされよ！',
      isDev: isDev,
      ogpProxyUrl: 'https://my-app.mesanium.workers.dev/another-site/ogp/?href=',
    },
  },

  modules: [
    '@nuxt/content',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/google-fonts',
    '@nuxt/image'
  ],

  alias: {
    '~/data': resolve('./data'),
    '~/types': resolve('./types'),
  },

  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true
    },
    compatibilityDate: '2026-03-21',
    prerender: {
      routes: [
        '/404.html',
        '/sitemap.xml',
        '/sitemap-images.xml',
        '/',
        '/tech',
        '/motion/',
        '/ro',
        '/ro/about',
        '/ro/tool',
        '/ro/tool/updates',
        ...publicToolRoutes,
      ],
      crawlLinks: true,
      ignore: ['/api/**', ...hiddenToolRoutes, ...retiredToolRoutes],
      failOnError: true
    },
    minify: true,
    experimental: {
      wasm: false
    },

    // 静的ファイルのキャッシュヘッダー設定
    routeRules: {
      '/**': {
        headers: securityHeaders
      },
      // ハッシュ付きビルド成果物のみ1年間 immutable キャッシュ
      '/_nuxt/**': {
        headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }
      },
      // public/ 配下のハッシュなし静的アセット（画像・フォント差し替え時に再検証可能にする）
      '/**/*.{css,png,jpg,jpeg,gif,ico,svg,woff,woff2,ttf,eot,webp,avif}': {
        headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' }
      },
      // ROツール用の大容量 JSON データ（1日キャッシュ / CDN 7日）
      '/data/**': {
        headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' }
      },
      // サイトマップ（1日間キャッシュ）
      '/sitemap.xml': {
        headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' }
      },
      '/sitemap-images.xml': {
        headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' }
      },
      // ホームページ（1時間キャッシュ）
      '/': {
        headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=7200' }
      },
      '/tech': {
        headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=7200' }
      },
      // 記事詳細ページ（1日キャッシュ、CDN 7日キャッシュ）
      '/article/**': {
        headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' }
      },
      '/ro/blog/**': {
        headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' }
      }
    }
  },

  routeRules: {
    '/ro/blog': { redirect: { to: '/ro', statusCode: 301 } },
    ...Object.fromEntries(hiddenToolRoutes.map((path: string) => [
      path,
      { redirect: { to: '/ro/tool', statusCode: 302 } }
    ])),
    ...Object.fromEntries(retiredToolRoutes.map((path: string) => [
      path,
      { redirect: { to: '/ro/tool/enchant', statusCode: 301 } }
    ])),
    '/author_icon.png': { redirect: { to: '/author_icon.webp', statusCode: 301 } },
    '/logo.png': { redirect: { to: '/logo.webp', statusCode: 301 } },
    '/logo2.png': { redirect: { to: '/logo2.webp', statusCode: 301 } },
    '/top-hero-desk.png': { redirect: { to: '/top-hero-desk.webp', statusCode: 301 } },
    '/top-hero-desk.jpg': { redirect: { to: '/top-hero-desk.webp', statusCode: 301 } },
  },

  googleFonts: {
    families: {
      'Noto Sans JP': [400, 500, 700],
      'M PLUS Rounded 1c': [400, 500, 700, 800],
      'Yusei Magic': [400],
    },
    display: 'swap',
    preload: false,
    prefetch: false,
    preconnect: false,
    download: !isDev,
    inject: true,
  },

  image: {
    format: ['avif', 'webp', 'png', 'jpg'],
    quality: 80,
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536
    },
    cloudinary: {
      baseURL: 'https://res.cloudinary.com/dqlzsiigv/image/upload/v1752762146/blog/public/',
      modifiers: {
        format: 'auto',
        quality: 'auto:good',
        dpr: 'auto'
      }
    },
    provider: isDev ? 'ipx' : 'none',
    domains: ['res.cloudinary.com'],
    densities: [1, 2],
    ipx: {
      modifiers: {
        format: 'webp',
        quality: 80
      }
    }
  },

  css: [
    '@/assets/css/tailwind.css',
    '@/assets/css/animations.scss'
  ],

  tailwindcss: {
    cssPath: resolve('./app/assets/css/tailwind.css'),
    configPath: resolve('./tailwind.config.js'),
  },

  ignore: [
    'scripts/**',
    'draft/**',
    'tmp-screenshots/**',
    '.claude/**'
  ],

  content: {
    build: {
      markdown: {
        highlight: {
          theme: 'dark-plus',
          preload: isDev
            ? ['js', 'ts', 'vue', 'html', 'css']
            : [
                'md', 'js', 'ts', 'vue', 'html', 'css', 'php', 'sql',
                'c', 'mermaid', 'jsonc', 'dockerfile', 'ini', 'apache',
                'toml', 'groovy', 'astro',
              ],
        },
      },
    },
  },

  hooks: {
    'content:file:afterParse': ({ file, content }) => {
      const normalizedId = file.id.replace(/\\/g, '/')
      if (!normalizedId.includes('ro/blog/') || !normalizedId.endsWith('.md')) return
      const bodyValue = content.body && typeof content.body === 'object'
        ? (content.body as { value?: unknown }).value
        : undefined
      if (!Array.isArray(bodyValue)) return

      // RO記事内の独立外部リンク <p><a href="https://...">...</a></p> を OGPCard に変換
      const isElement = (node: any): node is any[] => Array.isArray(node) && typeof node[0] === 'string'

      const walk = (arr: any[], start: number) => {
        for (let i = start; i < arr.length; i++) {
          const node = arr[i]
          if (!isElement(node)) continue

          if (node[0] === 'p' && node.length === 3) {
            const child = node[2]
            if (isElement(child) && child[0] === 'a') {
              const href = child[1]?.href
              if (typeof href === 'string' && (href.startsWith('http://') || href.startsWith('https://'))) {
                arr[i] = ['OGPCard', { href }]
                continue
              }
            }
          }

          walk(node, 2)
        }
      }

      walk(bodyValue, 0)
    },
    'vite:extendConfig': (config, { isClient }) => {
      const configResolve = config.resolve ?? {}
      const rootAliases: Array<{ find: string; replacement: string }> = [
        { find: '~/data', replacement: resolve('./data') },
        { find: '~/types', replacement: resolve('./types') },
      ]
      if (isClient) {
        rootAliases.push({
          find: '#app-manifest',
          replacement: fileURLToPath(new URL('./app-manifest-stub.mjs', import.meta.url)),
        })
      }
      if (Array.isArray(configResolve.alias)) {
        configResolve.alias = [...rootAliases, ...configResolve.alias]
      } else {
        configResolve.alias = {
          ...Object.fromEntries(rootAliases.map(a => [a.find, a.replacement])),
          ...configResolve.alias,
        }
      }
      Object.assign(config, { resolve: configResolve })
    },
  },

  experimental: {
    prerenderErrorPages: true,
    viewTransition: true,
    payloadExtraction: true,
    defaults: {
      nuxtLink: {
        prefetchOn: {
          interaction: true,
          visibility: false,
        },
      },
    },
  },

  app: {
    viewTransition: 'always',
    head: {
      title: 'めされよ！',
      htmlAttrs: {
        lang: 'ja',
      },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      ],
    },
  },

  components: [
    {
      path: '~/components/content',
      global: true,
      pathPrefix: false
    },
    {
      path: '~/components',
      pathPrefix: false
    }
  ],

  vite: {
    optimizeDeps: {
      include: ['vue', 'vue-router'],
      exclude: ['gsap']
    },
    server: isDev ? {
      strictPort: true,
      allowedHosts: ['.trycloudflare.com'],
      fs: {
        strict: true,
        allow: [resolve('.')]
      },
      watch: {
        ignored: ['**/node_modules/**', '**/.git/**', '**/archive/**', '**/.claude/**']
      }
    } : undefined,
    build: {
      sourcemap: false,
      rollupOptions: {},
      chunkSizeWarningLimit: 1000,
      target: 'esnext',
      minify: 'esbuild',
      cssMinify: true,
      reportCompressedSize: false,
    },
    viteNode: {
      requestTimeout: 120000
    }
  },

  compatibilityDate: '2026-03-21'
})
