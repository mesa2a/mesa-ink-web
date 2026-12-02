// composables/useSeriesCounts.ts
// 連載ごとの公開本数を数える。本棚（SeriesShelf）と連載の表紙（SeriesCover）が使う。
import { computed } from 'vue'
import { useAsyncData, queryCollection } from '#imports'
import motionIndex from '~/data/motion/index.json'
import { getSeriesFromPath } from '~/utils/courseTitle'

export function useSeriesCounts() {
  const { data } = useAsyncData('series-counts', async () => {
    const rows = await queryCollection('article')
      .select('path')
      .where('isArchived', '=', false)
      .all()

    const counts: Record<string, number> = {}
    for (const row of rows) {
      const series = getSeriesFromPath(row.path)
      if (series) counts[series] = (counts[series] ?? 0) + 1
    }
    return counts
  })

  // CSSアニメ図鑑は記事ではなく data/motion の索引から数える
  return computed<Record<string, number>>(() => ({
    ...(data.value ?? {}),
    motion: (motionIndex as { total: number }).total,
  }))
}
