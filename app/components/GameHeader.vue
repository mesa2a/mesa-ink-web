<!-- GameHeader.vue -->
<template>
  <div class="text-gray-600 body-font head min-h-[60px]">
    <div class="game-header-inner max-w-7xl mx-auto flex m-0 flex-row items-center justify-between h-[60px]">
      <!-- Logo -->
      <nuxt-link to="/ro" aria-label="めされよ！ーらぐなろくー トップ" class="flex items-center text-gray-900 mb-0 gap-2">
        <img src="/logo.webp" alt="めされよ！ーらぐなろくー ロゴ" class="logo-img" width="144" height="36" />
        <img src="/logo2.webp" alt="サブロゴ" class="logo-img" width="144" height="36" />
      </nuxt-link>

      <!-- Navigation -->
      <nav class="header-nav" aria-label="メインメニュー">
        <nuxt-link to="/ro/tool" class="header-nav-link"><Wrench :size="16" /> ツール</nuxt-link>
        <nuxt-link to="/ro#article-index" class="header-nav-link"><Newspaper :size="16" /> 記事一覧</nuxt-link>
        <nuxt-link to="/tech" class="header-nav-link"><BookOpen :size="16" /> ITブログ</nuxt-link>
        <nuxt-link to="/" class="header-nav-link"><Compass :size="16" /> 総合入口</nuxt-link>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BookOpen, Compass, Newspaper, Wrench } from 'lucide-vue-next'
</script>

<style lang="scss" scoped>
.head {
  position: fixed !important;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-header) !important;
  background-color: #fff6ef;
  border-bottom: 2px dotted #ffd9e2;
  padding-top: var(--safe-area-top);
}

.game-header-inner {
  padding-left: max(1rem, var(--safe-area-left));
  padding-right: max(1rem, var(--safe-area-right));
}

.logo-img {
  height: 36px;
  width: auto;

  @media (max-width: 640px) {
    height: 28px;
  }
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-left: auto;

  @media (max-width: 768px), (pointer: coarse) and (max-width: 1024px) and (min-height: 501px) {
    display: none;
  }
}

.header-nav-link {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.4rem 0.85rem;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--color-primary);
  text-decoration: none;
  border-radius: 999px;
  transition: color 0.2s, background-color 0.2s;

  &:hover {
    color: var(--color-primary);
    background-color: rgba(224, 109, 138, 0.12);
  }

  &.router-link-exact-active {
    color: #fff;
    background-color: var(--color-primary);
  }

  @media (max-width: 640px) {
    font-size: 0.8rem;
    padding: 0.35rem 0.6rem;
  }
}

@media (any-pointer: coarse) {
  .header-nav-link {
    min-height: 2.75rem;
  }
}

@media (pointer: coarse) and (max-width: 1024px) and (max-height: 500px) and (orientation: landscape) {
  .header-nav {
    display: flex;
  }

  .logo-img + .logo-img {
    display: none;
  }

  .header-nav-link {
    padding-inline: 0.65rem;
  }
}
</style>
