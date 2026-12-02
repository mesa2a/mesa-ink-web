<!-- components/GameBreadcrumb.vue -->
<template>
  <nav aria-label="パンくずリスト" class="breadcrumb-nav">
    <div>
      <ol class="breadcrumb-list">
        <li
          v-for="(crumb, index) in breadcrumbList"
          :key="index"
          class="breadcrumb-item"
          :class="{ 'current': !crumb.to }"
        >
          <!-- リンクの場合 -->
          <NuxtLink
            v-if="crumb.to"
            :to="crumb.to"
            class="breadcrumb-link"
            :title="crumb.description"
          >
            <component :is="getIcon(crumb.text)" :size="16" aria-hidden="true" />
            <span>{{ crumb.text }}</span>
          </NuxtLink>

          <!-- 現在のページ -->
          <span
            v-else
            class="breadcrumb-current"
            :title="crumb.description || crumb.text"
            aria-current="page"
          >
            <component :is="getIcon(crumb.text)" :size="16" aria-hidden="true" />
            <span class="truncate">{{ crumb.text }}</span>
          </span>

          <!-- 区切り -->
          <svg
            v-if="index < breadcrumbList.length - 1"
            class="breadcrumb-separator"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </li>
      </ol>
    </div>
  </nav>
</template>

<script setup>
import { Home, Wrench, BookOpen, Swords, Ghost, Star } from 'lucide-vue-next'
import { serializeJsonLd } from '~/utils/jsonLd'

const props = defineProps({
  current: {
    type: String,
    default: ''
  },
  items: {
    type: Array,
    default: () => []
  }
})

const route = useRoute()

// テキストに応じたアイコンを返す
const iconMap = {
  'ホーム': Home,
  'ツール一覧': Wrench,
  '試練の迷宮': Swords,
  '幻影の迷宮': Ghost,
  '星座の塔': Star,
}

const getIcon = (text) => {
  return iconMap[text] || BookOpen
}

// パンくずリストの構築（ゲームセクション専用）
const breadcrumbList = computed(() => {
  const list = [{
    text: 'ホーム',
    to: '/ro',
    description: 'ROトップページに戻る'
  }]

  // items プロップがある場合はそれを使用（中間階層対応）
  if (props.items.length > 0) {
    for (const item of props.items) {
      list.push({
        text: item.text,
        to: item.to || null,
        description: item.description || item.text
      })
    }
  }
  // 後方互換: current プロップのみの場合
  else if (props.current) {
    list.push({
      text: props.current,
      to: null,
      description: props.current
    })
  }

  return list
})

// BreadcrumbList構造化データ（JSON-LD）
const breadcrumbStructuredData = computed(() => {
  const items = breadcrumbList.value
    .filter(item => item.to || item === breadcrumbList.value[breadcrumbList.value.length - 1])
    .map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.text,
      item: item.to ? `https://mesa.ink${item.to}` : `https://mesa.ink${route.path}`
    }))

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items
  }
})

// 構造化データをheadに追加（computedで自動更新）
useHead(computed(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(breadcrumbStructuredData.value)
    }
  ]
})))
</script>

<style scoped lang="scss">
.breadcrumb-nav {
  padding-top: calc(var(--site-header-clearance) + 10px);
  padding-left: 1rem;
  padding-right: 1rem;
  margin-bottom: 1rem;

  @media (min-width: 1024px) {
    padding-left: 0;
    padding-right: 0;
  }

  .breadcrumb-list {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .breadcrumb-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;

    &.current {
      .breadcrumb-current {
        color: #be123c; /* ローズ700 */
        font-weight: 600;
      }
    }
  }

  .breadcrumb-link {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.5rem;
    color: #be123c; /* ローズ700（AAコントラスト確保のため600から変更） */
    text-decoration: none;
    border-radius: 0.375rem;
    font-size: 0.875rem;
    transition: all 0.2s ease;

    &:hover {
      color: #be123c; /* ローズ700 */
      background-color: rgba(225, 29, 72, 0.1);
    }
  }

  .breadcrumb-link > svg,
  .breadcrumb-current > svg {
    width: 1rem;
    height: 1rem;
    flex: 0 0 1rem;
  }

  .breadcrumb-current {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.5rem;
    color: #be123c; /* ローズ700 */
    font-size: 0.875rem;
    font-weight: 500;
    max-width: 300px;
  }

  .breadcrumb-separator {
    width: 1rem;
    height: 1rem;
    color: #fda4af; /* ローズ300 */
    flex-shrink: 0;
  }
}

// レスポンシブ調整
@media (max-width: 640px) {
  .breadcrumb-nav {
    .breadcrumb-list {
      font-size: 0.75rem;
      gap: 0.25rem;
      flex-wrap: nowrap;
      min-width: 0;
      overflow: hidden;
    }

    .breadcrumb-item {
      flex: 0 0 auto;

      &.current {
        flex: 1 1 auto;
        min-width: 0;
      }
    }

    .breadcrumb-link {
      padding: 0.125rem 0.25rem;
      font-size: 0.75rem;
      white-space: nowrap;
      min-height: 2.75rem;
    }

    .breadcrumb-current {
      min-width: 0;
      max-width: none;
      font-size: 0.75rem;
      padding: 0.125rem 0.25rem;

      .truncate {
        display: block;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .breadcrumb-separator {
      width: 0.75rem;
      height: 0.75rem;
    }
  }
}

@media (any-pointer: coarse) {
  .breadcrumb-link {
    min-height: 2.75rem;
  }
}
</style>
