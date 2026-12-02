<!-- components/SeriesShelf.vue -->
<!-- 4つの連載のタイル。連載の色で塗りつぶし、大小をつけて並べる（ベント）。
     ポインターに合わせて傾き、光が追いかけ、イラストが動く。トップと連載一覧（/article）で使う -->
<template>
  <ul ref="shelfRef" class="series-shelf">
    <li
      v-for="(book, index) in books"
      :key="book.segment"
      :class="{
        'series-shelf__item--feature': index === 0,
        'series-shelf__item--wide': index === books.length - 1,
      }"
      data-reveal
      :style="{ '--reveal-delay': `${index * 0.09}s` }"
    >
      <NuxtLink
        :to="book.path"
        class="series-book"
        :style="[
          {
            '--series-color': book.color,
            '--series-tint': book.tint,
            '--series-pop': book.pop,
            '--series-deep': book.deep,
            '--series-bright': book.bright,
            '--series-ink': book.ink,
          },
          getSeriesTransitionStyle(book.segment, 'surface'),
        ]"
        @pointermove="tilt.move"
        @pointerleave="tilt.leave"
        @pointerdown="markSeriesTransition(book.segment)"
        @click="markSeriesTransition(book.segment)"
      >
        <span class="series-book__spot" aria-hidden="true"></span>
        <span class="series-book__ring" aria-hidden="true"></span>
        <span class="series-book__motif" :style="getSeriesTransitionStyle(book.segment, 'motif')"><SeriesMotif :segment="book.segment" /></span>

        <span class="series-book__meta">
          <span class="series-book__verb">{{ book.verb }}</span>
          <span v-if="book.count" class="series-book__count"><b>{{ countUpValue(book.count, progress) }}</b>{{ book.unit }}</span>
        </span>

        <span class="series-book__body">
          <component :is="`h${headingLevel}`" class="series-book__title" :style="getSeriesTransitionStyle(book.segment, 'title')">{{ book.title }}</component>
          <span class="series-book__description">{{ book.description }}</span>
        </span>

        <span class="series-book__go" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </span>
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import SeriesMotif from '~/components/SeriesMotif.vue'
import { usePointerTilt } from '~/composables/usePointerTilt'
import { countUpValue, useCountUpProgress } from '~/composables/useCountUp'
import { useSeriesTransition } from '~/composables/useSeriesTransition'
import {
  labelMap,
  descriptionMap,
  seriesOrder,
  seriesPathMap,
  seriesThemeMap,
} from '~/utils/courseTitle'

const props = withDefaults(
  defineProps<{
    // 連載ごとの本数。わからない連載は本数を出さない
    counts?: Record<string, number>
    headingLevel?: 2 | 3
  }>(),
  { counts: () => ({}), headingLevel: 3 }
)

// 押したタイルは、連載ページの表紙へそのまま広がってつながる
const { markSeriesTransition, getSeriesTransitionStyle } = useSeriesTransition()

const shelfRef = ref<HTMLElement | null>(null)
const tilt = usePointerTilt({ max: 4 })
// 本数は、棚が画面に入ったときに 0 から数え上げる
const progress = useCountUpProgress(shelfRef)

const books = computed(() =>
  seriesOrder.map((segment) => ({
    segment,
    path: seriesPathMap[segment],
    title: labelMap[segment],
    description: descriptionMap[segment],
    count: props.counts?.[segment] ?? 0,
    ...seriesThemeMap[segment],
  }))
)
</script>

<style scoped>
.series-shelf {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.series-shelf > li {
  display: flex;
  perspective: 1100px;
}

/* 広い画面: 左に大きな1枚、右に2枚、下に横長の1枚 */
@media (min-width: 900px) {
  .series-shelf {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 1.25rem;
  }

  .series-shelf__item--feature {
    grid-row: span 2;
  }

  .series-shelf__item--wide {
    grid-column: 1 / -1;
  }
}

/* タイル1枚。連載の色で塗る。ポインターの位置で傾く（--tilt-*）、光が追いかける（--spot-*） */
.series-book {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.5rem;
  width: 100%;
  min-height: 15.5rem;
  padding: 1.75rem 1.75rem 1.6rem;
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(145deg, var(--series-deep) 8%, color-mix(in srgb, var(--series-deep) 62%, var(--series-bright)) 52%, var(--series-bright) 100%);
  border-radius: 1.75rem;
  box-shadow: 0 18px 36px -22px var(--series-deep);
  color: var(--series-ink);
  text-decoration: none;
  transform: translateY(var(--lift, 0)) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg));
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
  will-change: transform;
}

/* 乗せると、連載の色の影を落として浮き上がる */
.series-book:hover,
.series-book:focus-visible {
  --lift: -6px;
  box-shadow: 0 34px 54px -24px var(--series-deep);
  transition-duration: 0.14s, 0.35s;
}

.series-book:focus-visible {
  outline: 3px solid var(--series-color);
  outline-offset: 3px;
}

/* ポインターを追いかける光 */
.series-book__spot {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(
    22rem circle at var(--spot-x, 50%) var(--spot-y, 50%),
    rgba(255, 255, 255, 0.3) 0%,
    transparent 70%
  );
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
}

.series-book:hover .series-book__spot {
  opacity: 1;
}

/* 右下の大きな輪。面に奥行きを足す飾り */
.series-book__ring {
  position: absolute;
  right: -5rem;
  bottom: -7rem;
  z-index: -1;
  width: 19rem;
  height: 19rem;
  border: 2.6rem solid color-mix(in srgb, var(--series-ink) 9%, transparent);
  border-radius: 50%;
  transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}

.series-book:hover .series-book__ring {
  transform: scale(1.12);
}

/* 動くイラストは白い丸いシールの上に置く。乗せると少し大きくなって傾く */
.series-book__motif {
  position: absolute;
  right: 1.5rem;
  top: 1.5rem;
  display: grid;
  place-items: center;
  width: 7.25rem;
  height: 7.25rem;
  padding: 1.1rem;
  background: #fff;
  border: 0.3rem solid var(--series-tint);
  border-radius: 50%;
  box-shadow: 0 16px 26px -14px rgba(0, 0, 0, 0.45);
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.series-book:hover .series-book__motif {
  transform: scale(1.1) rotate(-6deg);
}

.series-book__meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.9rem;
}

.series-book__verb {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.25rem 0.85rem 0.25rem 0.65rem;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--series-ink) 14%, transparent);
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.series-book__verb::before {
  content: '';
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: currentColor;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.series-book:hover .series-book__verb::before {
  transform: scale(1.6);
}

.series-book__count {
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 0.9;
}

.series-book__count b {
  margin-right: 0.08em;
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: 3.6rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
}

.series-book__body {
  display: flex;
  flex-direction: column;
  padding-right: 3.75rem;
}

.series-book__title {
  /* 表紙の連載名へつながるとき、文字の幅だけを運ぶ */
  width: fit-content;
  margin: 0 0 0.45rem;
  color: inherit;
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: clamp(1.4rem, 2.2vw, 1.75rem);
  font-weight: 800;
  line-height: 1.3;
}

.series-book__description {
  max-width: 30rem;
  font-size: 0.92rem;
  font-weight: 500;
  line-height: 1.75;
  opacity: 0.92;
}

/* 右下の丸い矢印。乗せると、矢印が右へ抜けて左から入り直す */
.series-book__go {
  position: absolute;
  right: 1.5rem;
  bottom: 1.5rem;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  overflow: hidden;
  border-radius: 50%;
  background: var(--series-ink);
  color: var(--series-deep);
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.series-book__go svg {
  width: 1.15rem;
  height: 1.15rem;
}

.series-book:hover .series-book__go {
  transform: scale(1.12);
}

.series-book:hover .series-book__go svg {
  animation: series-book-arrow 0.5s cubic-bezier(0.65, 0, 0.35, 1);
}

@keyframes series-book-arrow {
  0% { transform: translateX(0); }
  49% { transform: translateX(160%); }
  50% { transform: translateX(-160%); }
  100% { transform: translateX(0); }
}

.series-book:active {
  --lift: -2px;
}

/* 大きな1枚: 数字とシールを思い切り大きく */
@media (min-width: 900px) {
  .series-shelf__item--feature .series-book {
    padding: 2.25rem 2.25rem 2rem;
  }

  .series-shelf__item--feature .series-book__motif {
    right: 2rem;
    top: 2rem;
    width: 11.5rem;
    height: 11.5rem;
    padding: 1.9rem;
  }

  .series-shelf__item--feature .series-book__count b {
    font-size: 6.5rem;
  }

  .series-shelf__item--feature .series-book__count {
    font-size: 1.5rem;
  }

  .series-shelf__item--feature .series-book__title {
    font-size: clamp(1.9rem, 3vw, 2.5rem);
  }

  .series-shelf__item--feature .series-book__description {
    font-size: 1rem;
  }

  .series-shelf__item--feature .series-book__ring {
    width: 28rem;
    height: 28rem;
    border-width: 3.6rem;
  }

  /* 横長の1枚: 数字を左、言葉を右に並べる */
  .series-shelf__item--wide .series-book {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 3rem;
    min-height: 11.5rem;
    padding-right: 15rem;
  }

  .series-shelf__item--wide .series-book__body {
    padding-right: 0;
  }

  .series-shelf__item--wide .series-book__motif {
    right: 6.25rem;
    top: 50%;
    margin-top: -3.625rem;
  }

  .series-shelf__item--wide .series-book__go {
    bottom: 50%;
    margin-bottom: -1.5rem;
  }
}

@media (max-width: 480px) {
  .series-book {
    min-height: 14rem;
    padding: 1.4rem 1.4rem 1.3rem;
    border-radius: 1.4rem;
  }

  .series-book__motif {
    right: 1.1rem;
    top: 1.1rem;
    width: 5.75rem;
    height: 5.75rem;
    padding: 0.85rem;
  }

  .series-book__count b {
    font-size: 3rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .series-book,
  .series-book__motif,
  .series-book__ring,
  .series-book__go {
    transform: none !important;
    transition: none !important;
  }
}
</style>
