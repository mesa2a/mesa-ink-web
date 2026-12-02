<!-- components/ScrollTopButton.vue -->
<template>
    <transition name="fade">
      <button
        v-show="show"
        @click="scrollToTop"
        class="scroll-top-button fixed z-50 rounded-full p-3 text-white transition-all hover:bg-secondary focus:outline-none"
        aria-label="ページトップへ戻る"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 10l7-7m0 0l7 7m-7-7v18"
          />
        </svg>
      </button>
    </transition>
  </template>
  
  <script setup>
  const show = ref(false)
  let scrollFrame = 0

  onMounted(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
    if (scrollFrame) cancelAnimationFrame(scrollFrame)
  })

  const handleScroll = () => {
    if (scrollFrame) return
    scrollFrame = requestAnimationFrame(() => {
      show.value = window.scrollY > 200
      scrollFrame = 0
    })
  }

  const scrollToTop = () => {
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    window.scrollTo({ top: 0, behavior })
  }
  </script>
  
  <style scoped>
  .scroll-top-button {
    /* デスクトップのデフォルト位置 */
    bottom: 1.5rem; /* 24px */
    right: 1.5rem; /* 24px */
    background: var(--gradient-brand);
    box-shadow: 0 12px 24px -10px rgba(190, 18, 60, 0.7);
  }

  .scroll-top-button:hover {
    filter: brightness(1.08);
    transform: translateY(-3px);
  }
  
  /* モバイル表示時の位置 */
  @media (max-width: 768px) {
    .scroll-top-button {
      bottom: 0.5rem; /* MobileFixedMenuの上に配置 */
      right: 0.75rem;
      z-index: 10000; /* MobileFixedMenuのz-index: 9999より上 */
    }
  }
  
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.3s, transform 0.3s;
  }
  
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
    transform: translateY(10px);
  }
  </style>