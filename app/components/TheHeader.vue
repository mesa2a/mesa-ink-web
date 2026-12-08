<template>
  <div class="text-gray-600 body-font head min-h-[60px]" :class="{ 'is-scrolled': isScrolled }">
    <div class="max-w-7xl mx-auto flex m-0 px-4 md:px-5 md:py-4 flex-row items-center justify-between h-[60px]">
      <nuxt-link to="/tech" aria-label="ITブログ トップページ" class="flex text-gray-900 mb-0">
        <div class="text-xl" data-vt-title>
          <nuxt-img src="/logo.webp" alt="めされよ！ロゴ" class="h-12 sm:h-12" width="212" height="48" />
        </div>
      </nuxt-link>

      <div class="hamburger-container flex md:hidden items-center ml-auto pr-2">
        <button
          @click="isMenuOpen = !isMenuOpen"
          @keydown.escape="isMenuOpen = false"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-nav-menu"
          :aria-label="isMenuOpen ? 'メニューを閉じる' : 'メニューを開く'"
          class="text-gray-600 p-2 -mr-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="!isMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="hidden md:flex items-center gap-8 ml-auto">
        <nav class="flex flex-wrap items-center text-base justify-end">
          <nuxt-link
            v-for="link in seriesLinks"
            :key="link.segment"
            :to="link.path"
            class="mr-5 hover:text-gray-900"
            data-vt-title
          >{{ link.label }}</nuxt-link>
          <nuxt-link to="/ro" class="mr-5 hover:text-gray-900" data-vt-title>RO</nuxt-link>
          <nuxt-link to="/about" class="mr-5 hover:text-gray-900" data-vt-title>このサイトについて</nuxt-link>
          <nuxt-link to="/" class="mr-5 hover:text-gray-900" data-vt-title>総合入口</nuxt-link>

          <button
            type="button"
            aria-label="記事を検索"
            class="header-search-link"
            @click="openSearchOverlay"
          >
            <SearchIcon class="header-search-icon" aria-hidden="true" />
            <span class="header-search-label">検索</span>
          </button>
        </nav>
      </div>
    </div>

    <div
      v-show="isMenuOpen"
      id="mobile-nav-menu"
      ref="mobileNavRef"
      class="mobile-nav-container block md:hidden bg-white border-t"
      role="dialog"
      aria-modal="true"
      aria-label="モバイルメニュー"
    >
      <nav class="mobile-nav-menu" @click="isMenuOpen = false" aria-label="モバイルナビゲーション">
        <nuxt-link to="/about" class="mobile-nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <span data-vt-title>このサイトについて</span>
        </nuxt-link>

        <nuxt-link
          v-for="link in seriesLinks"
          :key="link.segment"
          :to="link.path"
          class="mobile-nav-item"
        >
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
          </svg>
          <span data-vt-title>{{ link.label }}</span>
        </nuxt-link>

        <nuxt-link to="/article" class="mobile-nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14-7H5m8 18H5"></path>
          </svg>
          <span>トピック一覧</span>
        </nuxt-link>

        <nuxt-link to="/ro" class="mobile-nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <span data-vt-title>RO</span>
        </nuxt-link>

        <nuxt-link to="/" class="mobile-nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h12a1 1 0 001-1V10"></path>
          </svg>
          <span data-vt-title>総合入口</span>
        </nuxt-link>

        <button type="button" class="mobile-nav-item mobile-nav-button" @click="openSearchOverlay">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <span>検索</span>
        </button>
      </nav>
    </div>

    <SearchOverlay v-model:open="isSearchOpen" />
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { SearchIcon } from 'lucide-vue-next'
import { labelMap } from '~/utils/courseTitle'

// 連載メニュー。名前は labelMap（utils/courseTitle.js）で一元管理する
const seriesLinks = [
  { path: '/article/it-term/',           segment: 'it-term' },
  { path: '/article/name-origin/',       segment: 'name-origin' },
  { path: '/article/security-incident/', segment: 'security-incident' },
  { path: '/motion/',                    segment: 'motion' },
].map((l) => ({ ...l, label: labelMap[l.segment] }))

const route = useRoute()
const isMenuOpen = ref(false)
const isSearchOpen = ref(false)
const mobileNavRef = ref(null)

const { activate, deactivate } = useFocusTrap()

// ページを少しでもスクロールしたら、ヘッダーに影を付けて本文から浮かせる
const isScrolled = ref(false)
const onScroll = () => {
  isScrolled.value = window.scrollY > 8
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})

const openSearchOverlay = () => {
  isMenuOpen.value = false
  isSearchOpen.value = true
}

watch(isMenuOpen, async (isOpen) => {
  if (isOpen) {
    await nextTick()
    if (mobileNavRef.value) {
      activate(mobileNavRef.value)
    }
  } else {
    deactivate()
  }
})
</script>

<style lang="scss" scoped>
.head {
  position: fixed !important;
  top: 0;
  left: 0;
  right: 0;
  z-index: 999999 !important;
  background: #fffaf7;
  border-bottom: 1px solid rgba(244, 124, 158, 0.2);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  transition: box-shadow 0.3s ease, border-color 0.3s ease;
  /* ページ遷移のあいだ、ヘッダーは自分の層で動かさない（app.vue の ::view-transition-group(site-header)） */
  view-transition-name: site-header;
}

.head.is-scrolled {
  box-shadow: var(--shadow-soft);
  border-bottom-color: transparent;
}

.header-search-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  height: 2.4rem;
  padding: 0 1rem 0 0.8rem;
  border: 0;
  border-radius: 9999px;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  background: rgba(244, 124, 158, 0.1);
  color: #9f1239;
  cursor: pointer;
  transition: color 0.24s ease, background 0.24s ease, transform 0.24s ease, box-shadow 0.24s ease;

  &:hover {
    color: #fff;
    background: #e11d48;
    transform: translateY(-2px) scale(1.04);
  }

  &:focus-visible {
    outline: 2px solid #e11d48;
    outline-offset: 2px;
  }
}

.header-search-icon {
  width: 1.25rem;
  height: 1.25rem;
  stroke-width: 2;
}

.mobile-nav-container {
  position: fixed !important;
  top: 60px;
  left: 0;
  right: 0;
  z-index: 999999 !important;
  background-color: var(--color-background-light);
}

.mobile-nav-menu {
  padding: 0.5rem 0;
  background: rgba(255, 250, 247, 0.98);
  position: relative;
  z-index: 999999 !important;
}

.mobile-nav-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  margin: 0.125rem 0.5rem;
  border-radius: 0.75rem;
  color: #374151;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  text-decoration: none;
  min-height: 3rem;

  &:hover {
    background: rgba(225, 29, 72, 0.08);
    color: #be185d;
    transform: translateX(0.2rem);
  }

  &.router-link-active {
    background: #e11d48;
    color: #fff;

    .nav-icon {
      color: #fff;
    }
  }
}

.mobile-nav-button {
  width: calc(100% - 1rem);
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
  text-align: left;
}

.nav-icon {
  width: 1.25rem;
  height: 1.25rem;
  margin-right: 0.75rem;
  color: #6b7280;
  transition: color 0.3s ease;
  flex-shrink: 0;
}

@media (max-width: 425px) {
  .hamburger-container {
    display: none !important;
  }

  .mobile-nav-container {
    display: none !important;
  }
}

@media (min-width: 426px) and (max-width: 427px) {
  .mobile-nav-item {
    padding: 0.625rem 0.75rem;
    margin: 0.0625rem 0.25rem;
    font-size: 0.9rem;
  }

  .nav-icon {
    width: 1.125rem;
    height: 1.125rem;
    margin-right: 0.625rem;
  }
}

.mobile-nav-item:hover .nav-icon {
  color: #be185d;
}

@media (max-width: 767px) {
  .mobile-nav-menu {
    max-height: calc(100vh - 60px);
    overflow-y: auto;
  }

  button {
    flex-shrink: 0;
  }
}

@media (min-width: 768px) {
  nav {
    flex-wrap: nowrap;
  }

  nav > a {
    position: relative;
    white-space: nowrap;
    padding: 0.55rem 0.75rem;
    color: #5a4a51;
    font-weight: 700;
    letter-spacing: 0.04em;
    transition: color 0.24s ease, transform 0.24s ease;
  }

  nav > a:hover {
    color: #be123c;
    transform: translateY(-1px);
  }

  nav > a.router-link-active {
    color: #9f1239;
  }
}
</style>
