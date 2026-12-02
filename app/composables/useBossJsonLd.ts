import type { BossSection } from '~/data/bosses/types'
import { serializeJsonLd } from '~/utils/jsonLd'

/**
 * ボス攻略ページ用のJSON-LD構造化データを生成するcomposable
 * FAQPage schemaを使用し、各ボスの「対策は？」をQ&A形式で出力
 */
export const useBossJsonLd = (sections: BossSection[], pageName: string) => {
  const faqEntries = sections.flatMap(section =>
    section.bosses
      .filter(boss => boss.strategies?.length)
      .map(boss => {
        const answer = boss.strategies!
          .map(s => s.replace(/<[^>]*>/g, ''))
          .join('\n')

        return {
          '@type': 'Question' as const,
          name: `${pageName}の${boss.name}（${boss.floor}）の対策は？`,
          acceptedAnswer: {
            '@type': 'Answer' as const,
            text: answer,
          },
        }
      })
  )

  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: serializeJsonLd({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqEntries,
        }),
      },
    ],
  })
}
