<template>
  <div class="article-skeleton">
    <!-- アイキャッチスケルトン -->
    <div class="skeleton-eyecatch">
      <div class="skeleton-placeholder"></div>
      <div class="skeleton-overlay">
        <div class="skeleton-title-area">
          <div class="skeleton-title"></div>
          <div class="skeleton-title-short"></div>
        </div>
      </div>
    </div>

    <!-- メタ情報スケルトン -->
    <div class="skeleton-meta">
      <div class="skeleton-meta-item"></div>
      <div class="skeleton-meta-item short"></div>
      <div class="skeleton-meta-item medium"></div>
    </div>

    <!-- コンテンツスケルトン -->
    <div class="skeleton-content">
      <div class="skeleton-paragraph">
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
      </div>
      <div class="skeleton-paragraph">
        <div class="skeleton-line"></div>
        <div class="skeleton-line medium"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
      </div>
      <div class="skeleton-heading"></div>
      <div class="skeleton-paragraph">
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
      </div>
    </div>

    <!-- 関連記事スケルトン -->
    <div class="skeleton-related">
      <div class="skeleton-related-title"></div>
      <div class="skeleton-related-grid">
        <div v-for="i in 3" :key="i" class="skeleton-related-card">
          <div class="skeleton-related-image"></div>
          <div class="skeleton-related-content">
            <div class="skeleton-related-meta"></div>
            <div class="skeleton-related-title-line"></div>
            <div class="skeleton-related-title-line short"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.article-skeleton {
  max-width: 1280px;
  margin: 0 auto;
  padding: 1rem;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.skeleton-eyecatch {
  position: relative;
  width: 100%;
  height: 400px;
  background: #f3f4f6;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 2rem;
}

.skeleton-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 2rem;
  background: linear-gradient(transparent, rgba(0,0,0,0.6));
}

.skeleton-title-area {
  color: white;
}

.skeleton-title {
  height: 2rem;
  background: rgba(255,255,255,0.3);
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.skeleton-title-short {
  height: 2rem;
  width: 60%;
  background: rgba(255,255,255,0.3);
  border-radius: 4px;
}

.skeleton-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.skeleton-meta-item {
  height: 1.5rem;
  width: 120px;
  background: #e5e7eb;
  border-radius: 20px;

  &.short { width: 80px; }
  &.medium { width: 100px; }
}

.skeleton-content {
  margin-bottom: 3rem;
}

.skeleton-paragraph {
  margin-bottom: 1.5rem;
}

.skeleton-line {
  height: 1rem;
  background: #e5e7eb;
  border-radius: 4px;
  margin-bottom: 0.5rem;

  &.short { width: 70%; }
  &.medium { width: 85%; }
}

.skeleton-heading {
  height: 1.5rem;
  width: 200px;
  background: #d1d5db;
  border-radius: 4px;
  margin: 2rem 0 1rem 0;
}

.skeleton-related {
  margin-top: 3rem;
}

.skeleton-related-title {
  height: 1.5rem;
  width: 150px;
  background: #d1d5db;
  border-radius: 4px;
  margin-bottom: 1.5rem;
}

.skeleton-related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.skeleton-related-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.skeleton-related-image {
  width: 100%;
  height: 150px;
  background: #f3f4f6;
}

.skeleton-related-content {
  padding: 0.75rem;
}

.skeleton-related-meta {
  height: 0.75rem;
  width: 100px;
  background: #e5e7eb;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.skeleton-related-title-line {
  height: 0.875rem;
  background: #e5e7eb;
  border-radius: 4px;
  margin-bottom: 0.25rem;

  &.short { width: 80%; }
}

@media (max-width: 768px) {
  .skeleton-eyecatch {
    height: 250px;
  }
  
  .skeleton-related-grid {
    grid-template-columns: 1fr;
  }
}
</style>