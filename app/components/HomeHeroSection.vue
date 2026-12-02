<template>
  <div>
    <section
      ref="heroRef"
      class="hero-kv hero-learning relative overflow-hidden"
      role="banner"
      @pointermove="onPointerMove"
      @pointerleave="onPointerLeave"
    >
      <!-- 絵。ポインターに合わせて少しずれる（パララックス） -->
      <div class="hero-bg hero-bg--stacked absolute inset-0" aria-hidden="true">
        <!-- 最初に見える一番大きい絵なので、css の背景ではなく img にして最優先で読み込む -->
        <img class="hero-bg__img" src="/hero.webp" alt="" width="2944" height="1664" fetchpriority="high" decoding="async" />
      </div>

      <!-- 絵の灰色の背景を、右と下へ向かってブランドの色になじませる -->
      <div class="hero-wash" aria-hidden="true"></div>

      <div class="hero-inner relative z-10 mx-auto h-full">
        <div ref="textRef" class="hero-learning-copy">
          <p class="hero-kicker">会話で読む、ITのことば</p>
          <h1 class="hero-title font-mplus-bold" aria-label="めされよ！" data-vt-page-title>
            <span
              v-for="(char, index) in titleChars"
              :key="index"
              class="hero-title__char"
              aria-hidden="true"
              :style="{ '--i': index }"
            >{{ char }}</span>
          </h1>
          <p class="hero-subtitle font-mplus">
            <!-- 動く文字は読み上げに使わず、同じ内容の固定の文を読み上げ用に置く -->
            <span class="sr-only">IT用語、もう怖くない</span>
            <span aria-hidden="true">
              <span class="hero-rotator">
                <Transition name="hero-rotate" mode="out-in">
                  <span :key="currentWord" class="hero-rotator__word">{{ currentWord }}</span>
                </Transition>
              </span>、<br class="sm:hidden">もう怖くない
            </span>
          </p>
          <p class="hero-desc font-mplus">
            よく聞くけどわからないIT用語を、キャラクターの会話と身近な例で、
            初心者にも読みやすく解説します。
          </p>

          <div class="hero-cta">
            <NuxtLink
              v-if="hasReadArticles"
              :to="lastReadPath"
              class="btn btn-primary"
              aria-label="最後に読んだ記事を開く"
            >
              最後に読んだ記事
              <svg class="btn-arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
            </NuxtLink>
            <NuxtLink
              v-else
              to="/article/it-term/"
              class="btn btn-primary"
              aria-label="IT用語の記事一覧へ"
            >
              IT用語を調べる
              <svg class="btn-arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
            </NuxtLink>
            <NuxtLink
              to="/article/name-origin/"
              class="btn btn-secondary"
              aria-label="名前の由来の記事一覧へ"
            >
              名前の由来を読む
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- 下へ続くことを知らせる -->
      <span class="hero-scroll" aria-hidden="true">SCROLL<i></i></span>
    </section>

    <!-- まずはここから: 話題を選ぶと、その記事の導入会話が1つずつ現れる -->
    <section class="recommend-section mesa-section-band recommend-section--dark relative px-4">
      <span class="recommend-blob recommend-blob--a" aria-hidden="true"></span>
      <span class="recommend-blob recommend-blob--b" aria-hidden="true"></span>

      <div class="recommend-inner">
        <AboutSectionHeading jaTitle="まずはここから" enTitle="START HERE" align="left" tone="dark" lead="記事はどれも、ふたりの会話から始まります。気になる話題を選んでみてください。" />

        <div class="starter">
          <div ref="cardsRef" class="cards-grid" role="group" aria-label="話題を選ぶ">
            <button
              v-for="(card, index) in recommendedCards"
              :key="card.path"
              type="button"
              class="card"
              :class="{ 'is-active': index === activeIndex }"
              :aria-pressed="index === activeIndex"
              @click="selectTopic(index)"
              @mouseenter="selectTopic(index)"
              @focus="selectTopic(index)"
            >
              <span class="card-icon">
                <component :is="card.icon" class="card-icon-svg" aria-hidden="true" />
              </span>
              <span class="card-content">
                <span class="card-title font-mplus-bold">{{ card.title }}</span>
                <span class="card-description">{{ card.description }}</span>
              </span>
              <span class="card-number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
            </button>
          </div>

          <div v-if="activeTopic" class="starter-chat">
            <div class="starter-chat__bar" aria-hidden="true">
              <span></span><span></span><span></span>
              <b>{{ activeTopic.title }}</b>
            </div>
            <div class="starter-chat__body" :key="activeIndex" aria-live="polite">
              <div
                v-for="(line, index) in activeTopic.lines"
                :key="index"
                class="starter-line"
                :class="`starter-line--${line.who}`"
                :style="{ '--i': index }"
              >
                <img
                  :src="`/character-icons/${line.who}_${line.emotion}.png`"
                  :alt="speakerNames[line.who]"
                  width="48"
                  height="48"
                  loading="lazy"
                />
                <p>{{ line.text }}</p>
              </div>
            </div>
            <NuxtLink :to="activeTopic.path" class="starter-chat__cta" data-vt-title-from=".starter-chat__bar b">
              この会話の続きを読む
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick, shallowRef } from 'vue'
import { CloudIcon, LockIcon, PlugZapIcon } from 'lucide-vue-next'
import { starterDialogues } from '~/utils/starterDialogues'

const { $gsap, $ScrollTrigger } = useNuxtApp()

const { getReadCount, getRecentlyRead } = useProgress()
const hasReadArticles = computed(() => getReadCount.value > 0)
const lastReadPath = computed(() => {
  const recentlyRead = getRecentlyRead(1)
  return recentlyRead.length > 0 ? recentlyRead[0] : '/article'
})

const heroRef = ref<HTMLElement | null>(null)
const textRef = ref<HTMLElement | null>(null)
const cardsRef = ref<HTMLElement | null>(null)

// タイトルは1文字ずつ弾んで出す
const titleChars = Array.from('めされよ！')

// 「○○、もう怖くない」の○○を入れ替えていく
const rotatingWords = ['IT用語', 'API', 'クラウド', 'Cookie', 'Wi-Fi', 'サーバー']
const wordIndex = ref(0)
const currentWord = computed(() => rotatingWords[wordIndex.value])
let rotateTimer: ReturnType<typeof setInterval> | null = null

// まずはここから: 話題（記事）と、その導入会話。文章は utils/starterDialogues.js に置く
const topicIcons = { cloud: CloudIcon, password: LockIcon, api: PlugZapIcon }
const recommendedCards = shallowRef(
  starterDialogues.map((dialogue) => ({ ...dialogue, icon: topicIcons[dialogue.slug as keyof typeof topicIcons] }))
)
const speakerNames: Record<string, string> = { yui2: 'ユイ', mesa: 'メサニア' }
const activeIndex = ref(0)
const activeTopic = computed(() => recommendedCards.value[activeIndex.value])
const selectTopic = (index: number) => {
  activeIndex.value = index
}

// ---- ポインターのパララックス（-1〜1 を CSS 変数に書くだけ） ----
let reducedMotion = false
let parallaxFrame = 0

const onPointerMove = (event: PointerEvent) => {
  const el = heroRef.value
  if (!el || reducedMotion || event.pointerType === 'touch') return
  if (parallaxFrame) cancelAnimationFrame(parallaxFrame)
  parallaxFrame = requestAnimationFrame(() => {
    const rect = el.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    el.style.setProperty('--parallax-x', x.toFixed(3))
    el.style.setProperty('--parallax-y', y.toFixed(3))
  })
}

const onPointerLeave = () => {
  const el = heroRef.value
  if (!el) return
  if (parallaxFrame) cancelAnimationFrame(parallaxFrame)
  el.style.removeProperty('--parallax-x')
  el.style.removeProperty('--parallax-y')
}

onMounted(async () => {
  reducedMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) return

  rotateTimer = setInterval(() => {
    wordIndex.value = (wordIndex.value + 1) % rotatingWords.length
  }, 2400)

  await nextTick()
  if (!$gsap || !$ScrollTrigger) return

  $gsap.fromTo(textRef.value,
    { opacity: 0, x: 34 },
    { opacity: 1, x: 0, duration: 0.9, delay: 0.15, ease: 'power2.out' }
  )

  if (cardsRef.value) {
    $gsap.fromTo(cardsRef.value.querySelectorAll('.card'),
      { y: 28, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: cardsRef.value, start: 'top 80%', once: true }
      }
    )
  }
})

onBeforeUnmount(() => {
  if (rotateTimer) clearInterval(rotateTimer)
  if (parallaxFrame) cancelAnimationFrame(parallaxFrame)
})
</script>

<style scoped>
.hero-kv {
  min-height: 640px;
  height: min(94svh, 900px);
  background: var(--tone-paper);
}

/* 絵。ポインターと逆向きに少しだけ動かして奥行きを出す */
.hero-bg {
  scale: 1.04;
  translate: calc(var(--parallax-x, 0) * -12px) calc(var(--parallax-y, 0) * -8px);
  transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-bg__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: left center;
}

/* 絵の右側を明るい面にして、文字をじかに置けるようにする */
.hero-wash {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(40rem 26rem at 88% 12%, rgba(255, 212, 81, 0.28), transparent 70%),
    linear-gradient(98deg, transparent 35%, rgba(255, 241, 245, 0.88) 54%, #fff3f6 72%);
  pointer-events: none;
}

/* 絵は左、文字は右。キャラクターの顔に文字を重ねない */
.hero-inner {
  width: min(1280px, calc(100% - 4rem));
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-top: 70px;
  padding-bottom: 4.5rem;
  pointer-events: none;
}

/* 文字は箱に入れず、明るい面の上にじかに置く */
.hero-learning-copy {
  width: min(100%, clamp(24rem, 38vw, 34rem));
  pointer-events: auto;
  will-change: transform, opacity;
}

/* 小さな見出し。前に短い線を引く */
.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  color: #be123c;
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.hero-kicker::before {
  content: '';
  width: 2.25rem;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
}

.hero-title {
  display: flex;
  font-size: clamp(3.4rem, 6.6vw, 6.5rem);
  line-height: 1.05;
  color: #e11d48;
  margin: 0 0 1.25rem;
  white-space: nowrap;
  letter-spacing: 0;
}

/* 1文字ずつ弾んで出る。乗せた文字は跳ねる */
.hero-title__char {
  display: inline-block;
  /* 文字をグラデーションで塗る */
  background: linear-gradient(180deg, #ff5c8a 0%, #e11d48 55%, #be123c 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: hero-char-in 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) calc(0.25s + var(--i) * 0.07s) both;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.2s ease;
}

.hero-title__char:hover {
  filter: hue-rotate(28deg) brightness(1.1);
  transform: translateY(-0.18em) rotate(-6deg);
}

@keyframes hero-char-in {
  from { opacity: 0; transform: translateY(0.6em) rotate(12deg) scale(0.6); }
  to { opacity: 1; transform: none; }
}

.hero-subtitle {
  display: inline-block;
  font-size: clamp(1.5rem, 2.7vw, 2.4rem);
  line-height: 1.5;
  color: #3b1220;
  margin-bottom: 1rem;
  font-weight: 700;
}

/* 入れ替わる言葉。下にマーカーを引く */
.hero-rotator {
  position: relative;
  display: inline-block;
  padding: 0 0.15em;
  overflow: hidden;
  vertical-align: bottom;
  color: #e11d48;
  font-weight: 800;
  isolation: isolate;
}

.hero-rotator::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.1em;
  z-index: -1;
  height: 0.38em;
  border-radius: 0.2em;
  background: #ffd451;
}

.hero-rotator__word {
  display: inline-block;
}

.hero-rotate-enter-active,
.hero-rotate-leave-active {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease;
}

.hero-rotate-enter-from {
  opacity: 0;
  transform: translateY(70%);
}

.hero-rotate-leave-to {
  opacity: 0;
  transform: translateY(-70%);
}

.hero-desc {
  font-size: 1.05rem;
  color: #4f454a;
  line-height: 1.9;
  margin-bottom: 2rem;
  max-width: 30rem;
}

.hero-cta {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1.05rem 2rem;
  border-radius: 9999px;
  font-weight: 700;
  font-size: 1.05rem;
  text-decoration: none;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease, background-color 0.25s ease, border-color 0.25s ease;
  font-family: "M PLUS Rounded 1c", sans-serif;
}

.btn:active {
  transform: scale(0.96);
}

.btn-arrow {
  width: 1.05rem;
  height: 1.05rem;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn:hover .btn-arrow {
  transform: translateX(5px);
}

.btn-primary {
  background: var(--gradient-brand);
  color: white;
  box-shadow: 0 12px 24px -10px rgba(190, 18, 60, 0.7);
}

.btn-primary:hover {
  filter: brightness(1.06);
  box-shadow: 0 18px 30px -10px rgba(190, 18, 60, 0.75);
  transform: translateY(-2px);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.78);
  color: #e11d48;
  border: 1.5px solid rgba(225, 29, 72, 0.42);
}

.btn-secondary:hover {
  background: white;
  border-color: #be123c;
  box-shadow: var(--shadow-soft);
  transform: translateY(-2px);
}

.font-mplus {
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-weight: 400;
}

.font-mplus-bold {
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-weight: 700;
}

/* 下へ続くことを知らせる小さな目印 */
.hero-scroll {
  position: absolute;
  right: max(2rem, calc((100% - 1280px) / 2));
  bottom: 5rem;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: #be123c;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.3em;
  writing-mode: vertical-rl;
  pointer-events: none;
}

.hero-scroll i {
  position: relative;
  display: block;
  width: 2px;
  height: 2.5rem;
  overflow: hidden;
  border-radius: 2px;
  background: rgba(190, 18, 60, 0.2);
}

.hero-scroll i::after {
  content: '';
  position: absolute;
  inset: 0;
  background: #e11d48;
  animation: hero-scroll-line 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite;
}

@keyframes hero-scroll-line {
  0% { transform: translateY(-100%); }
  55% { transform: translateY(0); }
  100% { transform: translateY(100%); }
}

/* 「まずはここから」。濃い舞台をヒーローに少し重ねて、白い会話の窓を引き立てる */
.recommend-section {
  overflow: hidden;
  isolation: isolate;
}

.recommend-section--dark {
  z-index: 2;
  margin: -3rem 1.25rem 0;
  padding: clamp(3.5rem, 7vw, 5.5rem) clamp(1.25rem, 4vw, 3.5rem);
  background: linear-gradient(160deg, #3a1024 0%, #25101c 55%, #1c0d16 100%);
  border-radius: 2.5rem;
  box-shadow: 0 40px 70px -40px rgba(43, 10, 26, 0.7);
}

.recommend-inner {
  position: relative;
  max-width: 69rem;
  margin: 0 auto;
}

.recommend-blob {
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  filter: blur(70px);
  pointer-events: none;
}

.recommend-blob--a {
  right: -6rem;
  top: -10rem;
  width: 30rem;
  height: 30rem;
  background: rgba(255, 92, 138, 0.42);
}

.recommend-blob--b {
  left: -10rem;
  bottom: -14rem;
  width: 28rem;
  height: 28rem;
  background: rgba(255, 138, 170, 0.16);
}

/* 左に話題、右に会話 */
.starter {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  align-items: center;
  gap: clamp(1.5rem, 4vw, 3.5rem);
}

.cards-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
}

/* 話題のボタン。ふだんは半透明、選ばれているものは白く光る */
.card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  background: rgba(255, 255, 255, 0.06);
  padding: 1.2rem 1.35rem;
  border-radius: 1.25rem;
  color: #fff;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, border-color 0.25s ease, background-color 0.25s ease, color 0.25s ease;
  border: 1.5px solid rgba(255, 255, 255, 0.14);
}

.card.is-active {
  background: #fff;
  border-color: #fff;
  box-shadow: 0 24px 44px -20px rgba(255, 92, 138, 0.75);
  color: var(--color-text);
  transform: translateX(8px);
}

.card.is-active .card-icon {
  background: var(--gradient-brand);
  color: #fff;
}

/* 右上の大きな番号。線だけで描き、乗せると塗られる */
.card-number {
  flex-shrink: 0;
  color: transparent;
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: 2.1rem;
  font-weight: 800;
  line-height: 1;
  -webkit-text-stroke: 1.5px rgba(255, 255, 255, 0.28);
  transition: color 0.3s ease, -webkit-text-stroke-color 0.3s ease;
}

.card.is-active .card-number {
  color: rgba(225, 29, 72, 0.12);
  -webkit-text-stroke-color: rgba(225, 29, 72, 0.6);
}

.card:not(.is-active):hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.4);
}

.card-icon {
  flex-shrink: 0;
  width: 3.25rem;
  height: 3.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: #ff9db5;
  transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.25s ease, color 0.25s ease;
}

/* 選ぶとアイコンがくるっと傾く */
.card.is-active .card-icon,
.card:hover .card-icon {
  transform: rotate(-10deg) scale(1.08);
}

.card-icon-svg {
  width: 1.5rem;
  height: 1.5rem;
  stroke-width: 1.8;
}

.card-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.card-title {
  font-size: 1.2rem;
  line-height: 1.4;
  color: inherit;
  margin-bottom: 0.2rem;
}

.card-description {
  font-size: 0.9rem;
  color: inherit;
  line-height: 1.7;
  opacity: 0.68;
}

/* ---- 会話の窓 ---- */
.starter-chat {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  overflow: hidden;
  background: #fff;
  border-radius: 1.5rem;
  box-shadow: var(--shadow-lift), 0 50px 90px -40px rgba(0, 0, 0, 0.75);
}

.starter-chat__bar {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.75rem 1.1rem;
  background: var(--tone-petal);
  border-bottom: 1px solid var(--tone-line);
}

.starter-chat__bar span {
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 50%;
  background: #ffa9be;
}

.starter-chat__bar span:nth-child(2) { background: #ffd451; }
.starter-chat__bar span:nth-child(3) { background: #9bdff3; }

.starter-chat__bar b {
  margin-left: 0.6rem;
  color: var(--color-primary-dark);
  font-size: 0.85rem;
  font-weight: 800;
}

.starter-chat__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1rem;
  min-height: 20rem;
  padding: 1.5rem 1.5rem 0.5rem;
}

/* せりふは、上から順に1つずつ現れる */
.starter-line {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  max-width: 92%;
  animation: starter-line-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) calc(0.1s + var(--i) * 0.55s) both;
}

.starter-line--mesa {
  flex-direction: row-reverse;
  align-self: flex-end;
}

.starter-line img {
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--tone-petal);
  object-fit: cover;
}

.starter-line p {
  margin: 0;
  padding: 0.7rem 1rem;
  border-radius: 1.1rem;
  border-top-left-radius: 0.3rem;
  background: var(--color-dialog-bg);
  color: var(--color-dialog-text);
  font-size: 1rem;
  line-height: 1.75;
}

.starter-line--mesa p {
  border-top-left-radius: 1.1rem;
  border-top-right-radius: 0.3rem;
  background: #fff;
  border: 1.5px solid var(--tone-pink-line-strong);
}

@keyframes starter-line-in {
  from { opacity: 0; transform: translateY(14px) scale(0.96); }
  to { opacity: 1; transform: none; }
}

.starter-chat__cta {
  display: inline-flex;
  align-items: center;
  align-self: flex-end;
  gap: 0.5rem;
  margin: 0.75rem 1.5rem 1.5rem;
  padding: 0.85rem 1.6rem;
  border-radius: 9999px;
  background: var(--gradient-brand);
  box-shadow: 0 12px 24px -10px rgba(190, 18, 60, 0.7);
  color: #fff;
  font-size: 0.92rem;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.2s ease;
}

.starter-chat__cta svg {
  width: 1rem;
  height: 1rem;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.starter-chat__cta:hover {
  filter: brightness(1.06);
  transform: translateY(-2px);
}

.starter-chat__cta:hover svg {
  transform: translateX(5px);
}

.starter-chat__cta:active {
  transform: scale(0.96);
}

@media (max-width: 900px) {
  .hero-kv {
    min-height: 0;
    height: auto;
    padding-top: 60px;
  }

  /* スマホでは絵を上、文字を下に分ける */
  .hero-bg--stacked {
    position: relative;
    inset: auto;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    scale: 1;
  }

  .hero-bg__img {
    object-position: 12% center;
  }

  .hero-wash {
    display: none;
  }

  .hero-inner {
    width: 100%;
    align-items: center;
    justify-content: center;
    padding: 0;
  }

  .hero-learning-copy {
    width: 100%;
    padding: 2rem 1.25rem 4.5rem;
    background: var(--tone-paper);
    text-align: center;
  }

  .hero-scroll {
    display: none;
  }

  .hero-title {
    white-space: normal;
  }

  .hero-title {
    justify-content: center;
    font-size: clamp(3rem, 15vw, 4.75rem);
  }

  .hero-desc {
    margin-left: auto;
    margin-right: auto;
    font-size: 0.98rem;
  }

  .hero-cta {
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .recommend-section--dark {
    margin: -2.5rem 0.5rem 0;
    border-radius: 1.75rem;
  }

  .starter {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .card.is-active {
    transform: none;
  }

  .cards-grid {
    gap: 0.6rem;
  }

  .card {
    padding: 0.85rem 1rem;
  }

  .card-icon {
    width: 2.75rem;
    height: 2.75rem;
  }

  .card-description {
    display: none;
  }

  .starter-chat__body {
    min-height: 0;
  }

  .starter-line {
    max-width: 100%;
  }

  .btn {
    padding: 0.85rem 1.4rem;
    font-size: 0.95rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-learning-copy,
  .hero-bg,
  .hero-title__char,
  .card,
  .card-icon,
  .btn {
    transform: none !important;
    translate: none !important;
    transition: none !important;
  }
}
</style>
