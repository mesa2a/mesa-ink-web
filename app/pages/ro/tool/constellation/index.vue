<!-- pages/tool/constellation/index.vue -->
<template>
  <div class="boss-guide-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'ツール一覧', to: '/ro/tool' }, { text: '星座の塔' }]" />
    </div>
    <div class="boss-guide-header">
      <h1 class="boss-guide-title">星座の塔 ボス攻略</h1>
      <p class="boss-guide-desc">魔法陣ギミックとボス対策一覧</p>
      <div class="guide-notices">
        <div class="guide-notice">
          <strong>基本仕様：</strong>与ダメ1/5 ｜ 制限時間60分（ベテルギウス戦は3分）
        </div>
        <div class="guide-notice notice-warn">
          <strong>魔法陣：</strong>漆黒、憂鬱、不幸、無気力、精神衝撃、強毒、静寂 → リフレッシュ維持・Sta/Wis/Spl等で耐性確保・クリアランスで解除
        </div>
        <div class="guide-notice">
          <strong>中層以降：</strong>マックスペイン（反射）＋EQ対策で<strong>念鎧</strong>の着替え必須級
        </div>
      </div>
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
import { constellationSections } from '~/data/bosses'

definePageMeta({
  layout: 'game',
  viewTransition: 'always'
})

useGameMeta({
  title: '星座の塔 ボス攻略',
  description: '星座の塔の魔法陣ギミックとボス対策一覧。ベテルギウス攻略も。',
  path: '/ro/tool/constellation',
  image: 'https://image.mesa.ink/ro/eyecatch/constellation_tower.png',
  noindex: true,
})

const { searchQuery, filteredSections, hasResults, isSearching } = useBossSearch(constellationSections)
useBossJsonLd(constellationSections, '星座の塔')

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
.notice-warn {
  background: #fee2e2;
  color: #991b1b;
  border-color: #fca5a5;
}
</style>
