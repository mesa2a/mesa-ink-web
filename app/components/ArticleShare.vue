<!-- components/ArticleShare.vue -->
<!-- 記事の終わりのシェア。X・LINE・URLコピー -->
<template>
  <div class="article-share">
    <p class="article-share__label">役に立ったら、だれかに教えてあげてください</p>
    <div class="article-share__links">
      <a
        class="article-share__link article-share__link--x"
        :href="xUrl"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="この記事をXでシェア"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        <span>ポスト</span>
      </a>
      <a
        class="article-share__link article-share__link--line"
        :href="lineUrl"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="この記事をLINEで送る"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3C6.48 3 2 6.64 2 11.12c0 4.01 3.56 7.37 8.37 8.01.33.07.77.21.88.49.1.25.07.65.03.9l-.14.86c-.04.25-.2.99.87.54s5.79-3.41 7.9-5.84C21.37 14.5 22 12.9 22 11.12 22 6.64 17.52 3 12 3zM8.3 13.6H6.4a.4.4 0 0 1-.4-.4V9.3a.4.4 0 0 1 .8 0v3.5h1.5a.4.4 0 0 1 0 .8zm1.6-.4a.4.4 0 0 1-.8 0V9.3a.4.4 0 0 1 .8 0zm4.4 0a.4.4 0 0 1-.72.24l-1.98-2.7v2.46a.4.4 0 0 1-.8 0V9.3a.4.4 0 0 1 .72-.24l1.98 2.7V9.3a.4.4 0 0 1 .8 0zm3.3-2.35a.4.4 0 0 1 0 .8h-1.5v.75h1.5a.4.4 0 0 1 0 .8h-1.9a.4.4 0 0 1-.4-.4V9.3c0-.22.18-.4.4-.4h1.9a.4.4 0 0 1 0 .8h-1.5v.75z" />
        </svg>
        <span>LINEで送る</span>
      </a>
      <button
        type="button"
        class="article-share__link article-share__link--copy"
        :class="{ 'is-copied': copied }"
        aria-label="この記事のURLをコピー"
        @click="copy"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path v-if="copied" d="M5 13l4 4L19 7" />
          <path v-else d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        <span>{{ copied ? 'コピーしました' : 'URLをコピー' }}</span>
      </button>
    </div>
    <p class="sr-only" role="status" aria-live="polite">{{ copied ? 'URLをコピーしました' : '' }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps<{ title: string; url: string }>()

const xUrl = computed(
  () =>
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${props.title} | めされよ！`)}&url=${encodeURIComponent(props.url)}`
)
const lineUrl = computed(() => `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(props.url)}`)

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.url)
    copied.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    // クリップボードが使えない環境では何もしない
  }
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style scoped>
.article-share {
  margin: 3rem 0 0;
  padding: 1.5rem;
  background: var(--color-surface);
  border: 1px solid var(--tone-line);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-soft);
  text-align: center;
}

.article-share__label {
  margin: 0 0 1rem;
  color: var(--color-text);
  font-size: 0.95rem;
  font-weight: 700;
}

.article-share__links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
}

.article-share__link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0.5rem 1.2rem;
  border: 0;
  border-radius: var(--radius-pill);
  color: #fff;
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease, filter 0.2s ease;
}

.article-share__link svg {
  width: 1.1rem;
  height: 1.1rem;
}

.article-share__link:hover {
  filter: brightness(1.08);
  transform: translateY(-2px);
}

.article-share__link:active {
  transform: scale(0.96);
}

.article-share__link--x {
  background: #0f1419;
  box-shadow: 0 10px 20px -10px rgba(15, 20, 25, 0.7);
}

.article-share__link--line {
  background: #06a64a;
  box-shadow: 0 10px 20px -10px rgba(6, 166, 74, 0.7);
}

.article-share__link--copy {
  background: var(--color-surface);
  border: 1.5px solid var(--tone-pink-line-strong);
  color: var(--color-primary-dark);
}

.article-share__link--copy.is-copied {
  background: var(--color-success-dark);
  border-color: transparent;
  color: #fff;
}
</style>
