<!-- components/RelatedArticles.vue -->
<template>
  <div v-if="displayedArticles.length > 0" class="related-articles">
    <h3 class="related-title">
      <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clip-rule="evenodd"/>
      </svg>
      関連するノート
    </h3>
    
    <div class="related-grid">
      <NuxtLink 
        v-for="article in displayedArticles"
        :key="article.path"
        :to="article.path"
        :prefetch="true"
        class="related-card"
      >
        <div class="card-image">
          <img
            :src="article.eyecatch"
            :alt="article.title"
            class="w-full aspect-video transition-all duration-300"
            width="400"
            height="225"
            loading="lazy"
            decoding="async"
          />
        </div>
        
        <div class="card-content">
          <div class="card-meta">
            <span class="card-date">{{ formatToJapaneseDate(article.created_at) }}</span>
          </div>
          
          <h4 class="card-title">
            {{ article.title }}
          </h4>
          
          <div v-if="article.blog_tags && article.blog_tags.length > 0" class="card-tags">
            <span 
              v-for="tag in article.blog_tags.slice(0, 3)" 
              :key="tag" 
              class="card-tag"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </NuxtLink>
    </div>
    
  </div>
</template>

<script setup>
import { formatToJapaneseDate } from '~/utils/dateFormat'

const props = defineProps({
  currentArticle: {
    type: Object,
    required: true
  },
  relatedArticles: {
    type: Array,
    default: () => []
  },
  maxResults: {
    type: Number,
    default: 6
  },
  categoryLabel: {
    type: String,
    default: ''
  },
  categoryEmoji: {
    type: String,
    default: ''
  }
})

// 表示する関連記事（名前衝突を回避）
const displayedArticles = computed(() => {
  if (props.relatedArticles && props.relatedArticles.length > 0) {
    return props.relatedArticles.slice(0, props.maxResults)
  }
  return []
})
</script>

<style scoped lang="scss">
.related-articles {
  width: min(calc(100% - 2rem), var(--article-support-width, 56.25rem));
  max-width: none;
  margin: 2.75rem auto 2.5rem;
  padding: 1.45rem 0 0;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-sizing: border-box;
}

@media (max-width: 768px) {
  .related-articles {
    width: calc(100% - 1rem);
    margin-top: 2.75rem;
  }
}

.related-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: fit-content;
  font-size: 1.25rem;
  font-weight: 700;
  color: #8b4258;
  margin: 0 0 1.4rem;
  padding: 0.55rem 0.8rem;
  background: rgba(255, 228, 230, 0.72);
  border: 1px solid rgba(224, 109, 138, 0.14);
  border-radius: 3px;
  box-shadow: 0 8px 16px rgba(116, 95, 104, 0.08);
  position: relative;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  transform: rotate(-0.35deg);

  &::after {
    content: "";
    position: absolute;
    top: -0.48rem;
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

  svg {
    color: var(--color-primary);
    width: 1.5rem;
    height: 1.5rem;
  }
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.15rem;
  margin-bottom: 1.5rem;

  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;
  }
}

.related-card {
  display: block;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.96);
  border-radius: 3px;
  overflow: visible;
  transition: all 0.3s ease;
  text-decoration: none;
  height: 100%;
  padding: 0.62rem 0.62rem 0;
  position: relative;
  box-shadow:
    0 10px 20px rgba(116, 95, 104, 0.12),
    0 1px 0 rgba(255, 255, 255, 0.82) inset;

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
    transform: translateX(-50%) rotate(-2.4deg);
    pointer-events: none;
    z-index: 2;
  }

  &:nth-child(3n + 1) {
    transform: rotate(-0.35deg);
  }

  &:nth-child(3n + 2) {
    transform: rotate(0.25deg);
  }

  &:nth-child(3n) {
    transform: rotate(0.45deg);
  }

  &:hover {
    transform: rotate(0deg) translateY(-3px);
    border-color: rgba(224, 109, 138, 0.2);
    box-shadow:
      0 14px 26px rgba(116, 95, 104, 0.16),
      0 1px 0 rgba(255, 255, 255, 0.82) inset;
  }

  .card-image {
    position: relative;
    width: 100%;
    overflow: hidden;

    img {
      border: 1px solid rgba(234, 223, 225, 0.9);
      border-radius: 2px;
      object-fit: cover;
    }
  }

  .card-content {
    background: #ffffff;
    padding: 0.75rem 0.25rem 0.95rem;
  }

  .card-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.25rem;
    font-size: 0.7rem;

    .card-date {
      font-size: 0.75rem;
      font-weight: 500;
      color: #7a6670;
      letter-spacing: 0;
    }

  }

  .card-title {
    padding: 0;
    font-size: 0.875rem;
    font-weight: 600;
    color: #5a4750;
    line-height: 1.3;
    margin: 0 0 0.5rem 0;
    border: 0;
    background: transparent;
    font-family: 'M PLUS Rounded 1c', sans-serif;
    height: 2.6rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-wrap: pretty;
  }

  .card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;

    .card-tag {
      background: #f43f5e;
      color: #8b4258;
      background: rgba(255, 228, 230, 0.88);
      padding: 0.125rem 0.5rem;
      border: 1px solid rgba(224, 109, 138, 0.16);
      border-radius: 3px;
      font-size: 0.75rem;
      border: none;
    }
  }

}

</style>
