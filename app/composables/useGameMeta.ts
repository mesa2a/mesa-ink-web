/**
 * ゲームページ用のmeta タグを一括生成するcomposable
 */
interface GameMetaOptions {
  title: string
  description: string
  path: string
  image?: string
  /** trueの場合、titleTemplateを無効化しtitleをそのまま使用（トップページ用） */
  isHome?: boolean
  /** trueの場合、検索エンジンにインデックスさせない（非公開ツールなど） */
  noindex?: boolean
}

const BASE_URL = 'https://mesa.ink'
const SITE_NAME = 'めされよ！ーらぐなろくー'
const OGP_IMAGE = `${BASE_URL}/ogp.webp`

export const useGameMeta = ({ title, description, path, image, isHome, noindex }: GameMetaOptions) => {
  const ogTitle = isHome ? title : `${title}｜${SITE_NAME}`
  const url = `${BASE_URL}${path}`
  const ogImage = image || OGP_IMAGE

  useHead({
    title,
    titleTemplate: isHome ? undefined : (t: string | undefined) => `${t}｜${SITE_NAME}`,
    meta: [
      { name: 'description', content: description },
      ...(noindex ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
      { property: 'og:title', content: ogTitle },
      { property: 'og:description', content: description },
      { property: 'og:image', content: ogImage },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: ogTitle },
      { property: 'og:url', content: url },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:locale', content: 'ja_JP' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:site', content: '@kado_mesa' },
      { name: 'twitter:title', content: ogTitle },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: ogImage },
      { name: 'twitter:image:alt', content: ogTitle },
    ],
    link: [
      { rel: 'canonical', href: url }
    ]
  })
}
