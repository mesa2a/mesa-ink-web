<!-- pages/tool/phantom/index.vue -->
<template>
  <div class="boss-guide-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'ツール一覧', to: '/ro/tool' }, { text: '幻影の迷宮' }]" />
    </div>
    <div class="boss-guide-header">
      <h1 class="boss-guide-title">幻影の迷宮 ボス攻略</h1>
      <p class="boss-guide-desc">与ダメ1/5の仕様とボス別対策一覧</p>
      <div class="guide-notices">
        <div class="guide-notice">
          <strong>基本仕様：</strong>与ダメ1/5 ｜ ボスLv225 / Res・Mres500 ｜ ボス耐性70%以上＋エナジーコート推奨
        </div>
        <div class="guide-notice">
          <strong>ルート分岐：</strong>2F〜49Fはランダムで表/幻影が変わる。50F以降固定（50Fが怨霊武士なら幻影確定）
        </div>
        <div class="guide-notice">
          <strong>報酬：</strong>シャドウ装備は<strong>幻影ルートでのみ</strong>ドロップ。シャドウダイトは道中宝箱・MVPから
        </div>
      </div>
    </div>

    <BossSearchBar v-model="searchQuery" />

    <div class="boss-list">
      <template v-for="(section, si) in filteredSections" :key="si">
        <template v-for="(boss, bi) in section.bosses" :key="`${si}-${bi}`">
          <section class="boss-section" :data-boss-index="getIndex(filteredSections, si, bi)">
            <h2 v-if="bi === 0 && section.heading" class="section-heading">{{ section.heading }}</h2>
            <BossCard
              :boss="boss"
              :show-next-button="!isLast(filteredSections, si, bi) && !boss.isFinal"
              @next="scrollToNext(getIndex(filteredSections, si, bi))"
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
import { phantomSections } from '~/data/bosses'

definePageMeta({
  layout: 'game',
  viewTransition: 'always'
})

useGameMeta({
  title: '幻影の迷宮 ボス攻略',
  description: '幻影の迷宮の与ダメ1/5仕様と幻影ルートボス対策一覧。',
  path: '/ro/tool/phantom',
  image: 'https://image.mesa.ink/ro/eyecatch/labyrinth_of_phantom.png',
  noindex: true,
})

const searchQuery = ref('')

const { filteredSections, hasResults, isSearching } = useBossSearch(phantomSections, searchQuery)
useBossJsonLd(phantomSections, '幻影の迷宮')

const { scrollToNext, collectVisibleSections } = useBossScroll()

function getIndex(sections, si, bi) {
  let idx = 0
  for (let s = 0; s < si; s++) {
    idx += sections[s].bosses.length
  }
  return idx + bi
}

function isLast(sections, si, bi) {
  const isLastSection = si === sections.length - 1
  const isLastInSection = bi === sections[si].bosses.length - 1
  return isLastSection && isLastInSection
}

onMounted(() => {
  collectVisibleSections()
})

watch(filteredSections, () => {
  nextTick(() => collectVisibleSections())
})
</script>

<style lang="scss">
@use '~/assets/css/boss-guide.scss';
</style>

