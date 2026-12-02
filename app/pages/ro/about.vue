<template>
  <div class="about-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'このサイトについて' }]" />
    </div>

    <header class="about-hero">
      <h1 class="about-title">このサイトについて</h1>
      <p class="about-desc">「めされよ！ーらぐなろくー」の運営方針・データの扱い・お問い合わせについてまとめています。</p>
    </header>

    <div class="about-wrap">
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
          各ツールで扱うデータは、RO公式サイトや公式ツールなどの公開情報をもとに整理したものです。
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
  background: var(--color-background-light);
}

.breadcrumb-wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1rem;
}

.about-hero {
  padding: 1rem 1rem 2rem;
  text-align: center;
}

.about-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--color-heading, #7a3b52);
  margin: 0 0 0.5rem;
}

.about-desc {
  font-size: 0.92rem;
  color: #6b5563;
  line-height: 1.7;
  margin: 0;
}

.about-wrap {
  max-width: 720px;
  margin: 0 auto;
  padding: 0 1rem 3rem;
}

.about-section {
  padding: 1.25rem 0;
  border-top: 1px solid rgba(224, 109, 138, 0.18);
}

.about-section-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--color-heading, #7a3b52);
  margin: 0 0 0.75rem;
}

.about-section p {
  font-size: 0.9rem;
  line-height: 1.8;
  color: #4a3f45;
  margin: 0 0 0.5rem;
}

.about-contact-link {
  color: #b94466;
  font-weight: 700;
  text-decoration: underline;
}

.about-contact-link:hover {
  color: #9c3355;
}
</style>
