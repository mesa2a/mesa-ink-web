<template>
  <footer class="ufooter">
    <!-- 背景の飾り -->
    <span class="footer-shape footer-shape--a" aria-hidden="true"></span>
    <span class="footer-shape footer-shape--b" aria-hidden="true"></span>

    <div class="footer-inner">
      <div class="footer-brand">
        <!-- ロゴ（h1ではなくdiv） -->
        <nuxt-link to="/tech" aria-label="ITブログ トップページ" class="footer-logo">
          <img src="/logo_touka.webp" alt="めされよ！ロゴ" width="212" height="48" loading="lazy">
        </nuxt-link>
        <p class="footer-tagline">
          IT用語、もう怖くない。<br>
          キャラクターの会話で読む、やさしいIT用語解説。
        </p>
        <a
          href="https://x.com/mesa2a"
          class="footer-x"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="X（Twitter）で@mesa2aをフォロー"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          @mesa2a
        </a>
      </div>

      <!-- フッターナビゲーション -->
      <nav aria-label="フッターナビゲーション" class="footer-nav">
        <div class="footer-column">
          <p class="footer-column__title">連載</p>
          <ul>
            <li v-for="link in seriesLinks" :key="link.segment">
              <nuxt-link :to="link.path" class="footer-link" data-vt-title>{{ link.label }}</nuxt-link>
            </li>
          </ul>
        </div>
        <div class="footer-column">
          <p class="footer-column__title">サイト</p>
          <ul>
            <li><nuxt-link to="/" class="footer-link" data-vt-title>総合トップ（入口）</nuxt-link></li>
            <li><nuxt-link to="/about" class="footer-link" data-vt-title>このサイトについて</nuxt-link></li>
            <li><nuxt-link to="/article" class="footer-link" data-vt-title>連載一覧</nuxt-link></li>
            <li><nuxt-link to="/ro" class="footer-link" data-vt-title>RO攻略・ツール</nuxt-link></li>
            <li><nuxt-link to="/search" class="footer-link" data-vt-title>記事検索</nuxt-link></li>
            <li><nuxt-link to="/privacy" class="footer-link" data-vt-title>プライバシー</nuxt-link></li>
          </ul>
        </div>
      </nav>
    </div>

    <!-- 著作権情報 -->
    <p class="footer-copy">© {{ currentYear }} めされよ！</p>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { labelMap, seriesOrder, seriesPathMap } from '~/utils/courseTitle'

// 連載の並びと名前は utils/courseTitle.js が唯一の置き場
const seriesLinks = seriesOrder.map((segment) => ({
  segment,
  path: seriesPathMap[segment],
  label: labelMap[segment],
}))

const currentYear = computed(() => new Date().getFullYear())
</script>

<style lang="scss">
.ufooter {
  position: relative;
  display: block;
  overflow: hidden;
  isolation: isolate;
  background: var(--gradient-brand);
  color: #fff;
}

/* 背景に大きな円を2つ、うっすら置く */
.footer-shape {
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  pointer-events: none;
}

.footer-shape--a {
  right: -6rem;
  top: -8rem;
  width: 22rem;
  height: 22rem;
  background: rgba(255, 255, 255, 0.1);
}

.footer-shape--b {
  left: 38%;
  bottom: -7rem;
  width: 12rem;
  height: 12rem;
  border: 1.5rem solid rgba(255, 255, 255, 0.08);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2.5rem 4rem;
  max-width: 64rem;
  margin: 0 auto;
  padding: 3.5rem 1.25rem 2.5rem;
}

.footer-brand {
  max-width: 24rem;
}

.footer-logo {
  display: inline-block;
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);

  img {
    display: block;
    width: auto;
    height: 3rem;
  }

  &:hover {
    transform: rotate(-3deg) scale(1.05);
  }
}

.footer-tagline {
  margin: 1.1rem 0 1.25rem;
  font-size: 0.92rem;
  font-weight: 500;
  line-height: 1.9;
}

.footer-x {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding: 0.35rem 1rem;
  border: 1.5px solid rgba(255, 255, 255, 0.6);
  border-radius: 9999px;
  color: #fff;
  font-size: 0.85rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.25s ease, color 0.25s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);

  svg {
    width: 0.95rem;
    height: 0.95rem;
  }

  &:hover {
    background: #fff;
    color: var(--color-primary-dark);
    transform: translateY(-2px);
  }
}

.footer-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem 4rem;
}

.footer-column ul {
  display: grid;
  gap: 0.7rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer-column__title {
  margin: 0 0 1rem;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  opacity: 0.75;
}

/* リンクは、乗せると下線が左から伸びる */
.footer-link {
  position: relative;
  display: inline-block;
  color: #fff;
  font-size: 0.95rem;
  font-weight: 700;
  text-decoration: none;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: -3px;
    height: 2px;
    border-radius: 2px;
    background: #fff;
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
  }

  &:hover::after,
  &:focus-visible::after {
    transform: scaleX(1);
  }
}

.footer-copy {
  margin: 0;
  padding: 1.1rem 1.25rem 1.4rem;
  border-top: 1px solid rgba(255, 255, 255, 0.22);
  font-size: 0.8rem;
  font-weight: 500;
  text-align: center;
}

@media (max-width: 640px) {
  .footer-inner {
    padding: 2.5rem 1.25rem 2rem;
  }

  .footer-nav {
    gap: 2rem 3rem;
  }
}
</style>
