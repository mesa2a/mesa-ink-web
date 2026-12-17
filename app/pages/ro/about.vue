<template>
  <div class="about-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'このサイトについて' }]" />
    </div>

    <div class="about-wrap">
      <article class="about-sheet">
        <header class="about-hero">
          <h1 class="about-title">このサイトについて</h1>
          <p class="about-desc">「めされよ！ーらぐなろくー」の運営方針・データの扱い・お問い合わせについてまとめています。</p>
        </header>

        <section class="about-section" aria-labelledby="about-fansite">
          <h2 id="about-fansite" class="about-section-title">非公式ファンサイトです</h2>
          <p>
            当サイトは、ラグナロクオンライン（RO）を題材とした個人運営の非公式ファンサイトです。
            ガンホー・オンライン・エンターテイメント株式会社、および Gravity Co., Ltd. とは一切関係ありません。
            ゲームおよびその関連要素の著作権・商標は、各権利者に帰属します。
          </p>
        </section>

        <section class="about-section" aria-labelledby="about-data">
          <h2 id="about-data" class="about-section-title">掲載データについて</h2>
          <p>
            当サイトで扱うデータは、RO公式サイトや公式情報をもとに整理したものです。
            あくまで参考情報としてご利用ください。当サイトの表示とゲーム内の表示が異なる場合は、
            ゲーム内の表示を優先してください。
          </p>
          <p>
            権利者からデータ掲載の停止などのご要請があった場合は、速やかに対応いたします。
          </p>
        </section>

        <section class="about-section" aria-labelledby="about-privacy">
          <h2 id="about-privacy" class="about-section-title">アクセス解析について</h2>
          <p>
            当サイトでは、利用状況の把握とサイト改善のため、Cloudflare Web Analytics を利用しています。
            これはクッキーを使用せず、個人を特定する情報も収集しない、プライバシーに配慮したアクセス解析です。
            ページの表示回数や参照元などの統計情報のみを匿名で計測しています。
          </p>
        </section>

        <section class="about-section" aria-labelledby="about-contact">
          <h2 id="about-contact" class="about-section-title">お問い合わせ</h2>
          <p>
            ご意見・ご要望・権利に関するお問い合わせは、下記の X（旧 Twitter）アカウントの
            ダイレクトメッセージまたはリプライにてご連絡ください。
          </p>
          <p>
            <a href="https://x.com/kado_mesa" rel="noopener noreferrer" target="_blank" class="about-contact-link">
              X（旧 Twitter）: @kado_mesa
            </a>
          </p>
        </section>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'game',
  viewTransition: 'always',
})

useGameMeta({
  title: 'このサイトについて',
  description: '「めされよ！ーらぐなろくー」の運営方針・掲載データの扱い・アクセス解析・お問い合わせについて。ラグナロクオンラインの非公式ファンサイトです。',
  path: '/ro/about',
})
</script>

<style scoped lang="scss">
.about-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: transparent;
  padding-top: calc(var(--site-header-clearance) + 0.25rem);
}

.breadcrumb-wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1rem;
}

.about-wrap {
  max-width: 780px;
  margin: 0.75rem auto 0;
  padding: 0.75rem 1rem 3.5rem;
}

.about-sheet {
  position: relative;
  padding: clamp(2rem, 4.5vw, 3rem) clamp(1.25rem, 4.5vw, 3rem);
  background-color: #fffefb;
  background-image:
    var(--paper-grain),
    repeating-linear-gradient(
      180deg,
      transparent 0 calc(1.95rem - 1px),
      rgba(81, 137, 162, 0.1) calc(1.95rem - 1px) 1.95rem
    ),
    linear-gradient(108deg, #f7f4ec 0%, #fffefb 14%, #fffdf8 68%, #f4efe4 100%);
  background-size: 160px 160px, auto, auto;
  border: 1px solid rgba(116, 97, 73, 0.22);
  border-radius: 2px;
  box-shadow:
    inset 1px 1px 0 #ffffff,
    1px 1px 0 #c7c3b8,
    1px 2px 0 #fffdf5,
    2px 4px 6px rgba(74, 54, 33, 0.16),
    7px 14px 24px -6px rgba(80, 57, 36, 0.2);

  &::before {
    content: "";
    position: absolute;
    top: -0.78rem;
    left: 50%;
    width: clamp(6.4rem, 18vw, 9.2rem);
    height: 1.55rem;
    transform: translateX(-50%) rotate(-2.2deg);
    pointer-events: none;
    background-color: rgba(176, 204, 186, 0.62);
    background-image:
      var(--paper-grain),
      linear-gradient(102deg, rgba(255, 248, 240, 0.28), transparent 20% 78%, rgba(255, 242, 224, 0.24));
    background-position: 40% 50%, 0 0;
    background-size: 120px 120px, auto;
    box-shadow:
      inset 0 1px rgba(255, 255, 255, 0.6),
      inset 0 -1px rgba(84, 108, 92, 0.24);
    clip-path: polygon(
      2% 0, 99% 0, 98.4% 14%, 100% 28%, 98.6% 45%, 99.6% 64%, 98.5% 80%, 99.4% 100%,
      0 100%, 1.3% 80%, 0.2% 62%, 1.5% 44%, 0.4% 26%, 1.4% 12%
    );
  }
}

.about-hero {
  padding: 0 0 1.45rem;
  text-align: center;
}

.about-title {
  display: inline-block;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  font-size: clamp(1.45rem, 3vw, 1.85rem);
  font-weight: 400;
  font-synthesis-weight: none;
  letter-spacing: 0.03em;
  color: #5c2530;
  margin: 0 0 0.65rem;
  padding: 0.1rem 0.45rem 0.22rem;
  background: linear-gradient(180deg, transparent 0 65%, rgba(244, 214, 118, 0.44) 65% 88%, transparent 88%);
}

.about-desc {
  font-size: 0.92rem;
  color: #6b5a52;
  line-height: 1.75;
  text-wrap: balance;
  word-break: auto-phrase;
  margin: 0;
}

.about-section {
  padding: 1.35rem 0;
  border-top: 1px dashed rgba(132, 108, 82, 0.34);
}

.about-section-title {
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  font-size: 1.15rem;
  font-weight: 400;
  font-synthesis-weight: none;
  letter-spacing: 0.03em;
  color: #6b2f3d;
  margin: 0 0 0.7rem;
}

.about-section p {
  font-size: 0.92rem;
  line-height: 1.9;
  color: #4d3e3a;
  margin: 0 0 0.65rem;
}

.about-contact-link {
  color: #8f3550;
  font-weight: 700;
  text-decoration: underline;
  text-decoration-color: rgba(143, 53, 80, 0.45);
  text-underline-offset: 0.22em;
}

.about-contact-link:hover {
  color: #6b2339;
  text-decoration-color: currentColor;
}
</style>
