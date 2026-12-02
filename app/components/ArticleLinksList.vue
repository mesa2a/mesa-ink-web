<!-- components/ArticleLinksList.vue -->
<!-- 連載一覧（/article）。トップと同じ本棚を、見出し付きで見せる -->
<template>
  <div ref="pageRef" class="topic-index-page mesa-soft-page relative min-h-screen pt-[60px]">
    <section class="topic-section">
      <div class="topic-section__inner">
        <Breadcrumb />

        <div class="topic-section__heading">
          <AboutSectionHeading
            :jaTitle="heading"
            enTitle="SERIES"
            :heading-level="1"
            lead="調べる、読む、備える、眺める。4冊のうち、気になる1冊から開いてください。"
          />
        </div>

        <SeriesShelf :counts="counts" :heading-level="2" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import SeriesShelf from '~/components/SeriesShelf.vue'
import { useReveal } from '~/composables/useReveal'
import { headingMap } from '~/utils/courseTitle'
import { useSeriesCounts } from '~/composables/useSeriesCounts'

const props = defineProps<{ type?: string }>()

const heading = (headingMap as Record<string, string>)[props.type ?? 'article'] || '連載一覧'
const counts = useSeriesCounts()

// 画面に入ったタイルを順に出す
const pageRef = ref<HTMLElement | null>(null)
useReveal(pageRef)
</script>

<style scoped>
.topic-index-page {
  background-color: var(--tone-paper);
}

.topic-section__inner {
  max-width: 64rem;
  margin: 0 auto;
  padding: 1.25rem 1rem 5rem;
}

.topic-section__heading {
  margin-top: 2.5rem;
}

</style>
