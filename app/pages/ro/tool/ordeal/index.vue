<!-- pages/tool/ordeal/index.vue -->
<template>
  <div class="boss-guide-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'ツール一覧', to: '/ro/tool' }, { text: '試練の迷宮' }]" />
    </div>
    <div class="boss-guide-header">
      <h1 class="boss-guide-title">試練の迷宮 ボス攻略</h1>
      <p class="boss-guide-desc">階層別ボスの要注意スキルと詳細対策まとめ</p>
    </div>

    <BossSearchBar v-model="searchQuery" />

    <div class="boss-list">
      <template v-for="(section, si) in filteredSections" :key="si">
        <template v-for="(boss, bi) in section.bosses" :key="`${si}-${bi}`">
          <section class="boss-section" :data-boss-index="getBossIndex(si, bi)">
            <h2 v-if="bi === 0 && section.heading" class="section-heading">{{ section.heading }}</h2>
            <BossCard
              :boss="boss"
              :show-next-button="!isLastBoss(si, bi)"
              @next="scrollToNext(getBossIndex(si, bi))"
            />
          </section>
        </template>
      </template>

      <p v-if="isSearching && !hasResults" class="boss-search-empty">
        該当するボスが見つかりませんでした
      </p>
    </div>
  </div>
</template>

<script setup>
import { ordealSections } from '~/data/bosses'

definePageMeta({
  layout: 'game',
  viewTransition: 'always'
})

useGameMeta({
  title: '試練の迷宮 ボス攻略',
  description: '試練の迷宮の階層別ボス攻略。要注意スキルと詳細対策まとめ。',
  path: '/ro/tool/ordeal',
  image: 'https://image.mesa.ink/ro/eyecatch/labyrinth_of_ordeal.png',
  noindex: true,
})

const { searchQuery, filteredSections, hasResults, isSearching } = useBossSearch(ordealSections)
useBossJsonLd(ordealSections, '試練の迷宮')

const { scrollToNext, collectSections } = useBossScroll()

function getBossIndex(sectionIndex, bossIndex) {
  let idx = 0
  for (let s = 0; s < sectionIndex; s++) {
    idx += filteredSections.value[s]?.bosses?.length ?? 0
  }
  return idx + bossIndex
}

function isLastBoss(sectionIndex, bossIndex) {
  const section = filteredSections.value[sectionIndex]
  if (!section) return true
  const isLastSection = sectionIndex === filteredSections.value.length - 1
  const isLastInSection = bossIndex === section.bosses.length - 1
  return isLastSection && isLastInSection
}

onMounted(() => {
  collectSections()
})

watch(filteredSections, () => {
  nextTick(() => collectSections())
})
</script>

<style lang="scss">
@use '~/assets/css/boss-guide.scss';
</style>

<style lang="scss" scoped>
.boss-guide-header {
  padding: 1rem 1rem 2rem;

  @media (max-width: 768px) {
    padding: 0.75rem 1rem 1.5rem;
  }
}
</style>
