<!-- components/MobileFixedMenu.vue -->
<template>
  <div class="wrap" :class="{ 'game-mode': gameMode }">
    <div class="relative w-full h-full">
    <nav aria-label="モバイルメニュー">
      <ul class='tip ctrl game-menu'>
        <li class='slice slice-top'>
          <button type="button" @click="scrollToTop"><span><ArrowUp :size="18" :stroke-width="2" aria-hidden="true" />上へ</span></button>
        </li>
        <li class='slice slice-tools'>
          <NuxtLink v-if="hasPublicTools" to="/ro/tool"><span><Wrench :size="18" :stroke-width="2" aria-hidden="true" />ツール</span></NuxtLink>
          <NuxtLink v-else to="/tech"><span><BookOpen :size="18" :stroke-width="2" aria-hidden="true" />IT</span></NuxtLink>
        </li>
        <li class='slice slice-latest'>
          <NuxtLink :to="latestArticlePath" prefetch-on="visibility"><span><Sparkles :size="18" :stroke-width="2" aria-hidden="true" />新着</span></NuxtLink>
        </li>
        <li class='slice slice-home'>
          <NuxtLink to="/ro"><span><Home :size="18" :stroke-width="2" aria-hidden="true" />ホーム</span></NuxtLink>
        </li>
        <li class='slice slice-articles'>
          <NuxtLink to="/ro#article-index"><span><Newspaper :size="18" :stroke-width="2" aria-hidden="true" />記事</span></NuxtLink>
        </li>
      </ul>
    </nav>
  </div>
</div>

</template>

<script setup lang="ts">
import { ArrowUp, BookOpen, Home, Newspaper, Sparkles, Wrench } from 'lucide-vue-next'
import toolCatalog from '~/data/tool-catalog.json'
import { hasPublicToolsInCatalog } from '~/utils/toolVisibility'

const hasPublicTools = hasPublicToolsInCatalog(toolCatalog)

const props = defineProps({
  gameMode: {
    type: Boolean,
    default: false
  },
  latestArticlePath: {
    type: String,
    default: '/ro'
  }
})

const latestArticlePath = computed(() => props.latestArticlePath || '/ro')

const scrollToTop = () => {
  const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  window.scrollTo({ top: 0, behavior })
}
</script>
<style scoped>
.wrap {
  display: none;
  position: fixed;
  /* iOS のホームインジケータ領域に重ならないよう safe-area 分を加算 */
  bottom: calc(20px + env(safe-area-inset-bottom));
  left: 0;
  right: 0;
  width: 100%;
  max-width: 100vw;
  height: 125px;
  overflow: hidden;
  z-index: var(--z-mobile-menu);
  pointer-events: none;
  contain: layout paint;
}

.wrap > .relative,
.wrap nav,
.wrap ul,
.wrap li {
  pointer-events: none;
}

.wrap > .relative {
  overflow: hidden;
  contain: layout paint;
}

@media (max-width: 768px), (pointer: coarse) and (max-width: 1024px) and (min-height: 501px) {
  .wrap {
    display: block;
  }
}

@media (pointer: coarse) and (max-height: 500px) and (orientation: landscape) {
  .wrap {
    display: none;
  }
}

.ctrl {
  position: absolute;
  bottom: 10%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 1rem;
}

.ctrl a,
.ctrl button {
  appearance: none;
  -webkit-appearance: none;
  pointer-events: auto;
  opacity: 0.97;
  background: transparent;
  color: #6b2629;
  text-align: center;
  text-decoration: none;
  border: none;
  cursor: pointer;
  font: inherit;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.tip {
  z-index: 1;
  width: 450px;
  height: 450px;
  list-style: none;
  overflow: hidden;
  filter: drop-shadow(0 -3px 10px rgba(74, 54, 33, 0.22)) drop-shadow(0 -1px 2px rgba(122, 92, 72, 0.18));
}

.tip:before,
.tip:after {
  position: absolute;
  top: 79.25%;
  width: .56em;
  height: 11%;
  opacity: .98;
  content: '';
  background-color: rgba(250, 244, 234, 0.98);
}

.tip:before {
  left: 21.2%;
  border-radius: .5em 0 0 .5em;
  transform: rotate(37.5deg);
  border-right: 1px solid rgba(122, 92, 72, 0.28);
}

.tip:after {
  right: 20.9%;
  border-radius: 0 .5em .5em 0;
  transform: rotate(322.6deg);
  border-left: 1px solid rgba(122, 92, 72, 0.28);
}

.slice {
  overflow: hidden;
  position: absolute;
  width: 50%;
  height: 50%;
  transform-origin: 100% 100%;
}

.slice-top {
  transform: rotate(157.56deg) skewY(75deg);
}

.slice-tools {
  transform: rotate(172.53deg) skewY(75deg);
}

.slice-latest {
  transform: rotate(187.5deg) skewY(75deg);
}

.slice-home {
  transform: rotate(202.47deg) skewY(75deg);
}

.slice-articles {
  transform: rotate(217.44deg) skewY(75deg);
}

.slice:after {
  position: absolute;
  top: 38%;
  left: 28%;
  width: 136%;
  height: 136%;
  border-radius: 50%;
  transform: skewY(-75deg);
  content: '';
}

.slice a,
.slice button {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  width: 200%;
  height: 200%;
  padding-top: 4px;
  border-radius: 50%;
  border: 1px solid rgba(122, 92, 72, 0.28);
  transform: skewY(-75deg) rotate(-7.5deg);
  background:
    linear-gradient(75deg, transparent 50%, rgba(122, 92, 72, 0.16) 51.5%, transparent 53%) no-repeat 36.5% 0,
    linear-gradient(-75deg, transparent 50%, rgba(122, 92, 72, 0.16) 51.5%, transparent 53%) no-repeat 63.5% 0,
    radial-gradient(
      transparent 54.4%,
      rgba(122, 92, 72, 0.32) 54.6% 55.1%,
      rgba(250, 244, 234, 0.98) 55.3%
    );
  background-size: 15% 15%, 15% 15%, cover;
  line-height: 1.25;
}

span {
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transform: rotate(180deg);
  font-size: 0.67rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #6b2629;

  img{
    width: 28px;
    height: 28px;
  }
}

.slice a:active span,
.slice button:active span,
.slice a.router-link-exact-active span {
  color: var(--color-primary, #b94466);
}

/* 無効状態のスタイル */
span.disabled {
  opacity: 0.4;
}

@media (max-width: 480px) {
  .tip {
    width: calc(100vw - 1rem);
    height: calc(100vw - 1rem);
  }
}

</style>
