import { SitemapStream, streamToPromise } from 'sitemap'
import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async (event) => {
  const [articleDocs, roDocs] = await Promise.all([
    queryCollection(event, 'article')
      .select('path', 'title', 'eyecatch', 'chara', 'description', 'body')
      .all()
      .catch(() => []),
    queryCollection(event, 'roBlog')
      .select('path', 'title', 'eyecatch', 'chara', 'description', 'body')
      .where('isArchived', '=', false)
      .all()
      .catch(() => []),
  ])

  const docs = [...articleDocs, ...roDocs]

  const sitemap = new SitemapStream({
    hostname: 'https://mesa.ink/',
    xmlns: {
      image: true,
      news: false,
      video: false,
      xhtml: true
    }
  })

  for (const doc of docs) {
    if (!doc.path) continue

    const images = []

    if (doc.eyecatch) {
      images.push({
        url: doc.eyecatch.startsWith('http')
          ? doc.eyecatch
          : `https://mesa.ink${doc.eyecatch}`,
        title: doc.title || '',
        caption: doc.description || ''
      })
    }

    if (doc.chara) {
      images.push({
        url: doc.chara.startsWith('http')
          ? doc.chara
          : `https://mesa.ink${doc.chara}`,
        title: `${doc.title || ''} - Character`,
        caption: 'Character illustration'
      })
    }

    if (doc.body && typeof doc.body === 'string') {
      const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g
      let match
      while ((match = imageRegex.exec(doc.body)) !== null) {
        const imageUrl = match[2]
        const imageAlt = match[1]
        if (imageUrl) {
          images.push({
            url: imageUrl.startsWith('http')
              ? imageUrl
              : `https://mesa.ink${imageUrl}`,
            title: imageAlt || '',
            caption: imageAlt || ''
          })
        }
      }
    }

    if (images.length > 0) {
      sitemap.write({
        url: doc.path,
        img: images.map(img => ({
          url: img.url,
          title: img.title,
          caption: img.caption
        }))
      })
    }
  }

  sitemap.end()

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setHeader(event, 'x-content-type-options', 'nosniff')
  setHeader(event, 'x-frame-options', 'DENY')
  return streamToPromise(sitemap)
})
