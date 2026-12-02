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
  background-color: #fff2f5;
  border-top: 2px dotted #ffd9e2;
  display: block;

  @media (max-width: 768px), (pointer: coarse) and (max-width: 1024px) and (min-height: 501px) {
    padding-bottom: var(--mobile-fixed-menu-clearance);
  }
}

.footer-nav {
  margin-top: 0.5rem;
}

.footer-nav-link {
  color: #b94466;
  font-size: 0.8rem;
  text-decoration: underline;
  transition: color 0.2s ease;

  &:hover {
    color: #9c3355;
  }

  &:focus-visible {
    outline: 2px solid rgba(201, 90, 120, 0.6);
    outline-offset: 2px;
  }
}

.rights-notice {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(224, 109, 138, 0.18);

  p {
    color: #6f5963;
    font-size: 0.75rem;
    line-height: 1.6;
    margin: 0;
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

/* スロウスタート風: 明るいフッター上のテキストをローズインクに */
.game-footer .text-white {
  color: var(--color-primary) !important;
}
.game-footer a.text-white:hover {
  color: #a83d5d !important;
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
