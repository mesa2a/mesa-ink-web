<!-- components/HomeLatestList.vue -->
<!-- トップの新着。番号つきの目次のように、細い線で区切って並べる。
     画面に入ると順に出て、乗せると連載の色がにじみ、矢印が出る -->
<template>
  <ul class="latest-list">
    <li
      v-for="(row, index) in rows"
      :key="row.path"
      data-reveal
      :style="{ '--reveal-delay': `${index * 0.05}s` }"
    >
      <NuxtLink
        :to="row.path"
        class="latest-row"
        :style="{ '--series-color': row.color, '--series-tint': row.tint, '--series-pop': row.pop }"
        @pointerdown="markArticleTransitionFromClick(row.path, $event)"
        @click="markArticleTransitionFromClick(row.path, $event)"
      >
        <span class="latest-row__no" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
        <span class="latest-row__body">
          <span class="latest-row__meta">
            <span class="latest-row__tag">
              <span class="latest-row__icon" aria-hidden="true"><component :is="row.icon" /></span>
              <span class="latest-row__series">{{ row.series }}</span>
            </span>
            <time :datetime="row.created_at">{{ formatToJapaneseDate(row.created_at) }}</time>
          </span>
          <span class="latest-row__title" :style="getArticleTransitionStyle(row.path, 'title')">{{ row.title }}</span>
        </span>
        <svg class="latest-row__arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd" />
        </svg>
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { FileTextIcon } from 'lucide-vue-next'
import { useFormatDate } from '~/composables/useFormatDate'
import { useArticleViewTransition } from '~/composables/useArticleViewTransition'
import { labelMap, iconMap, seriesThemeMap, getSeriesFromPath } from '~/utils/courseTitle'

type LatestArticle = { path: string; title: string; created_at?: string }

const props = defineProps<{ articles: LatestArticle[] }>()

const { formatToJapaneseDate } = useFormatDate()
// 押した行のタイトルは、記事のタイトルへそのままつながる
const { markArticleTransitionFromClick, getArticleTransitionStyle } = useArticleViewTransition()

const fallbackTheme = { color: '#be123c', tint: '#fff1f2', pop: '#ff6b8b' }

const rows = computed(() =>
  (props.articles ?? []).map((article) => {
    const segment = getSeriesFromPath(article.path)
    const theme = segment ? seriesThemeMap[segment] : fallbackTheme
    return {
      ...article,
      series: segment ? labelMap[segment] : '',
      icon: (segment && (iconMap as Record<string, unknown>)[segment]) || FileTextIcon,
      color: theme.color,
      tint: theme.tint,
      pop: theme.pop,
    }
  })
)
</script>

<style scoped>
.latest-list {
  display: grid;
  grid-template-columns: 1fr;
  margin: 0;
  padding: 0;
  border-top: 2px solid var(--color-text);
  list-style: none;
}

@media (min-width: 900px) {
  .latest-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 3rem;
  }
}

.latest-list > li {
  display: flex;
}

.latest-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  width: 100%;
  padding: 1.35rem 3rem 1.35rem 0.75rem;
  border-bottom: 1px solid var(--tone-line);
  color: var(--color-text);
  text-decoration: none;
  transition: padding 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

/* 乗せると、連載の色の面が左から伸びる */
.latest-row::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(90deg, var(--series-tint), transparent);
  opacity: 0;
  transform: scaleX(0.4);
  transform-origin: left;
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
}

.latest-row:hover,
.latest-row:focus-visible {
  padding-left: 1.25rem;
}

.latest-row:hover::before,
.latest-row:focus-visible::before {
  opacity: 1;
  transform: scaleX(1);
}

.latest-row > * {
  position: relative;
  z-index: 1;
}

/* 線だけで描いた大きな番号。乗せると連載の色で塗られる */
.latest-row__no {
  flex-shrink: 0;
  width: 3.4rem;
  color: transparent;
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: 2.4rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  letter-spacing: -0.02em;
  -webkit-text-stroke: 1.5px color-mix(in srgb, var(--color-text) 30%, transparent);
  transition: color 0.3s ease, -webkit-text-stroke-color 0.3s ease;
}

.latest-row:hover .latest-row__no,
.latest-row:focus-visible .latest-row__no {
  color: var(--series-pop);
  -webkit-text-stroke-color: var(--series-pop);
}

.latest-row__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.latest-row__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.85rem;
  color: var(--color-text-muted);
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
}

.latest-row__tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--series-color);
  font-weight: 800;
}

.latest-row__icon {
  display: inline-grid;
  place-items: center;
}

.latest-row__icon :deep(svg) {
  width: 0.95rem;
  height: 0.95rem;
  stroke-width: 2.4;
}

.latest-row__title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-size: 1.08rem;
  font-weight: 700;
  line-height: 1.6;
  text-wrap: pretty;
}

.latest-row__arrow {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  width: 1.25rem;
  height: 1.25rem;
  color: var(--series-color);
  opacity: 0;
  transform: translate(-0.75rem, -50%);
  transition: opacity 0.25s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.latest-row:hover .latest-row__arrow,
.latest-row:focus-visible .latest-row__arrow {
  opacity: 1;
  transform: translate(0, -50%);
}

@media (max-width: 480px) {
  .latest-row {
    gap: 0.85rem;
    padding: 1.1rem 0.5rem;
  }

  .latest-row__no {
    width: 2.6rem;
    font-size: 1.8rem;
  }

  .latest-row__title {
    font-size: 1rem;
  }

  .latest-row__arrow {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .latest-row,
  .latest-row::before,
  .latest-row__arrow {
    transition: none !important;
  }
}
</style>
