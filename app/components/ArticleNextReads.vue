<!-- components/ArticleNextReads.vue -->
<!-- 記事の終わりに置く「次に読む」。同じ連載から3本すすめ、連載の一覧へ戻る道も出す -->
<template>
  <section
    ref="rootRef"
    class="next-reads"
    :style="{ '--series-color': theme.color, '--series-tint': theme.tint, '--series-pop': theme.pop }"
    aria-labelledby="next-reads-heading"
  >
    <template v-if="picks.length > 0">
      <header class="next-reads__header" data-reveal>
        <p class="next-reads__en">READ NEXT</p>
        <h2 id="next-reads-heading" class="next-reads__title">次に読む</h2>
      </header>

      <ul class="next-reads__list">
        <li
          v-for="(article, index) in picks"
          :key="article.path"
          data-reveal
          :style="{ '--reveal-delay': `${index * 0.08}s` }"
        >
          <NuxtLink :to="article.path" class="next-read">
            <span class="next-read__number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="next-read__title" data-vt-title>{{ article.title }}</span>
            <span class="next-read__go" aria-hidden="true">
              読む
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </span>
          </NuxtLink>
        </li>
      </ul>

      <NuxtLink v-if="seriesPath" :to="seriesPath" class="next-reads__more" data-reveal>
        <span class="next-reads__more-motif"><SeriesMotif :segment="segment ?? ''" /></span>
        <span class="next-reads__more-text">
          <b data-vt-title>{{ seriesTitle }}</b>をもっと読む
          <small>{{ articles.length }}{{ theme.unit }}を収録</small>
        </span>
        <svg class="next-reads__more-arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd" />
        </svg>
      </NuxtLink>
    </template>

    <!-- ほかの連載への道。同じ連載にほかの記事が無いときも、ここから先へ進める -->
    <nav class="next-reads__others" aria-label="ほかの連載" data-reveal>
      <span class="next-reads__others-label">ほかの連載</span>
      <NuxtLink
        v-for="other in others"
        :key="other.segment"
        :to="other.path"
        class="next-reads__other"
        :style="{ '--other-color': other.color, '--other-tint': other.tint }"
      >{{ other.title }}</NuxtLink>
    </nav>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import SeriesMotif from '~/components/SeriesMotif.vue'
import { useReveal } from '~/composables/useReveal'
import { pickRelatedArticles, type RelatedCandidate } from '~/utils/relatedArticles'
import { labelMap, seriesOrder, seriesPathMap, seriesThemeMap, getSeriesFromPath } from '~/utils/courseTitle'

const props = withDefaults(
  defineProps<{
    currentPath: string
    // 同じ連載の記事一覧（公開順）
    articles?: RelatedCandidate[]
    limit?: number
  }>(),
  { articles: () => [], limit: 3 }
)

const fallbackTheme = { color: '#be123c', tint: '#fff1f2', pop: '#ff6b8b', unit: '本' }

const segment = computed(() => getSeriesFromPath(props.currentPath))
const theme = computed(() => (segment.value ? seriesThemeMap[segment.value] : undefined) ?? fallbackTheme)
const seriesTitle = computed(() => (segment.value ? labelMap[segment.value] : undefined) ?? '')
const seriesPath = computed(() => (segment.value ? seriesPathMap[segment.value] : undefined) ?? '')
const picks = computed(() => pickRelatedArticles(props.currentPath, props.articles, props.limit))

const others = computed(() =>
  seriesOrder
    .filter((key) => key !== segment.value)
    .map((key) => ({
      segment: key,
      path: seriesPathMap[key],
      title: labelMap[key],
      color: seriesThemeMap[key].color,
      tint: seriesThemeMap[key].tint,
    }))
)

// 画面に入ったら順に出す
const rootRef = ref<HTMLElement | null>(null)
useReveal(rootRef)
</script>

<style scoped>
.next-reads {
  margin: 3.5rem 0 2.5rem;
}

.next-reads__header {
  margin-bottom: 1.25rem;
}

.next-reads__en {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0 0.3rem;
  color: var(--series-color);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.26em;
}

.next-reads__en::before {
  content: '';
  width: 2rem;
  height: 3px;
  border-radius: 3px;
  background: var(--series-pop);
}

/* 記事本文の h2 の装飾を引き継がない */
.next-reads__title {
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text);
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: clamp(1.5rem, 3.4vw, 2rem);
  font-weight: 800;
  line-height: 1.3;
}

.next-reads__list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.9rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 768px) {
  .next-reads__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.next-reads__list > li {
  display: flex;
}

/* 1本ぶんのカード。乗せると浮いて、番号が連載の色で塗られる */
.next-read {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
  padding: 1.25rem 1.25rem 1.1rem;
  background: var(--color-surface);
  border: 1px solid var(--tone-line);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-soft);
  color: var(--color-text);
  text-decoration: none;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease, border-color 0.25s ease;
}

.next-read:hover,
.next-read:focus-visible {
  border-color: var(--series-color);
  box-shadow: var(--shadow-lift);
  transform: translateY(-4px);
}

.next-read__number {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: var(--series-tint);
  color: var(--series-color);
  font-size: 0.95rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  transition: background-color 0.25s ease, color 0.25s ease, transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.next-read:hover .next-read__number {
  background: var(--series-color);
  color: #fff;
  transform: rotate(-10deg) scale(1.1);
}

.next-read__title {
  flex: 1;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.65;
  text-wrap: pretty;
}

.next-read__go {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--series-color);
  font-size: 0.85rem;
  font-weight: 800;
}

.next-read__go svg {
  width: 1rem;
  height: 1rem;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.next-read:hover .next-read__go svg {
  transform: translateX(5px);
}

/* 連載の一覧へ戻る大きなボタン */
.next-reads__more {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;
  padding: 1rem 1.5rem 1rem 1rem;
  background: linear-gradient(120deg, #fff 0%, var(--series-tint) 60%);
  border: 2px solid transparent;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-soft);
  color: var(--color-text);
  text-decoration: none;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease, border-color 0.25s ease;
}

.next-reads__more:hover,
.next-reads__more:focus-visible {
  border-color: var(--series-color);
  box-shadow: 0 22px 40px -18px color-mix(in srgb, var(--series-color) 55%, transparent);
  transform: translateY(-3px);
}

.next-reads__more-motif {
  flex-shrink: 0;
  width: 4rem;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.next-reads__more:hover .next-reads__more-motif {
  transform: scale(1.12) rotate(-6deg);
}

.next-reads__more-text {
  flex: 1;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.5;
}

.next-reads__more-text b {
  color: var(--series-color);
  font-weight: 800;
}

.next-reads__more-text small {
  display: block;
  color: var(--color-text-muted);
  font-size: 0.8rem;
  font-weight: 500;
}

.next-reads__more-arrow {
  flex-shrink: 0;
  width: 1.4rem;
  height: 1.4rem;
  color: var(--series-color);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.next-reads__more:hover .next-reads__more-arrow {
  transform: translateX(6px);
}

.next-reads__others {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.25rem;
}

.next-reads__others-label {
  margin-right: 0.25rem;
  color: var(--color-text-muted);
  font-size: 0.8rem;
  font-weight: 700;
}

.next-reads__other {
  padding: 0.4rem 1rem;
  border: 1.5px solid transparent;
  border-radius: var(--radius-pill);
  background: var(--other-tint);
  color: var(--other-color);
  font-size: 0.85rem;
  font-weight: 800;
  text-decoration: none;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.2s ease, background-color 0.2s ease;
}

.next-reads__other:hover,
.next-reads__other:focus-visible {
  border-color: var(--other-color);
  background: #fff;
  transform: translateY(-2px);
}

@media (prefers-reduced-motion: reduce) {
  .next-read,
  .next-reads__more {
    transform: none !important;
    transition: none !important;
  }
}
</style>
