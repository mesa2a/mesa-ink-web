<!-- components/SeriesMotif.vue -->
<!-- 連載ごとの動くイラスト。色は親の --series-color / --series-pop を使う。飾りなので読み上げない -->
<template>
  <span class="series-motif" :class="`series-motif--${motif}`">
    <!-- ITことば帖: 会話の吹き出し -->
    <svg v-if="motif === 'bubbles'" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g class="m-float-a">
        <path class="fill-pop" d="M30 18h44a18 18 0 0 1 18 18v16a18 18 0 0 1-18 18H50L34 84V70h-4a18 18 0 0 1-18-18V36a18 18 0 0 1 18-18z" />
        <circle class="fill-white m-dot m-dot--1" cx="36" cy="44" r="5" />
        <circle class="fill-white m-dot m-dot--2" cx="52" cy="44" r="5" />
        <circle class="fill-white m-dot m-dot--3" cx="68" cy="44" r="5" />
      </g>
      <g class="m-float-b">
        <path class="fill-white stroke-color" stroke-width="4" stroke-linejoin="round" d="M70 62h26a12 12 0 0 1 12 12v10a12 12 0 0 1-12 12h-2v12L82 96H70a12 12 0 0 1-12-12V74a12 12 0 0 1 12-12z" />
        <path class="stroke-color m-line" stroke-width="4" stroke-linecap="round" fill="none" d="M70 75h26M70 85h16" />
      </g>
    </svg>

    <!-- IT語源ものがたり: 開いた本と、ひらめきの星 -->
    <svg v-else-if="motif === 'spark'" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g class="m-bob">
        <path class="fill-white stroke-color" stroke-width="4" stroke-linejoin="round" d="M16 72q22-10 44 2v32q-22-12-44-2z" />
        <path class="fill-white stroke-color" stroke-width="4" stroke-linejoin="round" d="M104 72q-22-10-44 2v32q22-12 44-2z" />
        <path class="stroke-color" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.45" d="M26 82q12-4 24 1M26 92q12-4 24 1M94 82q-12-4-24 1M94 92q-12-4-24 1" />
      </g>
      <path class="fill-pop m-star" d="M60 10q3 22 24 25-21 3-24 25-3-22-24-25 21-3 24-25z" />
      <path class="fill-color m-twinkle m-twinkle--1" d="M96 22q1.500 9 10 10-8.500 1-10 10-1.500-9-10-10 8.500-1 10-10z" />
      <path class="fill-color m-twinkle m-twinkle--2" d="M24 30q1.200 7 8 8-6.800 1-8 8-1.200-7-8-8 6.800-1 8-8z" />
    </svg>

    <!-- セキュリティ事件簿: 盾とチェック -->
    <svg v-else-if="motif === 'shield'" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle class="stroke-color m-ring m-ring--1" cx="60" cy="60" r="40" fill="none" stroke-width="3" />
      <circle class="stroke-color m-ring m-ring--2" cx="60" cy="60" r="40" fill="none" stroke-width="3" />
      <g class="m-guard">
        <path class="fill-pop" d="M60 14l34 13v30c0 24-15 40-34 49-19-9-34-25-34-49V27z" />
        <path class="fill-color" opacity="0.28" d="M60 14l34 13v30c0 24-15 40-34 49z" />
        <path class="stroke-white m-check" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none" pathLength="100" d="M43 60l12 12 23-25" />
      </g>
    </svg>

    <!-- CSSアニメ図鑑: 動く図形 -->
    <svg v-else viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <path class="stroke-color" stroke-width="4" stroke-linecap="round" opacity="0.3" fill="none" d="M12 104h96" />
      <rect class="fill-color m-spin" x="18" y="60" width="34" height="34" rx="8" />
      <circle class="fill-pop m-bounce" cx="76" cy="78" r="20" />
      <path class="fill-white stroke-color m-slide" stroke-width="4" stroke-linejoin="round" d="M40 16l18 30H22z" />
      <circle class="fill-pop m-blink" cx="100" cy="26" r="6" />
    </svg>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { seriesThemeMap, type SeriesKey } from '~/utils/courseTitle'

const props = defineProps<{ segment: string }>()

const motif = computed(() => seriesThemeMap[props.segment as SeriesKey]?.motif ?? 'shapes')
</script>

<style scoped>
.series-motif {
  display: block;
  width: 100%;
  aspect-ratio: 1;
}

.series-motif svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.fill-pop { fill: var(--series-pop); }
.fill-color { fill: var(--series-color); }
.fill-white { fill: #fff; }
.stroke-color { stroke: var(--series-color); }
.stroke-white { stroke: #fff; }

/* SVG の中の部品を、それぞれの中心を軸に動かす */
.series-motif svg * {
  transform-box: fill-box;
  transform-origin: center;
}

/* ---- 吹き出し ---- */
.m-float-a { animation: motif-float 4.2s ease-in-out infinite; }
.m-float-b { animation: motif-float 4.2s ease-in-out -2.1s infinite; }
.m-dot { animation: motif-dot 1.4s ease-in-out infinite; }
.m-dot--2 { animation-delay: 0.16s; }
.m-dot--3 { animation-delay: 0.32s; }
.m-line { stroke-dasharray: 44; animation: motif-write 4.2s ease-in-out infinite; }

/* ---- 本と星 ---- */
.m-bob { animation: motif-float 5s ease-in-out infinite; }
.m-star { animation: motif-star 3.6s ease-in-out infinite; }
.m-twinkle { animation: motif-twinkle 2.4s ease-in-out infinite; }
.m-twinkle--2 { animation-delay: -1.2s; }

/* ---- 盾 ---- */
.m-guard { animation: motif-float 4.6s ease-in-out infinite; }
.m-check { stroke-dasharray: 100; animation: motif-check 3.2s ease-in-out infinite; }
.m-ring { opacity: 0; animation: motif-ring 3.2s ease-out infinite; }
.m-ring--2 { animation-delay: -1.6s; }

/* ---- 図形 ---- */
.m-spin { animation: motif-spin 3.6s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
.m-bounce { transform-origin: center bottom; animation: motif-bounce 1.3s cubic-bezier(0.3, 0, 0.7, 1) infinite alternate; }
.m-slide { animation: motif-slide 3.2s ease-in-out infinite alternate; }
.m-blink { animation: motif-twinkle 1.8s ease-in-out infinite; }

@keyframes motif-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

@keyframes motif-dot {
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-7px); }
}

@keyframes motif-write {
  0%, 15% { stroke-dashoffset: 44; }
  55%, 100% { stroke-dashoffset: 0; }
}

@keyframes motif-star {
  0%, 100% { transform: rotate(0deg) scale(1); }
  50% { transform: rotate(45deg) scale(1.14); }
}

@keyframes motif-twinkle {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(0.35); opacity: 0.35; }
}

@keyframes motif-check {
  0%, 12% { stroke-dashoffset: 100; }
  45%, 100% { stroke-dashoffset: 0; }
}

@keyframes motif-ring {
  0% { transform: scale(0.55); opacity: 0.55; }
  100% { transform: scale(1.3); opacity: 0; }
}

@keyframes motif-spin {
  0%, 12% { transform: rotate(0deg); }
  50%, 62% { transform: rotate(90deg); }
  100% { transform: rotate(180deg); }
}

@keyframes motif-bounce {
  0% { transform: translateY(6px) scale(1.12, 0.86); }
  25% { transform: translateY(0) scale(1, 1); }
  100% { transform: translateY(-34px) scale(0.96, 1.04); }
}

@keyframes motif-slide {
  0% { transform: translateX(0) rotate(-8deg); }
  100% { transform: translateX(34px) rotate(10deg); }
}
</style>
