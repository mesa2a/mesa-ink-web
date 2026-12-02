<!-- components/SeriesCover.vue -->
<!-- 連載ページの表紙。連載の色の面に、動くイラスト・名前・説明・本数・キャラクターのひとことを載せる -->
<template>
  <header
    class="series-cover"
    :class="{ 'series-cover--morphed': arrivedByMorph }"
    :style="{
      '--series-color': theme.color,
      '--series-tint': theme.tint,
      '--series-pop': theme.pop,
      '--series-deep': theme.deep,
      '--series-bright': theme.bright,
      '--series-ink': theme.ink,
    }"
  >
    <!-- 背景をゆっくり漂う図形 -->
    <div class="series-cover__shapes" aria-hidden="true">
      <span class="series-cover__shape series-cover__shape--circle"></span>
      <span class="series-cover__shape series-cover__shape--ring"></span>
      <span class="series-cover__shape series-cover__shape--square"></span>
      <span class="series-cover__shape series-cover__shape--dot"></span>
    </div>

    <div class="series-cover__inner">
      <!-- パンくずなど、表紙の上に置くもの -->
      <div class="series-cover__crumbs"><slot /></div>

      <div class="series-cover__main">
        <div class="series-cover__text">
          <p class="series-cover__en">{{ theme.en }}</p>
          <h1 class="series-cover__title">{{ title }}</h1>
          <p class="series-cover__description">{{ description }}</p>
          <p v-if="count" class="series-cover__count">
            <b>{{ count }}</b>{{ theme.unit }}を収録
          </p>

          <div class="series-cover__voice">
            <img
              class="series-cover__speaker"
              :src="speaker.icon"
              :alt="speaker.name"
              width="56"
              height="56"
              loading="eager"
            />
            <p class="series-cover__balloon">
              <span class="series-cover__greeting">{{ shown }}<span v-if="typing" class="series-cover__caret" aria-hidden="true"></span><span class="series-cover__rest">{{ rest }}</span></span>
            </p>
          </div>
        </div>

        <div class="series-cover__motif"><SeriesMotif :segment="segment" /></div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SeriesMotif from '~/components/SeriesMotif.vue'
import { useSeriesTransition } from '~/composables/useSeriesTransition'
import { labelMap, descriptionMap, seriesThemeMap, speakerMap, type SeriesKey } from '~/utils/courseTitle'

const props = withDefaults(
  defineProps<{
    segment: string
    count?: number
  }>(),
  { count: 0 }
)

// タイルから広がって来たときは、表紙の登場アニメーションを重ねない。
// 開いたら「いまつなぐ連載」をこの連載にして、戻るときにタイルへ縮んで戻れるようにする
const { activeSeries, markSeriesTransition } = useSeriesTransition()
const arrivedByMorph = activeSeries.value === props.segment

const theme = computed(() => seriesThemeMap[props.segment as SeriesKey] ?? seriesThemeMap['it-term'])
const title = computed(() => labelMap[props.segment] ?? '')
const description = computed(() => descriptionMap[props.segment] ?? '')
const speaker = computed(() => speakerMap[theme.value.speaker])

// ひとことを1文字ずつ打つ。サーバー描画と、動きを減らす設定では最初から全文を出す。
// まだ打っていない部分も透明なまま置いておくので、吹き出しの大きさは変わらない
const typed = ref(Number.POSITIVE_INFINITY)
const typing = ref(false)
const shown = computed(() => theme.value.greeting.slice(0, typed.value))
const rest = computed(() => theme.value.greeting.slice(typed.value))
let startTimer: ReturnType<typeof setTimeout> | null = null
let typeTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  markSeriesTransition(props.segment)
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  typed.value = 0
  startTimer = setTimeout(() => {
    typing.value = true
    typeTimer = setInterval(() => {
      typed.value += 1
      if (typed.value >= theme.value.greeting.length) {
        if (typeTimer) clearInterval(typeTimer)
        typing.value = false
      }
    }, 55)
  }, 900)
})

onBeforeUnmount(() => {
  if (startTimer) clearTimeout(startTimer)
  if (typeTimer) clearInterval(typeTimer)
})
</script>

<style scoped>
.series-cover {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  /* 連載の色で塗りつぶす（トップのタイルと同じ塗り）。右上に光を足す */
  background:
    radial-gradient(48rem 26rem at 92% -10%, rgba(255, 255, 255, 0.22), transparent 62%),
    linear-gradient(145deg, var(--series-deep) 8%, color-mix(in srgb, var(--series-deep) 62%, var(--series-bright)) 52%, var(--series-bright) 100%);
  border-radius: 0 0 2.5rem 2.5rem;
  color: var(--series-ink);
  /* トップや連載一覧のタイルと同じ名前。タイルの面がここまで広がる（app.vue） */
  view-transition-name: series-surface;
}

/* タイルから広がって来たときは、連載名とイラストの登場を重ねない */
.series-cover--morphed .series-cover__title,
.series-cover--morphed .series-cover__motif {
  animation: none;
}

/* パンくずは塗りの上でも読める色にする */
.series-cover__crumbs :deep(a),
.series-cover__crumbs :deep(span),
.series-cover__crumbs :deep(svg) {
  color: var(--series-ink) !important;
}

.series-cover__crumbs :deep(a) {
  opacity: 0.82;
}

.series-cover__crumbs :deep(a:hover) {
  background-color: color-mix(in srgb, var(--series-ink) 14%, transparent) !important;
  opacity: 1;
}

/* ---- 背景の図形 ---- */
.series-cover__shapes {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.series-cover__shape {
  position: absolute;
  animation: series-cover-drift 14s ease-in-out infinite alternate;
}

.series-cover__shape--circle {
  right: -9rem;
  bottom: -14rem;
  width: 34rem;
  height: 34rem;
  border: 4.5rem solid var(--series-ink);
  border-radius: 50%;
  opacity: 0.09;
}

.series-cover__shape--ring {
  left: 40%;
  bottom: -4.5rem;
  width: 9rem;
  height: 9rem;
  border: 1.25rem solid var(--series-ink);
  border-radius: 50%;
  opacity: 0.12;
  animation-duration: 18s;
  animation-delay: -6s;
}

.series-cover__shape--square {
  left: -1.5rem;
  top: 38%;
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 1rem;
  background: var(--series-ink);
  opacity: 0.1;
  animation-duration: 20s;
  animation-delay: -3s;
}

.series-cover__shape--dot {
  right: 36%;
  top: 16%;
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 50%;
  background: var(--series-ink);
  opacity: 0.4;
  animation-duration: 9s;
}

@keyframes series-cover-drift {
  0% { transform: translate(0, 0) rotate(0deg); }
  100% { transform: translate(1.5rem, -1.25rem) rotate(24deg); }
}

/* 幅は下に続く一覧に合わせる（図鑑は --series-cover-width で上書き） */
.series-cover__inner {
  max-width: var(--series-cover-width, 80rem);
  margin: 0 auto;
  padding: 1.25rem 1.5rem clamp(3rem, 6vw, 4.5rem);
}

.series-cover__main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  margin-top: clamp(2rem, 4vw, 3.25rem);
}

.series-cover__text {
  min-width: 0;
}

/* 文字は下から順に立ち上がる */
.series-cover__en,
.series-cover__title,
.series-cover__description,
.series-cover__count,
.series-cover__voice {
  animation: series-cover-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.series-cover__title { animation-delay: 0.08s; }
.series-cover__description { animation-delay: 0.16s; }
.series-cover__count { animation-delay: 0.24s; }
.series-cover__voice { animation-delay: 0.36s; }

@keyframes series-cover-rise {
  from { opacity: 0; transform: translateY(1.25rem); }
  to { opacity: 1; transform: none; }
}

.series-cover__en {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0 0 0.9rem;
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.28em;
  opacity: 0.9;
}

.series-cover__en::before {
  content: '';
  width: 2.25rem;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
}

.series-cover__title {
  width: fit-content;
  margin: 0;
  color: inherit;
  view-transition-name: series-title;
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: clamp(2.6rem, 7vw, 5.5rem);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.01em;
}

.series-cover__description {
  max-width: 36rem;
  margin: 1.25rem 0 0;
  font-size: 1.05rem;
  font-weight: 500;
  line-height: 1.9;
  opacity: 0.94;
}

.series-cover__count {
  margin: 1.25rem 0 0;
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 1;
}

.series-cover__count b {
  margin-right: 0.08em;
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: clamp(2.8rem, 5vw, 4.5rem);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
  line-height: 1;
}

/* キャラクターのひとこと。左から1文字ずつ打たれるように現れる */
.series-cover__voice {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.75rem;
}

.series-cover__speaker {
  flex-shrink: 0;
  width: 3.5rem;
  height: 3.5rem;
  border: 3px solid #fff;
  border-radius: 50%;
  background: var(--series-tint);
  box-shadow: 0 10px 20px -10px rgba(0, 0, 0, 0.5);
  object-fit: cover;
  animation: series-cover-nod 3.2s ease-in-out 1.6s infinite;
}

@keyframes series-cover-nod {
  0%, 100% { transform: rotate(0deg); }
  8% { transform: rotate(-7deg); }
  16% { transform: rotate(5deg); }
  24% { transform: rotate(0deg); }
}

.series-cover__balloon {
  margin: 0;
  padding: 0.65rem 1.1rem;
  border-radius: var(--radius-xl);
  border-bottom-left-radius: var(--radius-sm);
  background: #fff;
  box-shadow: 0 14px 28px -16px rgba(0, 0, 0, 0.5);
  /* ひとことは連載の色で書く */
  color: var(--series-color);
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.7;
}

.series-cover__rest {
  opacity: 0;
}

/* 打っている間だけ出るカーソル */
.series-cover__caret {
  display: inline-block;
  width: 2px;
  height: 1.1em;
  margin: 0 1px;
  vertical-align: text-bottom;
  background: var(--series-pop);
  animation: series-cover-type 0.5s steps(2) infinite;
}

@keyframes series-cover-type {
  from { opacity: 1; }
  to { opacity: 0; }
}

/* イラストはタイルと同じ、白い丸の上に置く */
.series-cover__motif {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: clamp(10rem, 22vw, 17rem);
  aspect-ratio: 1;
  margin-right: clamp(0rem, 4vw, 4rem);
  padding: clamp(1.5rem, 3.6vw, 2.9rem);
  background: #fff;
  border: 0.4rem solid var(--series-tint);
  border-radius: 50%;
  box-shadow: 0 30px 50px -24px rgba(0, 0, 0, 0.55);
  view-transition-name: series-motif;
  animation: series-cover-pop 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s both;
}

@keyframes series-cover-pop {
  from { opacity: 0; transform: scale(0.6) rotate(-12deg); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 640px) {
  .series-cover {
    border-radius: 0 0 1.75rem 1.75rem;
  }

  .series-cover__inner {
    padding: 1rem 1rem 2.5rem;
  }

  .series-cover__main {
    position: relative;
    display: block;
    margin-top: 1.25rem;
  }

  /* スマホではイラストを右上に小さく置く */
  .series-cover__motif {
    position: absolute;
    right: 0;
    top: -0.5rem;
    width: 5.75rem;
    margin: 0;
    padding: 0.9rem;
    border-width: 0.25rem;
  }

  .series-cover__en,
  .series-cover__title {
    max-width: calc(100% - 6.75rem);
  }

  .series-cover__title {
    font-size: clamp(2.1rem, 8.4vw, 2.6rem);
  }

  .series-cover__balloon {
    font-size: 0.88rem;
  }
}
</style>
