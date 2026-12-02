<!-- components/AboutSectionHeading.vue -->
<!-- サイト共通のセクション見出し。英字ラベル・見出し・短いグラデーションの線・（任意の）リード文 -->
<template>
  <div
    class="about-section-heading"
    :class="{
      'about-section-heading--left': align === 'left',
      'about-section-heading--dark': tone === 'dark',
    }"
  >
    <span class="heading-en">{{ enTitle }}</span>
    <!-- ページの h1 として使うときは、ページ遷移でつながる見出しになる -->
    <component
      :is="`h${headingLevel}`"
      :id="headingId"
      class="heading-ja"
      :data-vt-page-title="headingLevel === 1 ? '' : undefined"
    >{{ jaTitle }}</component>
    <span class="heading-line" aria-hidden="true"></span>
    <p v-if="lead" class="heading-lead">{{ lead }}</p>
  </div>
</template>

<script setup>
defineProps({
  jaTitle: { type: String, required: true },
  enTitle: { type: String, required: true },
  headingLevel: {
    type: Number,
    default: 2,
    validator: (value) => value === 1 || value === 2 || value === 3,
  },
  // 'center'（既定）か 'left'
  align: { type: String, default: 'center' },
  // 見出しの下に添える一文
  lead: { type: String, default: '' },
  // aria-labelledby から指すための id
  headingId: { type: String, default: undefined },
  // 'light'（既定）か、濃い背景の上に置く 'dark'
  tone: { type: String, default: 'light' },
})
</script>

<style scoped>
.about-section-heading {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: clamp(2rem, 5vw, 3rem);
  text-align: center;
}

.about-section-heading--left {
  align-items: flex-start;
  margin-bottom: clamp(2rem, 4vw, 2.75rem);
  text-align: left;
}

/* 英字ラベル。前に短い線を引く */
.heading-en {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  color: var(--color-primary-dark);
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

.about-section-heading--left .heading-en::before {
  content: '';
  width: 2rem;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
}

.heading-ja {
  margin: 0;
  color: var(--color-text);
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: clamp(2rem, 4.6vw, 3.25rem);
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: 0.01em;
}

/* 見出しの下の短い線。画面に入ると左から伸びる（assets/css/animations.scss） */
.heading-line {
  display: block;
  width: 3.5rem;
  height: 5px;
  margin-top: 1rem;
  border-radius: 5px;
  background: var(--gradient-brand);
  transform-origin: left;
  transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.25s;
}

.about-section-heading:not(.about-section-heading--left) .heading-line {
  transform-origin: center;
}

/* 左寄せでは英字ラベルの線が目印になるので、下の線は出さない */
.about-section-heading--left .heading-line {
  display: none;
}

.heading-lead {
  max-width: 40rem;
  margin: 1.1rem 0 0;
  color: var(--color-text-light);
  font-size: 1.05rem;
  line-height: 1.9;
}

/* 濃い背景の上 */
.about-section-heading--dark .heading-en {
  color: #ff9db5;
}

.about-section-heading--dark .heading-ja {
  color: #fff;
}

.about-section-heading--dark .heading-lead {
  color: rgba(255, 255, 255, 0.78);
}
</style>
