<template>
  <div class="wrap">
    <svg
      class="scroll-progress-arc"
      viewBox="0 0 100 2"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path class="arc-track" d="M 0 1 H 100" pathLength="100" />
      <path
        class="arc-fill"
        d="M 0 1 H 100"
        pathLength="100"
        :stroke-dashoffset="100 - scrollProgress"
      />
    </svg>

    <nav aria-label="モバイルメニュー">
      <ul class="tip ctrl">
        <li v-for="item in navigationItems" :key="item.to" class="slice">
          <NuxtLink :to="item.to">
            <img :src="item.icon" alt="" aria-hidden="true">
            <span>{{ item.label }}</span>
          </NuxtLink>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script setup lang="ts">
const navigationItems = [
  { to: '/tech', label: 'ホーム', icon: '/seeds.png' },
  { to: '/article', label: '記事', icon: '/article.png' },
  { to: '/search', label: '検索', icon: '/search.png' },
  { to: '/about', label: '概要', icon: '/about.png' },
]

const scrollProgress = ref(0)
let scrollRafId: number | null = null

const updateScrollProgress = () => {
  scrollRafId = null
  const doc = document.documentElement
  const scrollable = doc.scrollHeight - doc.clientHeight
  if (scrollable <= 0) {
    scrollProgress.value = 0
    return
  }
  const ratio = (window.scrollY || doc.scrollTop) / scrollable
  scrollProgress.value = Math.min(100, Math.max(0, ratio * 100))
}

const onScroll = () => {
  if (scrollRafId !== null) return
  scrollRafId = requestAnimationFrame(updateScrollProgress)
}

onMounted(() => {
  updateScrollProgress()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (scrollRafId !== null) cancelAnimationFrame(scrollRafId)
})
</script>

<style scoped>
.wrap {
  display: none;
  position: fixed;
  inset: auto 0 0;
  z-index: 9999;
  padding-bottom: env(safe-area-inset-bottom);
  border-top: 1px solid var(--tone-line);
  background: rgba(255, 250, 247, 0.98);
  backdrop-filter: blur(14px);
}

.scroll-progress-arc {
  position: absolute;
  inset: 0 0 auto;
  width: 100%;
  height: 2px;
  pointer-events: none;
}

.arc-track,
.arc-fill {
  fill: none;
  stroke-width: 2;
}

.arc-track {
  stroke: rgba(225, 29, 72, 0.12);
}

.arc-fill {
  stroke: var(--color-primary);
  stroke-dasharray: 100;
  transition: stroke-dashoffset 0.12s linear;
}

.tip.ctrl {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  width: 100%;
  min-height: 76px;
  margin: 0;
  padding: 0.35rem 0.25rem 0.2rem;
  list-style: none;
}

.slice {
  min-width: 0;
}

.slice a {
  display: flex;
  min-height: 64px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 0.2rem;
  border-radius: var(--radius-md);
  color: var(--color-text-light);
  font-size: 0.75rem;
  font-weight: 700;
  text-decoration: none;
}

.slice a:hover,
.slice a.router-link-active {
  color: var(--color-primary-dark);
  background: var(--tone-petal);
}

.slice a:focus-visible {
  outline-offset: -2px;
}

.slice img {
  width: 26px;
  height: 26px;
  object-fit: contain;
}

@media (max-width: 425px) {
  .wrap {
    display: block;
  }
}

@media (prefers-reduced-motion: reduce) {
  .arc-fill {
    transition: none;
  }
}
</style>
