<template>
  <a
    v-if="ogpData"
    :href="href"
    class="ogpcard"
    target="_blank"
    rel="noopener noreferrer nofollow"
  >
    <div class="ogpimage">
      <img
        v-if="ogpData.image && !imageFailed"
        :src="ogpData.image"
        :alt="ogpData.title || ''"
        width="239"
        height="125"
        loading="lazy"
        @error="imageFailed = true"
      />
      <div class="ogptext">
        <p class="ogptitle">
          {{ ogpData.title }}
        </p>
        <p v-if="ogpData.description" class="ogpdescription">
          {{ ogpData.description }}
        </p>
      </div>
    </div>
  </a>
  <div v-else-if="isLoading" class="ogpcard ogpcard-loading">
    <div class="ogpimage">
      <div class="ogp-skeleton-image" />
      <div class="ogptext">
        <div class="ogp-skeleton-title" />
        <div class="ogp-skeleton-desc" />
      </div>
    </div>
  </div>
  <a
    v-else
    :href="href"
    class="ogpcard-fallback"
    target="_blank"
    rel="noopener noreferrer nofollow"
  >
    <span class="ogpcard-fallback-icon" aria-hidden="true">&#x1F517;</span>
    <span class="ogpcard-fallback-url">{{ displayUrl }}</span>
  </a>
</template>

<script setup lang="ts">
interface Props {
  href: string;
}

const props = defineProps<Props>();
const { fetchOGPData } = useOGP();

interface OGPCardData {
  title: string
  description?: string
  image?: string
}

const ogpData = ref<OGPCardData | null>(null);
const isLoading = ref(true);
// OGP画像URLが死んでいた場合に壊れ画像を出さずテキストのみ表示するためのフラグ
const imageFailed = ref(false);

const displayUrl = computed(() => {
  try {
    const url = new URL(props.href)
    return url.hostname + (url.pathname !== '/' ? url.pathname : '')
  } catch {
    return props.href
  }
})

onMounted(async () => {
  try {
    ogpData.value = await fetchOGPData(props.href);
  } catch {
    // fetch失敗時はフォールバック表示
  } finally {
    isLoading.value = false;
  }
});
</script>

<style scoped>
.ogpcard {
  margin: 2rem 1rem;
  width: calc(100% - 2rem);
  border: var(--color-background) 1px solid;
  border-radius: 10px;
  overflow: hidden;
  display: block;
  color: var(--color-text);
  text-decoration: none;
}

.ogpimage {
  display: flex;
  margin: 0;
  background-color: rgb(254, 246, 247);
}

.ogpcard:hover .ogpimage {
  background-color: var(--color-background);
}

.ogpimage img {
  margin: 0;
  width: calc(125px * 1.91);
  height: 125px;
  object-fit: cover;
  border: none;
}

.ogptext {
  margin-left: 1rem;
  margin-bottom: 0;
  /* 高さは line-clamp に任せる。max-height で固定すると狭幅で
     説明文が行の途中（グリフの半分）で切れてしまうため指定しない */
  width: 100%;
}

.ogptitle {
  margin: 0.5rem 0;
  max-width: 95%;
  font-weight: bold;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.ogpdescription {
  margin: 0;
  font-size: 0.8rem;
  max-width: 97%;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

/* ローディングスケルトン */
.ogpcard-loading {
  pointer-events: none;
}

.ogp-skeleton-image {
  width: calc(125px * 1.91);
  height: 125px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: ogp-shimmer 1.5s infinite;
  flex-shrink: 0;
}

.ogp-skeleton-title {
  width: 70%;
  height: 16px;
  margin: 0.5rem 0;
  border-radius: 4px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: ogp-shimmer 1.5s infinite;
}

.ogp-skeleton-desc {
  width: 90%;
  height: 12px;
  border-radius: 4px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: ogp-shimmer 1.5s infinite;
}

@keyframes ogp-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* フォールバックリンク */
.ogpcard-fallback {
  margin: 2rem 1rem;
  width: calc(100% - 2rem);
  border: var(--color-border, #e5e7eb) 1px solid;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  color: var(--color-link, #e11d48);
  text-decoration: none;
  background: rgb(254, 246, 247);
  transition: background 0.2s;
}

.ogpcard-fallback:hover {
  background: var(--color-background, #ffe4e6);
}

.ogpcard-fallback-icon {
  font-size: 1.1rem;
  flex-shrink: 0;
}

.ogpcard-fallback-url {
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>