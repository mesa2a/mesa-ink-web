<!-- GameFooter.vue -->
<template>
  <footer class="game-footer body-font">
    <div class="container mx-auto px-5 py-4 text-center">
      <p class="text-white text-sm">
        © {{ currentYear }} めされよ！ーらぐなろくー
        <a href="https://x.com/kado_mesa" rel="noopener noreferrer" class="text-white hover:text-rose-200 ml-1 transition-colors" target="_blank" aria-label="X（Twitter）で@kado_mesaをフォロー">@kado_mesa</a>
      </p>
      <nav class="footer-nav" aria-label="サイト情報">
        <NuxtLink to="/ro/about" class="footer-nav-link">このサイトについて</NuxtLink>
        <span class="footer-nav-sep" aria-hidden="true">・</span>
        <NuxtLink to="/tech" class="footer-nav-link">めされよ！（ITブログ）</NuxtLink>
        <span class="footer-nav-sep" aria-hidden="true">・</span>
        <NuxtLink to="/" class="footer-nav-link">総合トップ</NuxtLink>
      </nav>
      <div class="rights-notice">
        <p>当サイトはラグナロクオンラインの非公式ファンサイトです。ガンホー・Gravity 各社とは関係ありません。</p>
        <p>© Gravity Co., Ltd. & Lee MyoungJin(studio DTDS). All rights reserved.</p>
        <p>© GungHo Online Entertainment, Inc. All Rights Reserved.</p>
        <p>当コンテンツの再利用（再転載・配布など）は、禁止しています。</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
const currentYear = new Date().getFullYear()
</script>

<style lang="scss">
.game-footer {
  background-color: #ece3d4;
  background-image:
    var(--paper-grain),
    linear-gradient(180deg, #f1e9dc 0%, #e8decd 100%);
  background-size: 240px 240px, auto;
  border-top: 1px solid rgba(116, 97, 73, 0.26);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.6),
    0 -3px 10px rgba(80, 57, 36, 0.06);
  display: block;

  @media (max-width: 768px), (pointer: coarse) and (max-width: 1024px) and (min-height: 501px) {
    padding-bottom: var(--mobile-fixed-menu-clearance);
  }

  @media (max-width: 425px) {
    /* .wrapper が --mobile-nav-clearance(76px) を持つため重複ボトム余白を抑える */
    padding-bottom: calc(5rem + env(safe-area-inset-bottom));
  }
}

.footer-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.2rem 0.45rem;
  margin-top: 0.45rem;
}

.footer-nav-link {
  color: #7d364a;
  font-size: 0.8rem;
  text-decoration: underline;
  text-decoration-color: rgba(125, 54, 74, 0.45);
  text-underline-offset: 0.22em;
  transition: color 0.2s ease, text-decoration-color 0.2s ease;

  &:hover {
    color: #5e2234;
    text-decoration-color: currentColor;
  }

  &:focus-visible {
    outline: 2px solid rgba(158, 59, 87, 0.6);
    outline-offset: 2px;
  }
}

.footer-nav-sep {
  color: rgba(116, 97, 73, 0.55);
}

.rights-notice {
  margin-top: 0.55rem;
  padding-top: 0.55rem;
  border-top: 1px solid rgba(116, 97, 73, 0.2);

  p {
    color: #63534a;
    font-size: 0.75rem;
    line-height: 1.6;
    margin: 0;
  }
}

@media (max-width: 520px) {
  .game-footer .container {
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
  }

  .footer-nav {
    gap: 0.1rem 0.75rem;
    margin-top: 0.3rem;
  }

  .footer-nav-sep {
    display: none;
  }

  .footer-nav-link {
    font-size: 0.78rem;
    padding-inline: 0.25rem;
  }

  .rights-notice {
    margin-top: 0.45rem;
    padding-top: 0.45rem;

    p {
      font-size: 0.7rem;
      line-height: 1.48;
    }
  }
}

.game-footer .footer-link {
  color: white;
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: #f6a8c0;
  }
}

/* 奥付の落ち着いたインク配色 */
.game-footer .text-white {
  color: #5a3836 !important;
}
.game-footer a.text-white:hover {
  color: #8f3550 !important;
}

@media (any-pointer: coarse) {
  .footer-nav-link,
  .game-footer a.text-white {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
  }
}

</style>
