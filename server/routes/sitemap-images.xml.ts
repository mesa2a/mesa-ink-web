import { SitemapStream, streamToPromise } from 'sitemap'
import { queryCollection } from '@nuxt/content/server'

const BASE_URL = 'https://mesa.ink'
const IMAGE_TAGS = new Set(['img', 'nuxt-img', 'nuxt-picture', 'NuxtImg', 'NuxtPicture'])

interface ExtractedImage {
  src: string
  alt: string
}

function toAbsoluteUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim()
  if (!trimmed || trimmed.startsWith('data:')) return null
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
  return `${BASE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`
}

/**
 * Nuxt Content v3 の minimark AST / HAST オブジェクト / Markdown 文字列から画像を抽出する
 */
function extractBodyImages(body: unknown): ExtractedImage[] {
  const found: ExtractedImage[] = []

  const walk = (node: unknown) => {
    if (!node) return

    if (Array.isArray(node)) {
      if (typeof node[0] === 'string' && node[1] && typeof node[1] === 'object' && !Array.isArray(node[1])) {
        const tag = node[0]
        const props = node[1] as Record<string, unknown>
        if (IMAGE_TAGS.has(tag) && typeof props.src === 'string') {
          found.push({
            src: props.src,
            alt: typeof props.alt === 'string' ? props.alt : '',
          })
        }
        for (let i = 2; i < node.length; i++) {
          walk(node[i])
        }
        return
      }
      for (const item of node) walk(item)
      return
    }

    if (typeof node === 'object') {
      const obj = node as Record<string, unknown>
      if (typeof obj.tag === 'string' && IMAGE_TAGS.has(obj.tag) && obj.props && typeof obj.props === 'object') {
        const props = obj.props as Record<string, unknown>
        if (typeof props.src === 'string') {
          found.push({
            src: props.src,
            alt: typeof props.alt === 'string' ? props.alt : '',
          })
        }
      }
      if (Array.isArray(obj.value)) walk(obj.value)
      if (Array.isArray(obj.children)) walk(obj.children)
    }
  }

  if (typeof body === 'string') {
    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g
    let match: RegExpExecArray | null
    while ((match = imageRegex.exec(body)) !== null) {
      if (match[2]) {
        found.push({ src: match[2], alt: match[1] || '' })
      }
    }
  } else {
    walk(body)
  }

  return found
}

export default defineEventHandler(async (event) => {
  const [articleDocs, roDocs] = await Promise.all([
    queryCollection(event, 'article')
      .select('path', 'title', 'eyecatch', 'chara', 'description', 'body')
      .where('isArchived', '=', false)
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
    hostname: `${BASE_URL}/`,
    xmlns: {
      image: true,
      news: false,
      video: false,
      xhtml: true,
    },
  })

  for (const doc of docs) {
    if (!doc.path) continue

    const images: Array<{ url: string; title: string; caption: string }> = []
    const seenUrls = new Set<string>()

    const pushImage = (rawUrl: string | undefined, title: string, caption: string) => {
      if (!rawUrl) return
      const url = toAbsoluteUrl(rawUrl)
      if (!url || seenUrls.has(url)) return
      seenUrls.add(url)
      images.push({ url, title, caption })
    }

    pushImage(doc.eyecatch, doc.title || '', doc.description || '')
    pushImage(doc.chara, `${doc.title || ''} - Character`, 'Character illustration')

    for (const img of extractBodyImages(doc.body)) {
      pushImage(img.src, img.alt || doc.title || '', img.alt || '')
    }

    if (images.length > 0) {
      sitemap.write({
        url: doc.path,
        img: images,
      })
    }
  }

  sitemap.end()

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setHeader(event, 'x-content-type-options', 'nosniff')
  setHeader(event, 'x-frame-options', 'DENY')
  return streamToPromise(sitemap)
})
