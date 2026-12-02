<!-- components/BossCard.vue -->
<template>
  <div :class="['boss-card', { 'boss-card-final': boss.isFinal }]">
    <div class="boss-card-header">
      <span :class="['boss-floor', { 'floor-info': boss.floor === '道中', 'floor-final': boss.isFinal }]">{{ boss.floor }}</span>
      <span v-if="boss.route" :class="['boss-route', boss.route.class]">{{ boss.route.label }}</span>
      <h3 class="boss-name">{{ boss.name }}</h3>
      <span v-if="boss.attr" :class="['boss-attr', `attr-${boss.attrClass}`]">{{ boss.attr }}</span>
    </div>
    <div class="boss-card-body">
      <div v-if="boss.resistTags?.length" class="resist-tags">
        <span
          v-for="(tag, i) in boss.resistTags"
          :key="i"
          :class="['resist-tag', { 'resist-critical': tag.critical }]"
        >{{ tag.text }}</span>
      </div>

      <div v-if="boss.features?.length" class="boss-info-block">
        <h4>{{ boss.strategyTitle ? '基本仕様' : '特徴・スキル' }}</h4>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <template v-if="isListFeatures">
          <ul>
            <li v-for="(f, i) in sanitizedFeatures" :key="i" v-html="f" />
          </ul>
        </template>
        <template v-else>
          <p v-for="(f, i) in sanitizedFeatures" :key="i" v-html="f" />
        </template>
      </div>

      <div v-if="boss.strategies?.length" class="boss-info-block strategy">
        <h4>{{ boss.strategyTitle || '対策' }}</h4>
        <ul>
          <li v-for="(s, i) in sanitizedStrategies" :key="i" v-html="s" />
        </ul>
      </div>

      <div v-if="boss.gimmicks?.length" class="gimmick-section">
        <h4 class="gimmick-title">ギミック対処法</h4>
        <div v-for="(g, i) in sanitizedGimmicks" :key="i" class="gimmick-item">
          <span :class="['gimmick-label', { 'gimmick-danger': g.danger }]">{{ g.label }}</span>
          <p v-html="g.desc" />
        </div>
      </div>

      <button
        v-if="showNextButton"
        class="next-boss-btn"
        type="button"
        aria-label="次のボス情報を表示"
        @click="$emit('next')"
      >次のボスへ ↓</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BossData } from '~/data/bosses/types'
import { sanitizeHtml } from '~/utils/sanitizeHtml'

const props = defineProps<{
  boss: BossData
  showNextButton?: boolean
}>()

defineEmits<{
  next: []
}>()

const isListFeatures = computed(() => {
  return props.boss.strategyTitle === '推奨装備'
})

// v-html用にサニタイズされたデータを提供
const sanitizedFeatures = computed(() => props.boss.features?.map(sanitizeHtml) ?? [])
const sanitizedStrategies = computed(() => props.boss.strategies?.map(sanitizeHtml) ?? [])
const sanitizedGimmicks = computed(() =>
  props.boss.gimmicks?.map(g => ({ ...g, desc: sanitizeHtml(g.desc) })) ?? []
)
</script>
