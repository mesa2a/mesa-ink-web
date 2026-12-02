<template>
  <aside class="pagination-section">
    <!-- カテゴリトップに戻るボタン -->
    <div v-if="categoryPath" class="category-back">
      <NuxtLink :to="categoryPath" class="category-back-btn">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
        </svg>
        カテゴリトップに戻る
      </NuxtLink>
    </div>

    <h3 v-if="prev || next" class="pagination-section-title">前後のノートをめくる</h3>
    <!-- 前後記事ナビゲーション -->
    <div class="pagination" v-if="prev || next">
      <div v-if="prev" class="pagination-item">
        <NuxtLink :to="prev.path" :prefetch="true" class="pagination-card" @click="$emit('direction', 'prev')">
          <div v-if="prev.eyecatch" class="card-thumbnail">
            <img :src="prev.eyecatch" :alt="prev.title" width="400" height="225" loading="lazy" decoding="async" />
          </div>
          <div class="card-content">
            <span class="pagination-label">
              <svg class="label-icon" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd"/>
              </svg>
              前の記事
            </span>
            <h3 class="pagination-title">{{ prev.title }}</h3>
            <div class="pagination-tags" v-if="prev.blog_tags && prev.blog_tags.length > 0">
              <span v-for="tag in prev.blog_tags.slice(0, 3)" :key="tag" class="tag-badge">
                {{ tag }}
              </span>
            </div>
          </div>
        </NuxtLink>
      </div>

      <div v-if="next" class="pagination-item">
        <NuxtLink :to="next.path" :prefetch="true" class="pagination-card" @click="$emit('direction', 'next')">
          <div v-if="next.eyecatch" class="card-thumbnail">
            <img :src="next.eyecatch" :alt="next.title" width="400" height="225" loading="lazy" decoding="async" />
          </div>
          <div class="card-content">
            <span class="pagination-label">
              次の記事
              <svg class="label-icon" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
              </svg>
            </span>
            <h3 class="pagination-title">{{ next.title }}</h3>
            <div class="pagination-tags" v-if="next.blog_tags && next.blog_tags.length > 0">
              <span v-for="tag in next.blog_tags.slice(0, 3)" :key="tag" class="tag-badge">
                {{ tag }}
              </span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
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

defineEmits<{
  (e: 'direction', dir: string): void
}>()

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
    padding: 0.75rem 1.5rem;
    background: white;
    border: 2px solid #e11d48;
    border-radius: 2rem;
    color: #e11d48;
    font-weight: 500;
    text-decoration: none;
    transition: all 0.3s ease;
    font-family: "M PLUS Rounded 1c", sans-serif;
    box-shadow: 0 1px 3px rgba(225, 29, 72, 0.1);

    &:hover {
      background: #e11d48;
      color: white;
      box-shadow: 0 2px 6px rgba(225, 29, 72, 0.25);
    }
  }
}

.pagination {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

.pagination-item {
  display: flex;
}

.pagination-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: all 0.3s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  &:hover {
    border-color: rgba(225, 29, 72, 0.3);
    box-shadow: 0 4px 12px rgba(225, 29, 72, 0.1);
    transform: translateY(-2px);

    .card-thumbnail img {
      transform: scale(1.05);
    }

    .pagination-title {
      color: #e11d48;
    }
  }
}

.card-thumbnail {
  width: 100%;
  overflow: hidden;

  img {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    display: block;
    transition: transform 0.3s ease;
  }
}

.card-content {
  padding: 0.875rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  flex: 1;
}

.pagination-label {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #e11d48;

  .label-icon {
    width: 0.875rem;
    height: 0.875rem;
  }
}

.pagination-title {
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.4;
  color: #374151;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.3s ease;
}

.pagination-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: auto;
}

.tag-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.125rem 0.5rem;
  background: var(--color-primary);
  color: white;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Detail page mood: previous/next links as small taped polaroids. */
.pagination-section {
  width: min(calc(100% - 2rem), var(--article-support-width, 56.25rem));
  max-width: none;
  margin: 2.5rem auto 2rem;
  box-sizing: border-box;
}

@media (max-width: 768px) {
  .pagination-section {
    width: calc(100% - 1rem);
    margin-top: 2.5rem;
  }
}

.pagination {
  gap: 1.35rem;
}

.pagination-card {
  position: relative;
  overflow: visible;
  padding: 0.62rem 0.62rem 0;
  background: #fff;
  border: 1px solid rgba(255, 255, 255, 0.96);
  border-radius: 3px;
  box-shadow:
    0 10px 20px rgba(116, 95, 104, 0.12),
    0 1px 0 rgba(255, 255, 255, 0.82) inset;
  transform: rotate(-0.22deg);

  &::before {
    content: "";
    position: absolute;
    top: -0.45rem;
    left: 50%;
    width: 4.8rem;
    height: 0.95rem;
    background:
      linear-gradient(90deg, rgba(255, 255, 255, 0.18), transparent 24% 76%, rgba(255, 255, 255, 0.16)),
      rgba(246, 168, 192, 0.38);
    border-left: 1px dashed rgba(255, 255, 255, 0.54);
    border-right: 1px dashed rgba(255, 255, 255, 0.54);
    box-shadow: 0 2px 4px rgba(116, 95, 104, 0.08);
    transform: translateX(-50%) rotate(2.4deg);
    pointer-events: none;
    z-index: 2;
  }

  &:hover {
    border-color: rgba(224, 109, 138, 0.2);
    box-shadow:
      0 14px 26px rgba(116, 95, 104, 0.16),
      0 1px 0 rgba(255, 255, 255, 0.82) inset;
    transform: rotate(0deg) translateY(-3px);

    .card-thumbnail img {
      transform: none;
    }

    .pagination-title {
      color: #8b4258;
    }
  }
}

.pagination-item:nth-child(2) .pagination-card {
  transform: rotate(0.18deg);

  &:hover {
    transform: rotate(0deg) translateY(-3px);
  }
}

.card-thumbnail {
  padding: 0;

  img {
    border: 1px solid rgba(234, 223, 225, 0.9);
    border-radius: 2px;
    filter: saturate(0.92) contrast(0.98) brightness(1.02);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.65),
      inset 0 -1px 3px rgba(120, 90, 100, 0.08);
  }
}

.card-content {
  position: relative;
  margin-top: 0.42rem;
  padding: 0.65rem 0.28rem 1rem;
  background: #fff;
}

.pagination-label {
  color: #7a5260;
  letter-spacing: 0;
  text-transform: none;
  margin-bottom: 0.18rem;
}

.pagination-title {
  color: #5a4750;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  font-weight: 600;
  letter-spacing: 0;
}

.tag-badge {
  color: #8b4258;
  background: rgba(255, 228, 230, 0.88);
  border: 1px solid rgba(224, 109, 138, 0.16);
  border-radius: 3px;
  box-shadow: none;
  transform: none;
}
</style>
