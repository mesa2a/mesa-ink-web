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
  <a
    v-else
    :href="href"
    class="ogpcard-fallback"
    :class="{ 'is-loading': isLoading }"
    target="_blank"
    rel="noopener noreferrer nofollow"
  >
    <span class="ogpcard-fallback-icon" aria-hidden="true">&#x1F517;</span>
    <span class="ogpcard-fallback-url">{{ displayUrl }}</span>
  </a>
</template>

<script setup lang="ts">
interface Props {
  href: string
}

const props = defineProps<Props>()
const { fetchOGPData } = useOGP()

interface OGPCardData {
  title: string
  description?: string
  image?: string
}

const ogpData = ref<OGPCardData | null>(null)
const isLoading = ref(true)
const imageFailed = ref(false)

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
    ogpData.value = await fetchOGPData(props.href)
  } catch {
    // fetch失敗時はフォールバックリンクのまま表示
  } finally {
    isLoading.value = false
  }
})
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
  flex-shrink: 0;
}

.ogptext {
  padding: 0.5rem 1rem;
  margin: 0;
  min-width: 0;
  width: 100%;
}

.ogptitle {
  margin: 0 0 0.35rem;
  font-weight: bold;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.ogpdescription {
  margin: 0;
  font-size: 0.8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

@media (max-width: 640px) {
  .ogpcard,
  .ogpcard-fallback {
    margin: 1.5rem 0;
    width: 100%;
  }

  .ogpimage {
    flex-direction: column;
  }

  .ogpimage img {
    width: 100%;
    height: auto;
    aspect-ratio: 1.91 / 1;
  }
}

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

.ogpcard-fallback.is-loading {
  background: linear-gradient(90deg, rgb(254, 246, 247) 25%, #fff1f2 50%, rgb(254, 246, 247) 75%);
  background-size: 200% 100%;
  animation: ogp-shimmer 1.5s infinite;
}

@keyframes ogp-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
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
