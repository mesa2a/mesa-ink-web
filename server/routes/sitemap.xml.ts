import { SitemapStream, streamToPromise } from 'sitemap'
import { queryCollection } from '@nuxt/content/server'
import motionIndex from '../../data/motion/index.json'
import toolCatalog from '../../data/tool-catalog.json'

export default defineEventHandler(async (event) => {
  const [articleDocs, roDocs] = await Promise.all([
    queryCollection(event, 'article')
      .select('path', 'created_at', 'updated_at')
      .all()
      .catch(() => []),
    queryCollection(event, 'roBlog')
      .select('path', 'created_at', 'updated_at')
      .where('isArchived', '=', false)
      .all()
      .catch(() => []),
  ])

  const sitemap = new SitemapStream({
    hostname: 'https://mesa.ink/'
  })

  // ポータル・IT側トップ・モーションギャラリー
  sitemap.write({
    url: '/',
    changefreq: 'daily',
    priority: 1.0
  })

  sitemap.write({
    url: '/tech',
    changefreq: 'daily',
    priority: 0.95
  })

  sitemap.write({ url: '/motion/', changefreq: 'weekly', priority: 0.8 })
  for (const section of motionIndex.sections) {
    sitemap.write({ url: `/motion/${section.slug}/`, changefreq: 'weekly', priority: 0.7 })
  }

  // RO側トップ・アバウト・ツール
  sitemap.write({ url: '/ro', changefreq: 'daily', priority: 0.9 })
  sitemap.write({ url: '/ro/about', changefreq: 'monthly', priority: 0.4 })
  const publicTools = toolCatalog.filter(tool => tool.public)
  if (publicTools.length > 0) {
    sitemap.write({ url: '/ro/tool', changefreq: 'weekly', priority: 0.8 })
    sitemap.write({ url: '/ro/tool/updates', changefreq: 'weekly', priority: 0.5 })
    for (const tool of publicTools) {
      sitemap.write({
        url: tool.path,
        changefreq: 'weekly',
        priority: tool.priority ?? 0.7
      })
    }
  }

  for (const doc of articleDocs) {
    if (!doc.path) continue

    let priority = 0.5
    let changefreq: 'daily' | 'weekly' | 'monthly' = 'monthly'

    if (doc.path.startsWith('/blog/')) {
      priority = 0.8
      changefreq = 'weekly'
    } else if (doc.path.startsWith('/docs/')) {
      priority = 0.7
      changefreq = 'monthly'
    }

    if (doc.path.split('/').length === 3) {
      priority = 0.9
      changefreq = 'weekly'
    }

    sitemap.write({
      url: doc.path,
      changefreq,
      priority,
      lastmod: doc.updated_at || doc.created_at || new Date().toISOString()
    })
  }

  for (const doc of roDocs) {
    if (!doc.path) continue
    sitemap.write({
      url: doc.path,
      changefreq: 'weekly',
      priority: 0.8,
      lastmod: doc.updated_at || doc.created_at || new Date().toISOString()
    })
  }

  sitemap.end()

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setHeader(event, 'x-content-type-options', 'nosniff')
  setHeader(event, 'x-frame-options', 'DENY')
  return streamToPromise(sitemap)
})
