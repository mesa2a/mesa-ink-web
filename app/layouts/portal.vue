<!-- layouts/portal.vue -->
<template>
  <div class="wrapper portal-wrapper">
    <a class="portal-skip-link" href="#main-content">本文へスキップ</a>
    <div class="flex min-h-screen flex-col">
      <header class="portal-header">
        <div class="portal-header__inner">
          <NuxtLink to="/" aria-label="めされよ！総合トップ" class="portal-brand">
            <img src="/logo.webp" alt="めされよ！ロゴ" class="portal-brand__logo" width="180" height="40" />
          </NuxtLink>
          <nav aria-label="ポータルメニュー" class="portal-nav">
            <NuxtLink to="/tech" class="portal-nav__link portal-nav__link--tech">
              <BookOpen :size="16" aria-hidden="true" />
              <span>ITブログ</span>
            </NuxtLink>
            <NuxtLink to="/ro" class="portal-nav__link portal-nav__link--ro">
              <Swords :size="16" aria-hidden="true" />
              <span>らぐなろく</span>
            </NuxtLink>
          </nav>
        </div>
      </header>

      <main id="main-content" class="portal-main flex-1" tabindex="-1">
        <slot />
      </main>

      <footer class="portal-footer">
        <div class="portal-footer__inner">
          <div class="portal-footer__brand">
            <NuxtLink to="/" class="portal-footer__logo-link" aria-label="めされよ！総合トップ">
              <img src="/logo_touka.webp" alt="めされよ！ロゴ" width="150" height="34" loading="lazy" />
            </NuxtLink>
            <p class="portal-footer__copy">© {{ currentYear }} めされよ！</p>
          </div>

          <nav class="portal-footer__nav" aria-label="サイト案内">
            <NuxtLink to="/tech" class="portal-footer__link">ITブログ</NuxtLink>
            <NuxtLink to="/ro" class="portal-footer__link">らぐなろく</NuxtLink>
            <NuxtLink to="/about" class="portal-footer__link">ITサイトについて</NuxtLink>
            <NuxtLink to="/ro/about" class="portal-footer__link">ROサイトについて</NuxtLink>
            <NuxtLink to="/privacy" class="portal-footer__link">プライバシー</NuxtLink>
          </nav>

          <div class="portal-footer__social">
            <a
              href="https://x.com/mesa2a"
              target="_blank"
              rel="noopener noreferrer"
              class="portal-footer__x"
            >
              X: @mesa2a（IT）
            </a>
            <a
              href="https://x.com/kado_mesa"
              target="_blank"
              rel="noopener noreferrer"
              class="portal-footer__x"
            >
              X: @kado_mesa（RO）
            </a>
          </div>
        </div>
      </footer>

      <ScrollTopButton />
    </div>
  </div>
</template>

<script setup lang="ts">
import { BookOpen, Swords } from 'lucide-vue-next'
import { serializeJsonLd } from '~/utils/jsonLd'

const currentYear = new Date().getFullYear()

const portalStructuredData = serializeJsonLd({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'めされよ！',
  url: 'https://mesa.ink',
  description: '初心者向けのやさしいIT用語解説ブログと、ラグナロクオンライン攻略・自作ツールの総合トップページです。',
})

useHead({
  htmlAttrs: {
    lang: 'ja',
  },
  script: [
    {
      type: 'application/ld+json',
      innerHTML: portalStructuredData,
    },
  ],
})
</script>

<style scoped lang="scss">
.portal-wrapper {
  background:
    radial-gradient(circle at 12% 10%, rgba(255, 212, 81, 0.14) 0, transparent 34%),
    radial-gradient(circle at 88% 12%, rgba(244, 124, 158, 0.15) 0, transparent 36%),
    var(--color-background-light);
  color: var(--color-text);
  min-height: 100vh;
}

.portal-skip-link {
  position: fixed;
  top: 0.5rem;
  left: 0.5rem;
  z-index: 1000001;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-primary-dark);
  font-weight: 700;
  text-decoration: none;
  transform: translateY(-150%);
  transition: transform var(--motion-quick) var(--motion-ease);

  &:focus {
    transform: translateY(0);
  }
}

.portal-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(255, 250, 247, 0.92);
  border-bottom: 1px solid var(--tone-pink-line);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.portal-header__inner {
  max-width: 72rem;
  margin: 0 auto;
  padding: 0.65rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.portal-brand {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
}

.portal-brand__logo {
  height: 40px;
  width: auto;
  display: block;
}

.portal-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.portal-nav__link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2.5rem;
  padding: 0.45rem 0.95rem;
  border-radius: var(--radius-pill);
  font-size: 0.875rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color var(--motion-quick) var(--motion-ease),
              color var(--motion-quick) var(--motion-ease),
              transform var(--motion-quick) var(--motion-ease);

  &--tech {
    color: var(--color-primary-dark);
    background: rgba(225, 29, 72, 0.08);

    &:hover {
      background: var(--color-primary);
      color: #fff;
      transform: translateY(-1px);
    }
  }

  &--ro {
    color: #8b4258;
    background: rgba(246, 168, 192, 0.22);

    &:hover {
      background: #b94466;
      color: #fff;
      transform: translateY(-1px);
    }
  }
}

.portal-main:focus {
  outline: none;
}

.portal-footer {
  margin-top: auto;
  background: var(--gradient-brand);
  color: #fff;
}

.portal-footer__inner {
  max-width: 72rem;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem 2rem;
}

.portal-footer__brand {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  flex-wrap: wrap;
}

.portal-footer__logo-link img {
  height: 32px;
  width: auto;
  display: block;
}

.portal-footer__copy {
  font-size: 0.82rem;
  opacity: 0.9;
  margin: 0;
}

.portal-footer__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.15rem;
}

.portal-footer__link {
  color: #fff;
  font-size: 0.85rem;
  font-weight: 700;
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: border-color var(--motion-quick) ease;

  &:hover {
    border-bottom-color: #fff;
  }
}

.portal-footer__social {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.portal-footer__x {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.55);
  border-radius: var(--radius-pill);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color var(--motion-quick) ease, color var(--motion-quick) ease;

  &:hover {
    background: #fff;
    color: var(--color-primary-dark);
  }
}

@media (max-width: 640px) {
  .portal-header__inner {
    padding: 0.55rem 1rem;
  }

  .portal-brand__logo {
    height: 34px;
  }

  .portal-nav__link {
    padding: 0.4rem 0.75rem;
    font-size: 0.8rem;
  }

  .portal-footer__inner {
    padding: 1.75rem 1rem;
  }
}
</style>
