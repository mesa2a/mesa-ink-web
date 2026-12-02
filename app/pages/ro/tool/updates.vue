<template>
  <div class="tool-updates-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'ツール一覧', to: '/ro/tool' }, { text: '更新履歴' }]" />
    </div>

    <header class="tool-updates-hero">
      <h1 class="tool-updates-title">更新履歴</h1>
      <p class="tool-updates-desc">ツール用データや機能の主な更新をまとめています。</p>
    </header>

    <div class="tool-updates-wrap">
      <ol class="tool-update-list">
        <li v-for="entry in publicUpdates" :key="`${entry.date}-${entry.title}`" class="tool-update-item">
          <time class="tool-update-date" :datetime="entry.date">{{ formatToJapaneseDate(entry.date) }}</time>
          <div class="tool-update-body">
            <h2 class="tool-update-title">{{ entry.title }}</h2>
            <p class="tool-update-desc">{{ entry.description }}</p>
            <NuxtLink v-if="entry.toolPath" :to="entry.toolPath" class="tool-update-link">
              {{ entry.toolName }}を見る
            </NuxtLink>
          </div>
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup lang="ts">
import rawUpdates from '~/data/tool-updates.json'
import toolCatalog from '~/data/tool-catalog.json'
import { formatToJapaneseDate } from '~/utils/dateFormat'

definePageMeta({
  layout: 'game',
  viewTransition: 'always',
})

useGameMeta({
  title: '更新履歴',
  description: 'ラグナロクオンライン攻略ツールのデータ更新や機能更新の履歴です。',
  path: '/ro/tool/updates',
})

const publicToolPaths = new Set(
  toolCatalog
    .filter(tool => tool.public)
    .map(tool => tool.path)
)

const publicUpdates = computed(() =>
  rawUpdates.filter(entry => !entry.toolPath || publicToolPaths.has(entry.toolPath))
)
</script>

<style scoped lang="scss">
.tool-updates-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: var(--color-background-light);
}

.breadcrumb-wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1rem;
}

.tool-updates-hero {
  padding: 1rem 1rem 2rem;
  text-align: center;
}

.tool-updates-title {
  margin: 0 0 0.65rem;
  color: var(--color-primary);
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  font-size: 2rem;
  letter-spacing: 0;
}

.tool-updates-desc {
  margin: 0;
  color: var(--color-text-light);
  line-height: 1.8;
}

.tool-updates-wrap {
  max-width: 880px;
  margin: 0 auto;
  padding: 0 1rem 4.5rem;
}

.tool-update-list {
  display: grid;
  gap: 0.8rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tool-update-item {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem;
  background: #fff;
  border: 1px solid rgba(224, 109, 138, 0.14);
  border-radius: 6px;
}

.tool-update-date {
  color: #7a6670;
  font-size: 0.86rem;
  font-weight: 800;
  line-height: 1.6;
}

.tool-update-title {
  margin: 0;
  color: #7b4050;
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.5;
}

.tool-update-desc {
  margin: 0.25rem 0 0;
  color: var(--color-text-light);
  font-size: 0.9rem;
  line-height: 1.7;
}

.tool-update-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  margin-top: 0.55rem;
  color: #b23b5c;
  font-size: 0.86rem;
  font-weight: 800;
  text-decoration: none;

  &:hover {
    color: #a83d5d;
    text-decoration: underline;
  }
}

@media (max-width: 640px) {
  .tool-updates-title {
    font-size: 1.5rem;
  }

  .tool-updates-wrap {
    padding: 0 0.75rem 2rem;
  }

  .tool-update-item {
    grid-template-columns: 1fr;
    gap: 0.35rem;
  }
}
</style>
