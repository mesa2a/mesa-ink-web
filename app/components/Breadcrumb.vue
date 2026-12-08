<template>
  <!-- 強化されたパンくずリスト -->
  <nav aria-label="パンくずリスト" class="breadcrumb-nav">
    <!-- パンくずリスト -->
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
            <component
              v-if="crumb.icon"
              :is="crumb.icon"
              class="breadcrumb-icon"
            />
            <span data-vt-title>{{ crumb.text }}</span>
            <span v-if="crumb.count !== undefined" class="breadcrumb-count">
              ({{ crumb.count }})
            </span>
          </NuxtLink>

          <!-- 現在のページ（記事のタイトル） -->
          <span
            v-else
            class="breadcrumb-current"
            :title="crumb.description || crumb.text"
          >
            <component
              v-if="crumb.icon"
              :is="crumb.icon"
              class="breadcrumb-icon"
            />
            <span class="truncate">{{ crumb.text }}</span>
            <!-- 読了/進捗バッジ -->
            <span v-if="crumb.isRead" class="read-badge" title="読了済み">
              <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
              </svg>
            </span>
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
      
      <!-- カテゴリ進捗バー（カテゴリページの場合） -->
      <div v-if="categoryProgress" class="category-progress">
        <div class="progress-info">
          <span class="progress-text">
            {{ categoryProgress.category }}の進捗: {{ categoryProgress.completed }}/{{ categoryProgress.total }}
          </span>
          <span class="progress-percentage">{{ categoryProgress.percentage }}%</span>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: categoryProgress.percentage + '%' }"
          ></div>
        </div>
      </div>
    </div>

  </nav>
</template>

<script setup>
import { useRoute, useHead } from '#imports'
import { computed } from 'vue'
import { labelMap, iconMap } from '~/utils/courseTitle'
import { serializeJsonLd } from '~/utils/jsonLd'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  current: {
    type: String,
    default: ''
  },
  showProgress: {
    type: Boolean,
    default: false
  }
})

const route = useRoute()

// 進捗管理機能（オプション）
const { isRead, getCategoryProgress, getProgressPercentage } = import.meta.client ? useProgress() : {
  isRead: () => false,
  getCategoryProgress: () => ({ read: 0, total: 0 }),
  getProgressPercentage: () => 0
}

// カテゴリ名マップ
const categoryNameMap = {
  'it-term': 'IT用語',
  'name-origin': 'IT語源ものがたり',
  'security-incident': 'セキュリティ事件簿',
}

function segmentToText(segment) {
  return labelMap[segment] || categoryNameMap[segment] || decodeURIComponent(segment).replace(/-/g, ' ')
}

// 現在のカテゴリを取得
const currentCategory = computed(() => {
  const segments = route.path.split('/').filter(seg => seg)
  return segments[1] === 'article' ? segments[2] : null
})

// パンくずリストの構築
const breadcrumbList = computed(() => {
  if (props.items.length) {
    return props.items.map(item => ({
      ...item,
      icon: item.icon ?? iconMap[item.to?.split('/').pop()] ?? null,
      isRead: item.to ? isRead(item.to) : false
    }))
  }

  const segments = route.path.split('/').filter(seg => seg)
  const list = [{ 
    text: 'ホーム', 
    to: '/tech', 
    icon: iconMap.home || null,
    description: 'ITブログトップに戻る'
  }]
  
  let accumulated = ''
  segments.forEach((seg, idx) => {
    accumulated += '/' + seg
    const isLast = idx === segments.length - 1
    const text = isLast && props.current ? props.current : segmentToText(seg)
    
    // カテゴリページの場合、記事数を取得
    let count
    let description = text
    
    if (seg === 'article' && !isLast) {
      description = '記事一覧'
    } else if (segments[0] === 'article' && idx === 1) {
      const categoryData = getCategoryProgress(seg)
      count = categoryData.total
      description = `${text}カテゴリ（${categoryData.read}/${categoryData.total}記事読了）`
    }
    
    list.push({
      text,
      to: isLast ? null : accumulated,
      icon: iconMap[seg] || null,
      count,
      description,
      isRead: isLast && currentCategory.value ? isRead(route.path) : false
    })
  })
  
  return list
})

// カテゴリ進捗情報
const categoryProgress = computed(() => {
  if (!currentCategory.value || !props.showProgress) return null
  
  const progressData = getCategoryProgress(currentCategory.value)
  const percentage = getProgressPercentage(currentCategory.value)
  
  return {
    category: categoryNameMap[currentCategory.value] || currentCategory.value,
    completed: progressData.read,
    total: progressData.total,
    percentage
  }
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

// 構造化データをheadに追加
useHead(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(breadcrumbStructuredData.value)
    }
  ]
}))
</script>

<style scoped lang="scss">
.breadcrumb-nav {
  
  // デスクトップ版スタイル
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
        color: #1f2937;
        font-weight: 600;
      }
    }
  }

  .breadcrumb-link {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.5rem;
    color: #6b7280;
    text-decoration: none;
    border-radius: 0.375rem;
    font-size: 0.875rem;
    transition: all 0.2s ease;

    &:hover {
      color: var(--color-primary);
      background-color: rgba(225, 29, 72, 0.08);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    .breadcrumb-icon {
      width: 1rem;
      height: 1rem;
      flex-shrink: 0;
    }

    .breadcrumb-count {
      font-size: 0.75rem;
      color: #6b7280;
      font-weight: normal;
    }
  }

  .breadcrumb-current {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.5rem;
    color: #1f2937;
    font-size: 0.875rem;
    font-weight: 500;
    max-width: 300px;

    .breadcrumb-icon {
      width: 1rem;
      height: 1rem;
      flex-shrink: 0;
    }

    .read-badge {
      background: var(--color-primary);
      color: white;
      border-radius: 50%;
      padding: 0.125rem;
      margin-left: 0.25rem;
      flex-shrink: 0;
    }
  }

  .breadcrumb-separator {
    width: 1rem;
    height: 1rem;
    color: #d1d5db;
    flex-shrink: 0;
  }

  // カテゴリ進捗バー
  .category-progress {
    margin-top: 0.75rem;
    padding: 0.75rem;
    background: #f9fafb;
    border-radius: 0.5rem;
    border: 1px solid #e5e7eb;

    .progress-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
      
      .progress-text {
        font-size: 0.875rem;
        color: #374151;
        font-weight: 500;
      }
      
      .progress-percentage {
        font-size: 0.875rem;
        color: var(--color-primary);
        font-weight: 600;
      }
    }

    .progress-bar {
      width: 100%;
      height: 0.5rem;
      background: #e5e7eb;
      border-radius: 0.25rem;
      overflow: hidden;

      .progress-fill {
        height: 100%;
        background: var(--color-primary);
        border-radius: 0.25rem;
        transition: width 0.3s ease;
      }
    }
  }

}

// レスポンシブ調整
@media (max-width: 640px) {
  .breadcrumb-nav {
    .breadcrumb-list {
      font-size: 0.75rem;
      gap: 0.25rem;
      flex-wrap: wrap;
    }

    .breadcrumb-link {
      padding: 0.125rem 0.25rem;
      font-size: 0.75rem;
      white-space: nowrap;
    }

    // 現在のページ（最後の項目）を非表示
    .breadcrumb-item.current {
      display: none;
    }

    // 最後のセパレーター（現在ページ直前の >）を非表示
    .breadcrumb-item:nth-last-child(2) .breadcrumb-separator {
      display: none;
    }

    .breadcrumb-separator {
      width: 0.75rem;
      height: 0.75rem;
    }
  }
}

// 印刷時の調整
@media print {
  .breadcrumb-nav {
    // 印刷時のスタイル調整
  }
}
</style>
