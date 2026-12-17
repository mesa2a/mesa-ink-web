<!-- pages/tool/index.vue -->
<template>
  <div class="tool-top-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb current="ツール一覧" />
    </div>
    <div class="tool-hero">
      <h1 class="tool-hero-title">ツール一覧</h1>
      <p class="tool-hero-desc">
        <span>ラグナロクオンラインの攻略に役立つ</span>
        <span>ツール・ガイドをまとめています</span>
      </p>
      <NuxtLink to="/ro/tool/updates" class="tool-updates-link">更新履歴を見る</NuxtLink>
    </div>

    <div class="tool-list-wrap">
      <div class="tool-grid">
        <NuxtLink
          v-for="tool in publicTools"
          :key="tool.path"
          :to="tool.path"
          class="tool-card"
        >
          <div class="tool-card-body">
            <div class="tool-card-head">
              <h2 class="tool-card-title">{{ tool.title }}</h2>
            </div>
            <p class="tool-card-desc">{{ tool.description }}</p>
            <div class="tool-card-footer">
              <span class="tool-card-action">開く <ArrowRight :size="15" /></span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ArrowRight } from 'lucide-vue-next'
import toolCatalog from '~/data/tool-catalog.json'

const runtimeConfig = useRuntimeConfig()
const publicTools = toolCatalog.filter(tool => tool.public || runtimeConfig.public.isDev)

definePageMeta({
  layout: 'game',
  viewTransition: 'always'
})

useGameMeta({
  title: 'ツール一覧',
  description: 'ラグナロクオンラインの攻略に役立つツール・ガイドをまとめています',
  path: '/ro/tool',
})
</script>

<style lang="scss" scoped>
.tool-top-page {
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: clip;
  background:
    radial-gradient(circle at 18% 18%, rgba(224, 109, 138, 0.08) 0 0.08rem, transparent 0.09rem),
    radial-gradient(circle at 82% 36%, rgba(246, 168, 192, 0.07) 0 0.08rem, transparent 0.09rem),
    var(--color-background-light);
  background-size: 2.8rem 2.8rem, 3.4rem 3.4rem, auto;
}

.breadcrumb-wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1rem;

  @media (min-width: 1024px) {
    padding: 0 1.25rem;
  }
}

.tool-hero {
  padding: 1rem 1rem 2.35rem;
  text-align: center;
  animation: toolFadeUp 0.45s ease-out both;

  @media (max-width: 768px) {
    padding: 0.5rem 1rem 0.85rem;
  }
}

.tool-hero-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-primary);
  margin-bottom: 0.75rem;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  letter-spacing: 0;
  text-shadow:
    0 1px 0 rgba(255, 255, 255, 0.9),
    0 5px 16px rgba(224, 109, 138, 0.16);

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
}

.tool-hero-desc {
  color: var(--color-text-light);
  font-size: 1rem;
  line-height: 1.8;
  margin: 0 auto;
  max-width: 36rem;
  overflow-wrap: anywhere;

  span {
    display: inline-block;
  }
}

.tool-list-wrap {
  box-sizing: border-box;
  width: min(100%, 1200px);
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem 4.5rem;

  @media (max-width: 768px) {
    width: 100%;
    max-width: 100vw;
    padding: 0 0.65rem 2.5rem;
    overflow-x: hidden;
  }
}

.tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: 1.35rem;
  min-width: 0;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.2rem;
    width: 100%;
  }
}

.tool-card {
  display: flex;
  flex-direction: column;
  position: relative;
  min-width: 0;
  min-height: 12.5rem;
  padding: 1.35rem 1.35rem 1.15rem;
  background:
    radial-gradient(circle at 1.1rem 1.1rem, rgba(224, 109, 138, 0.055) 0 0.08rem, transparent 0.09rem),
    linear-gradient(180deg, #fffefa 0%, #fff8ee 100%);
  border: 1px solid rgba(224, 109, 138, 0.14);
  border-radius: 6px;
  overflow: hidden;
  text-decoration: none;
  color: var(--color-text);
  isolation: isolate;
  animation: toolCardIn 0.45s ease-out both;
  transition:
    border-color 0.22s ease,
    box-shadow 0.22s ease,
    transform 0.2s ease,
    background 0.22s ease;
  box-shadow:
    0 10px 20px rgba(116, 95, 104, 0.1),
    0 1px 0 rgba(255, 255, 255, 0.82) inset;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: 1px solid rgba(255, 255, 255, 0.62);
    pointer-events: none;
  }

  &::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 0.26rem;
    background: linear-gradient(90deg, rgba(224, 109, 138, 0.46), rgba(246, 168, 192, 0.26));
    opacity: 0.78;
    transition: opacity 0.2s ease;
    pointer-events: none;
  }

  &:nth-child(3n + 1) {
    animation-delay: 0.04s;
  }

  &:nth-child(3n + 2) {
    animation-delay: 0.1s;
  }

  &:nth-child(3n) {
    animation-delay: 0.16s;
  }

  &:hover {
    border-color: rgba(224, 109, 138, 0.24);
    background:
      radial-gradient(circle at 1.1rem 1.1rem, rgba(224, 109, 138, 0.075) 0 0.08rem, transparent 0.09rem),
      linear-gradient(180deg, #ffffff 0%, #fff6ec 100%);
    box-shadow:
      0 16px 30px rgba(116, 95, 104, 0.16),
      0 7px 14px rgba(224, 109, 138, 0.08),
      0 1px 0 rgba(255, 255, 255, 0.84) inset;
    transform: translateY(-4px);
  }

  &:hover::before {
    opacity: 1;
  }

  &:hover .tool-card-action {
    color: #b94466;
  }

  &:hover .tool-card-action svg {
    transform: translateX(0.12rem);
  }

  &:active {
    transform: translateY(-1px) scale(0.992);
    transition-duration: 0.08s;
  }

  &:focus-visible {
    outline: 3px solid rgba(224, 109, 138, 0.38);
    outline-offset: 4px;
  }

  @media (max-width: 768px) {
    box-sizing: border-box;
    width: 100%;
    max-width: calc(100vw - 1.3rem);
    min-height: 8rem;
    padding: 1rem 1rem 0.9rem;
  }
}

.tool-updates-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.25rem;
  margin-top: 0.85rem;
  color: #b23b5c;
  font-size: 0.86rem;
  font-weight: 800;
  text-decoration: none;

  &:hover {
    color: #a83d5d;
    text-decoration: underline;
  }
}

.tool-card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.tool-card-head {
  display: flex;
  align-items: center;
  gap: 0.58rem;
  margin-bottom: 0.52rem;
}

.tool-card-title {
  min-width: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: #8b4258;
  margin: 0;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  letter-spacing: 0;
  overflow-wrap: anywhere;
  transition: color 0.2s ease;
}

.tool-card-desc {
  min-width: 0;
  font-size: 0.875rem;
  color: var(--color-text-light);
  line-height: 1.6;
  margin: 0 0 0.92rem;
  flex: 1;
  overflow-wrap: anywhere;
}

@media (max-width: 768px) {
  .tool-grid {
    gap: 0.75rem;
  }

  .tool-card-title {
    font-size: 1.02rem;
  }

  .tool-card-desc {
    margin-bottom: 0.65rem;
    font-size: 0.84rem;
    line-height: 1.55;
  }
}

.tool-card-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: auto;
}

.tool-card-action {
  display: inline-flex;
  align-items: center;
  gap: 0.12rem;
  color: #b23b5c;
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  transition: color 0.2s ease;

  svg {
    transition: transform 0.2s ease;
  }
}

@keyframes toolFadeUp {
  from {
    opacity: 0;
    transform: translateY(0.45rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes toolCardIn {
  from {
    opacity: 0;
    transform: translateY(0.8rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (hover: none) {
  .tool-card::after {
    opacity: 0.55;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tool-hero,
  .tool-card {
    animation: none;
  }

  .tool-card,
  .tool-card::before,
  .tool-card::after {
    transition: none;
  }
}
</style>
