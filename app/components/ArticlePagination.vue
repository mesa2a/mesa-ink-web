<template>
    <aside class="pagination-section">
      <!-- カテゴリトップに戻るボタン -->
      <div v-if="categoryPath" class="category-back">
        <NuxtLink :to="categoryPath" class="category-back-btn">
          <svg class="w-4 h-4 back-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
          <span>カテゴリ一覧に戻る</span>
        </NuxtLink>
      </div>

      <!-- 前後記事ナビゲーション -->
      <div class="pagination" v-if="prev || next">
        <div id="prev" v-if="prev" class="pagination-item">
          <NuxtLink :to="prev.path" :prefetch="true" @click="$emit('direction', 'prev')">
            <div class="pagination-card">
              <div class="card-icon prev-icon">
                <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                </svg>
              </div>
              <div class="card-header">
                <span class="pagination-label">前の記事</span>
              </div>
              <div class="card-body">
                <div class="title-wrapper">
                  <h3 class="pagination-title" data-vt-title>{{ prev.title }}</h3>
                </div>
                <div class="pagination-tags" v-if="prev.blog_tags && prev.blog_tags.length > 0">
                  <span v-for="tag in prev.blog_tags.slice(0, 3)" :key="tag" class="tag-badge">
                    <HashIcon class="tag-badge-icon" aria-hidden="true" />
                    {{ tag }}
                  </span>
                </div>
              </div>
            </div>
          </NuxtLink>
        </div>

        <div id="next" v-if="next" class="pagination-item next-item">
          <NuxtLink :to="next.path" :prefetch="true" @click="$emit('direction', 'next')">
            <div class="pagination-card next-card">
              <div class="card-icon next-icon">
                <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"></path>
                </svg>
              </div>
              <div class="card-header">
                <span class="pagination-label">次の記事</span>
              </div>
              <div class="card-body">
                <div class="title-wrapper">
                  <h3 class="pagination-title" data-vt-title>{{ next.title }}</h3>
                </div>
                <div class="pagination-tags" v-if="next.blog_tags && next.blog_tags.length > 0">
                  <span v-for="tag in next.blog_tags.slice(0, 3)" :key="tag" class="tag-badge">
                    <HashIcon class="tag-badge-icon" aria-hidden="true" />
                    {{ tag }}
                  </span>
                </div>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </aside>
  </template>
  
  <script setup lang="ts">
  import { computed } from 'vue'
  import { HashIcon } from 'lucide-vue-next'

  const props = defineProps({
    prev: {
      type: Object,
      default: null,
    },
    next: {
      type: Object,
      default: null,
    },
    category: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      default: 'article',
    },
  })

  // カテゴリパスを生成（typeを考慮）
  const categoryPath = computed(() => {
    if (!props.category && !props.type) return null
    if (!props.category) return `/${props.type}`
    return `/${props.type}/${props.category}`
  })
  </script>
  
  <style scoped lang="scss">
  .pagination-section {
    margin: 3rem 0 2rem;

    @media (max-width: 768px) {
      margin: 2rem 0 1.5rem;
    }
  }

  .category-back {
    margin-bottom: 1.75rem;
    text-align: center;

    @media (max-width: 768px) {
      margin-bottom: 1.25rem;
    }

    .category-back-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.55rem 1.25rem;
      background: rgba(255, 250, 248, 0.92);
      border: 1px solid rgba(244, 124, 158, 0.2);
      border-radius: 2rem;
      color: #b84e62;
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.3s ease;
      font-family: "M PLUS Rounded 1c", sans-serif;
      backdrop-filter: blur(5px);

      .back-arrow {
        transition: transform 0.3s ease;
      }

      &:hover {
        border-color: rgba(244, 124, 158, 0.36);
        color: #b84e62;

        .back-arrow {
          transform: translateX(-2px);
        }
      }
    }
  }

  .pagination {
    display: flex;
    gap: 1.25rem;
    flex-wrap: wrap;
    align-items: stretch;

    @media (max-width: 768px) {
      gap: 1rem;
    }
  }

  .pagination-item {
    flex: 1;
    min-width: 240px;
    display: flex;

    @media (max-width: 768px) {
      min-width: 100%;
    }

    a {
      text-decoration: none;
      color: inherit;
      display: flex;
      width: 100%;
    }

    // 前の記事（prev）を右寄せ
    &#prev {
      justify-content: flex-end;

      @media (max-width: 768px) {
        justify-content: flex-start;
      }
    }

    // 次の記事（next）を左寄せ
    &.next-item {
      justify-content: flex-start;
    }
  }

  .pagination-card {
    background: #ffffff;
    border: 1px solid var(--tone-line);
    border-radius: 8px;
    padding: 1.75rem;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    position: relative;
    backdrop-filter: blur(5px);
    width: 100%;
    min-height: 170px;
    transition: all 0.3s ease;
    box-shadow: var(--shadow-soft);

    @media (max-width: 768px) {
      padding: 1rem 1.125rem;
      min-height: 120px;
      border-radius: 8px;
    }

    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='25' height='25' viewBox='0 0 20 20'%3E%3Cg fill-opacity='0.05'%3E%3Cpolygon fill='%23FFBAD4' points='20 10 10 0 0 0 20 20'/%3E%3Cpolygon fill='%23FFBAD4' points='0 10 0 20 10 20'/%3E%3C/g%3E%3C/svg%3E");
      opacity: 0.3;
      z-index: -1;
      border-radius: 8px;
    }

    &:hover {
      border-color: rgba(244, 124, 158, 0.3);
      box-shadow: var(--shadow-lift);

      .pagination-title {
        color: #b84e62;
      }

      .card-icon {
        background: rgba(255, 169, 190, 0.22);
        color: #b84e62;
      }
    }

  }

  .card-icon {
    position: absolute;
    top: 1rem;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 169, 190, 0.18);
    color: #b84e62;
    transition: all 0.3s ease;

    &.prev-icon {
      left: 1rem;
    }

    &.next-icon {
      right: 1rem;
    }
  }

  .card-header {
    padding-bottom: 0.5rem;
    border-bottom: 1px solid var(--tone-about-line);
  }

  .pagination-label {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #6b7280;
  }

  // 前の記事カード：ラベルを右寄せ（アイコンは左なので左パディング必要）
  #prev .card-header {
    text-align: right;
    padding-left: 3rem;
    padding-right: 0;

    @media (max-width: 768px) {
      padding-left: 2.5rem;
    }
  }

  // 次の記事カード：ラベルを左寄せ（アイコンは右なので右パディング必要）
  .next-card .card-header {
    text-align: left;
    padding-left: 0;
    padding-right: 3rem;

    @media (max-width: 768px) {
      padding-right: 2.5rem;
    }
  }

  .card-body {
    flex: 1;
  }

  .title-wrapper {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    height: 4.5rem; // 2行分の高さを十分に確保
    margin-bottom: 0.5rem;
  }

  .pagination-title {
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.5;
    color: #374151;
    margin: 0; // h3のデフォルトmarginをリセット
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .pagination-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .tag-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.15rem 0.5rem;
    background: rgba(255, 169, 190, 0.26);
    color: var(--tone-about-ink);
    border: 1px solid rgba(244, 124, 158, 0.22);
    border-radius: 4px;
    font-size: 0.7rem;
    font-weight: 500;

    .tag-badge-icon {
      width: 0.7rem;
      height: 0.7rem;
      opacity: 0.7;
      flex-shrink: 0;
    }
  }

  // レスポンシブデザイン
  @media (max-width: 768px) {
    .pagination {
      gap: 0.75rem;
      margin: 1.5rem 0;
    }

    .pagination-item {
      min-width: 100%;
    }

    .pagination-card {
      padding: 1rem;
    }

    .title-wrapper {
      height: 4rem; // 2行分の高さを十分に確保
    }

    .pagination-title {
      font-size: 0.9rem;
    }
  }

  // ダークモード対応
  @media (prefers-color-scheme: dark) {
    .pagination-card {
      background: rgba(31, 41, 55, 0.9);
      border-color: rgba(75, 85, 99, 0.5);

      &::before {
        opacity: 0.2;
      }

      &:hover {
        border-color: rgba(214, 86, 84, 0.6);

        .pagination-title {
          color: #f9a8d4;
        }
      }
    }

    .card-header {
      border-bottom-color: rgba(75, 85, 99, 0.3);
    }

    .pagination-label {
      color: #9ca3af;
    }

    .pagination-title {
      color: #f3f4f6;
    }

    .tag-badge {
      background: rgba(214, 86, 84, 0.8);
    }
  }
  </style>
