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
        <nuxt-link v-if="hasPublicTools" to="/ro/tool" class="header-nav-link"><Wrench :size="16" aria-hidden="true" /> ツール</nuxt-link>
        <nuxt-link to="/ro#article-index" class="header-nav-link"><Newspaper :size="16" aria-hidden="true" /> 記事一覧</nuxt-link>
        <span class="header-nav-divider" aria-hidden="true"></span>
        <nuxt-link to="/tech" class="header-nav-link header-nav-link--cross"><BookOpen :size="16" aria-hidden="true" /> ITブログ</nuxt-link>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BookOpen, Newspaper, Wrench } from 'lucide-vue-next'
import toolCatalog from '~/data/tool-catalog.json'
import { hasPublicToolsInCatalog } from '~/utils/toolVisibility'

const hasPublicTools = hasPublicToolsInCatalog(toolCatalog)
</script>

<style lang="scss" scoped>
.head {
  position: fixed !important;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-header) !important;
  background-color: #f9f4eb;
  background-image:
    var(--paper-grain),
    linear-gradient(180deg, #fcf9f2 0%, #f5eee2 100%);
  background-size: 220px 220px, auto;
  border-bottom: 1px solid rgba(116, 97, 73, 0.24);
  box-shadow:
    inset 0 -1px 0 rgba(255, 255, 255, 0.65),
    0 2px 4px rgba(80, 57, 36, 0.08),
    0 6px 16px -4px rgba(80, 57, 36, 0.08);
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
  gap: 0.45rem;
  margin-left: auto;

  @media (max-width: 768px), (pointer: coarse) and (max-width: 1024px) and (min-height: 501px) {
    display: none;
  }
}

.header-nav-divider {
  display: inline-block;
  width: 1px;
  height: 1.15rem;
  margin-inline: 0.2rem;
  background-color: rgba(116, 97, 73, 0.28);
  flex: 0 0 auto;
}

.header-nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.42rem 0.9rem;
  font-size: 0.85rem;
  font-weight: 700;
  color: #6b3341;
  text-decoration: none;
  border: 1px solid transparent;
  border-radius: 3px;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    color: var(--color-primary);
    background-color: rgba(132, 108, 82, 0.1);
    border-color: rgba(132, 108, 82, 0.2);
  }

  // 共通ヘッダーの選択色より、ROの背景に合わせた白文字を優先する。
  .header-nav &.router-link-exact-active {
    color: #fff;
    background-color: var(--color-primary);
    background-image:
      var(--paper-grain),
      linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(40, 16, 22, 0.1));
    border-color: rgba(107, 38, 52, 0.65);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.28),
      1px 2px 4px rgba(74, 54, 33, 0.18);
  }

  @media (max-width: 640px) {
    font-size: 0.8rem;
    padding: 0.35rem 0.6rem;
  }
}

.head .header-nav .header-nav-link {
  padding: 0.42rem 0.9rem;
  color: #6e3545;
  letter-spacing: 0.02em;

  &::after {
    display: none;
  }

  &:hover {
    color: var(--color-primary);
    background-color: rgba(132, 108, 82, 0.1);
    border-color: rgba(132, 108, 82, 0.2);
    transform: none;
  }

  &.router-link-exact-active {
    color: #fff;
    background-color: var(--color-primary);
    background-image:
      var(--paper-grain),
      linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(40, 16, 22, 0.1));
    border-color: rgba(107, 38, 52, 0.65);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.28),
      1px 2px 4px rgba(74, 54, 33, 0.18);
  }
}

.head .header-nav .header-nav-link--cross {
  color: #4f3a34;
  background-color: #ffffff;
  background-image: none;
  border-color: rgba(110, 86, 68, 0.42);
  border-bottom: 2px solid rgba(98, 74, 56, 0.52);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 2px 4px rgba(74, 54, 33, 0.1);

  &:hover {
    color: #6b2629;
    background-color: #fffafb;
    border-color: rgba(143, 53, 80, 0.58);
    border-bottom-color: rgba(125, 42, 66, 0.68);
    box-shadow:
      inset 0 1px 0 #ffffff,
      0 3px 7px rgba(74, 54, 33, 0.14);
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

  .header-nav-divider {
    display: none;
  }

  .logo-img + .logo-img {
    display: none;
  }

  .header-nav-link {
    padding-inline: 0.65rem;
  }
}
</style>
