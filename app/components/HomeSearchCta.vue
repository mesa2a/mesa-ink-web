<!-- components/HomeSearchCta.vue -->
<!-- トップの締めくくり。知りたい言葉をそのまま入力して検索ページへ進む -->
<template>
  <section ref="rootRef" class="search-cta" :class="{ 'is-far': !isNear }" aria-labelledby="search-cta-heading">
    <span class="search-cta__ring search-cta__ring--a" aria-hidden="true"></span>
    <span class="search-cta__ring search-cta__ring--b" aria-hidden="true"></span>

    <div class="search-cta__inner" data-reveal>
      <div class="search-cta__faces" aria-hidden="true">
        <img src="/character-icons/yui2_normal.png" alt="" width="72" height="72" loading="lazy" />
        <img src="/character-icons/mesa_normal.png" alt="" width="72" height="72" loading="lazy" />
      </div>

      <p class="search-cta__en">SEARCH</p>
      <h2 id="search-cta-heading" class="search-cta__title">気になる言葉、<br class="sm:hidden">ありますか？</h2>

      <form class="search-cta__form" role="search" action="/search" method="get" @submit.prevent="submit">
        <label class="sr-only" for="search-cta-input">調べたい言葉</label>
        <SearchIcon class="search-cta__icon" aria-hidden="true" />
        <input
          id="search-cta-input"
          v-model="word"
          class="search-cta__input"
          type="search"
          name="q"
          placeholder="クラウド、Cookie、API…"
          autocomplete="off"
          enterkeyhint="search"
        />
        <button class="search-cta__button" type="submit">
          調べる
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
        </button>
      </form>

      <p class="search-cta__more">
        または
        <NuxtLink to="/article" class="search-cta__link">連載の一覧から選ぶ</NuxtLink>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { SearchIcon } from 'lucide-vue-next'

const word = ref('')

// 検索欄は、検索ページの入力欄へ形を変えてつながる。
// 画面から遠いときにつなぐと見えないところから飛んでいくので、近くにあるときだけつなぐ
const rootRef = ref<HTMLElement | null>(null)
const isNear = ref(false)
let nearObserver: IntersectionObserver | null = null

onMounted(() => {
  if (!rootRef.value || typeof IntersectionObserver === 'undefined') return
  nearObserver = new IntersectionObserver(([entry]) => {
    isNear.value = Boolean(entry?.isIntersecting)
  })
  nearObserver.observe(rootRef.value)
})

onBeforeUnmount(() => nearObserver?.disconnect())

// 空のままでは検索しない
const submit = () => {
  const q = word.value.trim()
  if (!q) return
  navigateTo({ path: '/search', query: { q } })
}
</script>

<style scoped>
.search-cta {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(4rem, 9vw, 7rem) 1rem;
  background:
    radial-gradient(60rem 30rem at 50% 120%, rgba(255, 212, 81, 0.35), transparent 60%),
    linear-gradient(180deg, var(--tone-page) 0%, #ffe9ee 100%);
  text-align: center;
}

/* 奥でゆっくり回る大きな輪 */
.search-cta__ring {
  position: absolute;
  z-index: -1;
  border: 3rem solid rgba(225, 29, 72, 0.07);
  border-radius: 50%;
  pointer-events: none;
}

.search-cta__ring--a {
  left: -9rem;
  top: -9rem;
  width: 26rem;
  height: 26rem;
}

.search-cta__ring--b {
  right: -7rem;
  bottom: -11rem;
  width: 30rem;
  height: 30rem;
  border-color: rgba(255, 185, 56, 0.16);
}

.search-cta__inner {
  max-width: 56rem;
  margin: 0 auto;
}

.search-cta__faces {
  display: flex;
  justify-content: center;
  margin-bottom: 1.25rem;
}

.search-cta__faces img {
  width: 4.5rem;
  height: 4.5rem;
  border: 4px solid #fff;
  border-radius: 50%;
  background: var(--tone-petal);
  box-shadow: var(--shadow-soft);
  object-fit: cover;
}

.search-cta__faces img + img {
  margin-left: -1rem;
}

.search-cta__en {
  margin: 0 0 0.6rem;
  color: var(--color-primary-dark);
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.3em;
}

.search-cta__title {
  margin: 0 0 2rem;
  color: var(--color-text);
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: clamp(2rem, 5.4vw, 3.5rem);
  font-weight: 800;
  line-height: 1.3;
}

/* 入力とボタンを1つの大きなピルにまとめる */
.search-cta__form {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  max-width: 42rem;
  margin: 0 auto;
  padding: 0.5rem 0.5rem 0.5rem 1.5rem;
  background: #fff;
  border: 2px solid transparent;
  border-radius: 9999px;
  box-shadow: var(--shadow-lift);
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
  view-transition-name: search-field;
}

.search-cta.is-far .search-cta__form {
  view-transition-name: none;
}

.search-cta__form:focus-within {
  border-color: var(--color-primary);
  box-shadow: 0 2px 6px rgba(84, 52, 58, 0.05), 0 28px 50px -16px rgba(190, 18, 60, 0.4);
  transform: translateY(-2px);
}

.search-cta__icon {
  flex-shrink: 0;
  width: 1.4rem;
  height: 1.4rem;
  color: var(--color-primary);
}

.search-cta__input {
  flex: 1;
  min-width: 0;
  padding: 0.75rem 0.5rem;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--color-text);
  font-family: inherit;
  font-size: 1.1rem;
}

.search-cta__input::placeholder {
  color: #a79aa0;
}

.search-cta__input::-webkit-search-cancel-button {
  display: none;
}

.search-cta__button {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
  padding: 0.9rem 1.6rem;
  border: 0;
  border-radius: 9999px;
  background: var(--gradient-brand);
  color: #fff;
  font-family: inherit;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.2s ease;
}

.search-cta__button svg {
  width: 1rem;
  height: 1rem;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.search-cta__button:hover {
  filter: brightness(1.08);
}

.search-cta__button:hover svg {
  transform: translateX(4px);
}

.search-cta__button:active {
  transform: scale(0.95);
}

.search-cta__more {
  margin: 1.5rem 0 0;
  color: var(--color-text-muted);
  font-size: 0.92rem;
}

.search-cta__link {
  margin-left: 0.4rem;
  color: var(--color-primary-dark);
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.3em;
  text-decoration-color: rgba(225, 29, 72, 0.3);
  transition: text-decoration-color 0.2s ease;
}

.search-cta__link:hover {
  text-decoration-color: currentColor;
}

@media (max-width: 480px) {
  .search-cta__form {
    padding-left: 1rem;
  }

  .search-cta__input {
    font-size: 1rem;
  }

  .search-cta__button {
    padding: 0.8rem 1.1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .search-cta__form,
  .search-cta__button {
    transform: none !important;
    transition: none !important;
  }
}
</style>
