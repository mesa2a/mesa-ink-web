<template>
  <main class="about-slow-start-page">
    <section id="about-top" class="about-kv about-kv--extended" aria-labelledby="about-title">
      <img
        class="about-kv__visual"
        src="/about/about-hero-duo-4x5.png"
        alt="メサニアとユイが春の校門前で並ぶキービジュアル"
      >
      <div class="about-kv__shade" aria-hidden="true"></div>

      <div class="about-petals" aria-hidden="true"><span v-for="n in 12" :key="n"></span></div>
      <div class="about-sparkles" aria-hidden="true"><span v-for="n in 6" :key="n"></span></div>

      <div class="about-kv__logo">
        <span>このサイトについて</span>
        <h1 id="about-title" data-vt-page-title>めされよ！</h1>
        <p>よく聞くIT用語を、会話と身近な例で。</p>
      </div>

    </section>

    <section id="about-news" class="about-section about-section--white" aria-labelledby="about-news-title">
      <div class="about-section-ornaments" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <div class="about-section__inner">
        <header class="about-section-title">
          <span>News</span>
          <h2 id="about-news-title">めされよ！からのお知らせ</h2>
        </header>

        <div class="about-news-list">
          <article
            v-for="news in newsItems"
            :key="news.title"
            class="about-news-card"
          >
            <figure class="about-news-card__thumb">
              <img :src="news.image" :alt="news.alt">
            </figure>
            <div class="about-news-card__body">
              <div class="about-news-card__meta">
                <time :datetime="news.date">{{ news.label }}</time>
                <span class="about-news-card__category">{{ news.category }}</span>
              </div>
              <h3>{{ news.title }}</h3>
              <p>{{ news.text }}</p>
            </div>
          </article>
        </div>

        <NuxtLink class="about-more-link" to="/article/it-term/">
          <span>もっとみる</span>
        </NuxtLink>

        <div class="about-information-links" aria-label="おすすめ導線">
          <NuxtLink
            v-for="card in heroCards"
            :key="card.to"
            :to="card.to"
            class="about-kv-card"
          >
            <span>{{ card.kicker }}</span>
            <strong>{{ card.title }}</strong>
            <small>{{ card.text }}</small>
          </NuxtLink>
        </div>
      </div>
    </section>

    <section id="about-features" class="about-section about-section--features about-section--wave-top" aria-labelledby="about-features-title">
      <div class="about-section-ornaments" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <div class="about-section__inner">
        <header class="about-section-title">
          <span>Features</span>
          <h2 id="about-features-title">サイトの特徴</h2>
        </header>

        <div class="about-feature-grid">
          <article v-for="feature in features" :key="feature.title" class="about-feature-card">
            <span>{{ feature.number }}</span>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="about-story" class="about-section about-section--story about-section--wave-top" aria-labelledby="about-story-title">
      <div class="about-wave about-wave--top" aria-hidden="true"></div>
      <div class="about-section__inner about-story-layout">
        <header class="about-section-title about-section-title--light">
          <span>How to Read</span>
          <div class="about-story-heading-line">
            <h2 id="about-story-title">わからない言葉を、身近な言葉に。</h2>
          </div>
        </header>

        <figure class="about-story-frame">
          <img src="/about/about-story-official.png" alt="会話しながら学ぶ記事世界のイメージ">
        </figure>

        <div class="about-story-copy">
          <span class="about-step-badge">How to Read</span>
          <h3>1記事は、こんな流れで読めます</h3>
          <p>
            まずは、その言葉を見かける場面から始めます。
            次に、メサニアとユイの会話で意味をゆっくり確認。
            最後に、身近な例やまとめで「つまりこういうことか」と思い出せる形にします。
          </p>
          <NuxtLink to="/article/it-term/" class="about-pill-link">記事を読んでみる</NuxtLink>
        </div>

      </div>
    </section>

    <section id="about-characters" class="about-section about-section--pink about-section--wave-top" aria-labelledby="about-character-title">
      <div class="about-section-ornaments" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <div class="about-section__inner">
        <header class="about-section-title about-section-title--light">
          <span>Character</span>
          <h2 id="about-character-title">メサニアとユイ</h2>
        </header>

        <p class="about-character-lead">
          ふたりの会話で、IT用語を身近な例に置きかえます。
        </p>

        <div class="about-petals about-petals--pink" aria-hidden="true"><span v-for="n in 12" :key="n"></span></div>
        <div class="about-character-list" aria-label="キャラクター紹介">
          <article
            v-for="character in characters"
            :key="character.name"
            class="about-character-tile"
            :class="{ 'is-learner': character.nameEn === 'Yui' }"
            @pointermove="handleTileTilt"
            @pointerleave="resetTileTilt"
          >
            <figure class="about-character-tile__portrait">
              <img :src="character.image" :alt="`${character.name}の立ち絵`">
            </figure>
            <div class="about-character-tile__body">
              <span>{{ character.role }}</span>
              <h3>
                {{ character.name }}
                <small>{{ character.nameEn }}</small>
              </h3>
              <p>{{ character.text }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="about-courses" class="about-section about-section--yellow about-section--wave-top" aria-labelledby="about-courses-title">
      <div class="about-section-ornaments" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <div class="about-section__inner">
        <header class="about-section-title">
          <span>Topics</span>
          <h2 id="about-courses-title">テーマ別に探す</h2>
        </header>

        <ul class="about-course-lineup" aria-label="学びのラインナップ">
          <li v-for="item in courseSchedule" :key="item.day">
            <span>{{ item.day }}</span>
            <strong>{{ item.title }}</strong>
            <small>{{ item.note }}</small>
          </li>
        </ul>


        <div class="about-course-grid">
          <NuxtLink
            v-for="course in courses"
            :key="course.title"
            :to="course.to || '#about-courses'"
            class="about-course-card"
            :class="{ 'is-disabled': !course.to }"
          >
            <span>{{ course.number }}</span>
            <h3>{{ course.title }}</h3>
            <p>{{ course.text }}</p>
            <ul>
              <li v-for="topic in course.topics" :key="topic">{{ topic }}</li>
            </ul>
          </NuxtLink>
        </div>
      </div>
    </section>

    <section id="about-roadmap" class="about-section about-section--roadmap about-section--wave-top" aria-labelledby="about-roadmap-title">
      <div class="about-section-ornaments" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <div class="about-section__inner">
        <header class="about-section-title about-section-title--light">
          <span>Roadmap</span>
          <h2 id="about-roadmap-title">今後の展開</h2>
        </header>
        <p class="about-section-lead">
          今後、以下のカテゴリーの用語解説を順次追加していく予定です。
        </p>

        <div class="about-roadmap-board">
          <article v-for="plan in roadmap" :key="plan.title" class="about-roadmap-row">
            <span>{{ plan.timing }}</span>
            <div>
              <h3>{{ plan.title }}</h3>
              <p>{{ plan.description }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="about-profile" class="about-section about-section--white about-section--wave-top" aria-labelledby="about-profile-title">
      <div class="about-section-ornaments" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <div class="about-section__inner">
        <header class="about-section-title">
          <span>About</span>
          <h2 id="about-profile-title">運営・制作について</h2>
        </header>

        <div class="about-profile-card">
          <div class="about-profile-avatar">
            <img src="/special_f-mesa.png" alt="運営者アバター">
          </div>
          <div class="about-profile-copy">
            <span>Operator</span>
            <h3>メサニア</h3>
            <p class="about-profile-quote">"学びはマラソンではなく、散歩でもいい"</p>
            <p>
              そんな気持ちでこのサイトを作成しました。歩幅が違っても、同じ景色を一緒に楽しめる伴走者でありたいと思っています。
            </p>
            <p class="about-profile-note">
              ちなみに、記事の中ではユイと一緒に案内役もしています。
            </p>
          </div>
          <h3>めされよ！ IT WORDS PROJECT</h3>
          <p>
            プログラミングやWebの知識がない初心者向けに、IT用語をキャラクター会話でやさしく解説するブログです。
            「わからない言葉に出会ったとき、最初に頼れる場所」を目指しています。
          </p>
        </div>
      </div>
    </section>

    <section class="about-finale" aria-labelledby="about-finale-title">
      <div class="about-finale__inner">
        <span>Clear Words, Small Steps.</span>
        <h2 id="about-finale-title">「わかった」を、<br class="about-finale__br">少しずつ増やそう。</h2>
        <p>はじめての言葉も、読み終わるころには自分の言葉で言いかえやすくなります。</p>
        <NuxtLink to="/search" class="about-pill-link about-pill-link--white">記事を探す</NuxtLink>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

let revealObserver: IntersectionObserver | null = null
let kvElement: HTMLElement | null = null

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ----- キャラクタータイルの3Dチルト ----- */
const handleTileTilt = (event: PointerEvent) => {
  if (prefersReducedMotion() || event.pointerType !== 'mouse') return
  const tile = event.currentTarget as HTMLElement
  const rect = tile.getBoundingClientRect()
  const ratioX = (event.clientX - rect.left) / rect.width - 0.5
  const ratioY = (event.clientY - rect.top) / rect.height - 0.5
  tile.style.setProperty('--tilt-x', `${(-ratioY * 7).toFixed(2)}deg`)
  tile.style.setProperty('--tilt-y', `${(ratioX * 9).toFixed(2)}deg`)
}

const resetTileTilt = (event: PointerEvent) => {
  const tile = event.currentTarget as HTMLElement
  tile.style.setProperty('--tilt-x', '0deg')
  tile.style.setProperty('--tilt-y', '0deg')
}

/* ----- ヒーローのマウスパララックス ----- */
const handleKvParallax = (event: PointerEvent) => {
  if (!kvElement || prefersReducedMotion() || event.pointerType !== 'mouse') return
  const rect = kvElement.getBoundingClientRect()
  const ratioX = (event.clientX - rect.left) / rect.width - 0.5
  const ratioY = (event.clientY - rect.top) / rect.height - 0.5
  kvElement.style.setProperty('--kv-px', `${(ratioX * 14).toFixed(1)}px`)
  kvElement.style.setProperty('--kv-py', `${(ratioY * 10).toFixed(1)}px`)
}

const resetKvParallax = () => {
  kvElement?.style.setProperty('--kv-px', '0px')
  kvElement?.style.setProperty('--kv-py', '0px')
}

// セクション全体ではなく、アニメーションする各ブロックを個別に監視する。
// セクション単位だと背の高いセクションは上端が見えた時点で全ブロックが発火し、
// 下のブロックは画面に入る前にアニメが終わってしまう。
const REVEAL_TARGET_SELECTORS = [
  '.about-section-title',
  '.about-section-lead',
  '.about-news-list',
  '.about-information-links',
  '.about-feature-grid',
  '.about-story-frame',
  '.about-story-copy',
  '.about-character-list',
  '.about-course-lineup',
  '.about-course-grid',
  '.about-roadmap-board',
  '.about-profile-card'
]

const setupReveals = () => {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          revealObserver?.unobserve(entry.target)
        }
      })
    },
    // 画面に入ってすぐ動き出す程度（遅すぎると「もう見えてるのに止まってる」感が出る）
    { threshold: 0.15, rootMargin: '0px 0px -4% 0px' }
  )
  const blockSelector = REVEAL_TARGET_SELECTORS.map((s) => `.about-section ${s}`).join(', ')
  document.querySelectorAll(`${blockSelector}, .about-finale`).forEach((el) => {
    revealObserver?.observe(el)
  })
}

onMounted(() => {
  setupReveals()
  kvElement = document.querySelector('.about-kv')
  kvElement?.addEventListener('pointermove', handleKvParallax)
  kvElement?.addEventListener('pointerleave', resetKvParallax)
})

onUnmounted(() => {
  revealObserver?.disconnect()
  revealObserver = null
  kvElement?.removeEventListener('pointermove', handleKvParallax)
  kvElement?.removeEventListener('pointerleave', resetKvParallax)
  kvElement = null
})

useHead({
  title: 'About | めされよ！',
  bodyAttrs: {
    class: 'about-slow-start-route'
  },
  meta: [
    {
      name: 'description',
      content: 'めされよ！は、よく聞くけどわからないIT用語を、キャラクター会話と身近な例でやさしく解説するサイトです。'
    }
  ]
})

const heroCards = [
  {
    kicker: 'BEGINNER',
    title: 'IT用語をやさしく',
    text: '会話で読み進める',
    to: '/article/it-term/'
  },
  {
    kicker: 'ORIGIN',
    title: 'IT語源ものがたり',
    text: 'ことばの誕生ストーリー',
    to: '/article/name-origin/'
  },
  {
    kicker: 'SEARCH',
    title: 'ことば検索',
    text: '気になる用語へ',
    to: '/search'
  }
]

const newsItems = [
  {
    date: '2026-05-28',
    label: '2026.05.28',
    category: 'Update',
    image: '/about/about-character-mesania-soft.png',
    alt: 'メサニア',
    title: 'aboutページをリニューアルしました',
    text: '淡いキービジュアルと、読みやすいセクション構成に整えました。'
  },
  {
    date: '2026-05-20',
    label: '2026.05.20',
    category: 'Guide',
    image: '/about/about-character-yui-soft.png',
    alt: 'ユイ',
    title: 'はじめての人向けガイドを公開中',
    text: 'IT用語を、読み始めやすい順番でたどれる入口を用意しています。'
  },
  {
    date: '2026-05-10',
    label: '2026.05.10',
    category: 'Pick Up',
    image: '/about/about-story-official.png',
    alt: '会話しながら学ぶ記事のイメージ',
    title: '連載を拡充中',
    text: 'ITことば帖、IT語源ものがたり、セキュリティ事件簿、CSSアニメ図鑑の4つの連載で、記事を順次追加しています。'
  }
]

const features = [
  {
    number: '01',
    title: 'キャラクターの対話形式',
    description: '親しみやすい対話形式で解説を進めます。キャラクターの掛け合いを通じて、難しい用語もすんなり理解できます。'
  },
  {
    number: '02',
    title: '1記事1テーマで読みやすい',
    description: '1つの記事で1つの用語に焦点を当て、理解しやすい量に分けて解説。「欲張りすぎない」のがポイントです。'
  },
  {
    number: '03',
    title: '身近な例で解説',
    description: '身近なアプリやサービスの例を使って解説。日常の体験と結びつけることで、用語の意味がすっと入ってきます。'
  },
  {
    number: '04',
    title: 'どの記事からでもOK',
    description: '各記事は独立しているので、気になった用語からどれでも読めます。順番を気にする必要はありません。'
  }
]

const characters = [
  {
    name: 'メサニア',
    nameEn: 'Mesania',
    role: 'Guide / 案内役',
    image: '/about/about-character-mesania-soft.png',
    text: 'むずかしい言葉を、やさしい説明に直す案内役です。'
  },
  {
    name: 'ユイ',
    nameEn: 'Yui',
    role: 'Learner / 学び役',
    image: '/about/about-character-yui-soft.png',
    text: '読者の代わりに「それって何？」と聞いてくれる学び役です。'
  }
]

const courses = [
  {
    number: '01',
    title: '日常で出会うIT用語',
    text: 'Wi-Fi、クラウド、Cookie。毎日見かけるのに意味がわからない用語を解説しています。',
    topics: ['Wi-Fi', 'クラウド', 'Cookie', 'キャッシュ'],
    to: '/article/it-term/'
  },
  {
    number: '02',
    title: 'セキュリティの用語',
    text: 'フィッシング、二段階認証、暗号化。知らないと困るセキュリティ用語を解説しています。',
    topics: ['アカウント', 'パスワード', '二段階認証', 'ログイン'],
    to: '/article/it-term/'
  },
  {
    number: '03',
    title: 'IT語源ものがたり',
    text: 'バグ、Bluetooth、Amazon。意外と面白いIT用語やサービス名の由来を紹介しています。',
    topics: ['バグの由来', 'Bluetoothの由来', 'Amazonの由来', 'Cookieの由来'],
    to: '/article/name-origin/'
  },
  {
    number: '04',
    title: 'ニュースで聞くIT用語',
    text: 'AI、DX、IoT。ニュースで飛び交う用語の意味をわかりやすく解説します。準備中の項目です。',
    topics: ['AI', '生成AI', 'IoT', 'DX'],
    to: '#about-roadmap'
  }
]

const courseSchedule = [
  { day: '01', title: 'IT WORDS', note: '公開中' },
  { day: '02', title: 'SECURITY', note: '公開中' },
  { day: '03', title: 'HISTORY', note: '公開中' },
  { day: '04', title: 'TOPICS', note: '準備中' }
]

const roadmap = [
  {
    timing: 'Phase 1',
    title: 'プログラミング用語',
    description: '変数、関数、バグ。プログラミングの勉強を始めたときに最初につまずく用語を解説します。'
  },
  {
    timing: 'Phase 2',
    title: '比較で理解するIT用語',
    description: 'WindowsとMac、有線と無線、買い切りとサブスク。似たものの違いを比べて理解します。'
  },
  {
    timing: 'Phase 3',
    title: '気づかないうちに関わっているIT用語',
    description: 'フィルターバブル、ダークパターン、ターゲティング広告。日常のサービスで起きている仕組みを知ります。'
  }
]

</script>

<style scoped>
.about-slow-start-page {
  --slow-pink: #F8C8DC;
  --slow-cream: #FFF8E7;
  --slow-beige: #E8D5B7;
  --slow-radius: 16px;
  /* グローバルトークン（app.vue）のエイリアス。色の実値はapp.vueで管理する */
  --about-pink: var(--tone-about-pink);
  --about-rose: var(--tone-about-rose);
  --about-yellow: var(--tone-about-yellow);
  --about-blue: var(--tone-about-blue);
  --about-ink: var(--tone-about-ink);
  --about-muted: var(--tone-about-muted);
  --about-line: var(--tone-about-line);
  min-height: 100vh;
  overflow-x: clip;
  color: var(--about-ink);
  background:
    radial-gradient(circle, rgba(244, 124, 158, 0.13) 1px, transparent 1.5px) 0 0 / 30px 30px,
    #fff;
  font-family: "M PLUS Rounded 1c", system-ui, sans-serif;
}

/* 共通ヘッダー/フッターは表示する。
   以前は display:none で全部消していたが、サイト内の連続性のため復帰。 */

.about-kv {
  position: relative;
  min-height: 100svh;
  overflow: hidden;
  background: #dff5ff;
}

.about-kv--extended {
  min-height: 145svh;
}

.about-kv__visual {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  filter: saturate(1.12) contrast(1.04);
  object-fit: cover;
  object-position: center top;
}

.about-kv__shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 36%),
    linear-gradient(90deg, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 34%);
  pointer-events: none;
}

.about-kv::after {
  content: "";
  position: absolute;
  inset: auto -8vw -1px -8vw;
  height: clamp(92px, 14vw, 190px);
  background: #fff;
  clip-path: ellipse(58% 72% at 52% 100%);
}

.about-kv__logo {
  position: absolute;
  z-index: 2;
  left: 50%;
  top: 52svh;
  width: min(680px, 84vw);
  /* --kv-px/--kv-py はマウスパララックス（JS）が .about-kv に設定する */
  transform: translate(calc(-50% + var(--kv-px, 0px)), calc(-50% + var(--kv-py, 0px)));
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  text-align: center;
  color: #fff;
}

.about-kv__logo span {
  display: block;
  margin-bottom: 0.35rem;
  color: #fff;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.about-kv__logo h1 {
  margin: 0;
  color: #fff;
  /* 5文字が必ず1行に収まるサイズ。折り返すと「めされ／よ！」と不格好に割れる */
  font-size: clamp(2.6rem, 7.4vw, 6.5rem);
  line-height: 0.9;
  font-weight: 900;
  letter-spacing: 0;
  white-space: nowrap;
  -webkit-text-stroke: clamp(2px, 0.5vw, 5px) var(--about-rose);
  paint-order: stroke fill;
}

.about-kv__logo p {
  display: inline-flex;
  margin: 0.45rem 0 0;
  padding: 0.16rem 1rem;
  color: #fff;
  background: rgba(244, 124, 158, 0.78);
  border-radius: 999px;
  font-size: clamp(0.84rem, 1.8vw, 1.1rem);
  font-weight: 900;
  letter-spacing: 0.28em;
}

.about-kv__onair {
  position: absolute;
  z-index: 2;
  right: clamp(1rem, 7vw, 5.5rem);
  top: calc(100svh - clamp(12rem, 18vw, 15rem));
  display: grid;
  width: clamp(128px, 16vw, 184px);
  aspect-ratio: 1;
  place-items: center;
  align-content: center;
  color: #fff;
  text-align: center;
  background: rgba(244, 124, 158, 0.82);
  border: 5px solid rgba(255, 255, 255, 0.75);
  border-radius: 44% 56% 48% 52%;
}

.about-kv__onair span,
.about-kv__onair small {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.18em;
}

.about-kv__onair strong {
  font-size: clamp(2rem, 4vw, 3.1rem);
  line-height: 0.95;
  font-weight: 300;
  letter-spacing: 0.03em;
}

.about-information-links {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.65rem;
  width: min(900px, 100%);
  margin: 1rem auto 0;
}

.about-kv-card {
  display: grid;
  gap: 0.18rem;
  min-height: 86px;
  padding: 1rem;
  color: var(--about-ink);
  text-decoration: none;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.86);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.about-kv-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.94);
}

.about-kv-card span {
  color: var(--about-rose);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.16em;
}

.about-kv-card strong {
  font-size: 1.02rem;
  line-height: 1.3;
}

.about-kv-card small {
  color: var(--about-muted);
  font-size: 0.76rem;
  font-weight: 700;
}

.about-section {
  position: relative;
  overflow: hidden;
  padding: clamp(4rem, 8vw, 7rem) 1rem;
}

/* 波で上端がへこむ分、見出しが詰まって見えないよう padding-top を厚めに */
.about-section--wave-top {
  padding-top: clamp(7rem, 13vw, 11rem);
}

.about-section--wave-top::before {
  content: "";
  position: absolute;
  z-index: 0;
  top: -1px;
  left: -6vw;
  width: 112vw;
  height: clamp(54px, 7vw, 104px);
  /* 上端は全幅で直線、下端だけ下向きアーチ。
     左右でも上のセクション色が続くので別色の隙間が出ない */
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
  pointer-events: none;
  /* 上のセクションのドットパターンを波形にも引き継ぐ */
  background:
    var(--about-wave-dots, transparent),
    var(--about-wave-fill, inherit);
}

.about-section-ornaments {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.about-section-ornaments span {
  position: absolute;
  display: block;
  opacity: 0.52;
}

.about-section-ornaments span:nth-child(1) {
  top: 18%;
  right: 9%;
  width: 1.45rem;
  height: 1.45rem;
  background:
    linear-gradient(var(--about-pink), var(--about-pink)) 50% 0 / 22% 100% no-repeat,
    linear-gradient(var(--about-pink), var(--about-pink)) 0 50% / 100% 22% no-repeat;
  transform: rotate(12deg);
}

.about-section-ornaments span:nth-child(2) {
  left: 10%;
  bottom: 18%;
  width: clamp(7rem, 16vw, 13rem);
  aspect-ratio: 1;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(119, 119, 144, 0.16) 1px, transparent 1.6px) 0 0 / 7px 7px;
}

.about-section-ornaments span:nth-child(3) {
  top: 34%;
  left: 78%;
  width: 0.62rem;
  height: 0.62rem;
  background: var(--about-yellow);
  border-radius: 999px;
  box-shadow:
    1.4rem 1.8rem 0 rgba(155, 223, 243, 0.9),
    -1.7rem 2.5rem 0 rgba(244, 124, 158, 0.72);
}

/* 追加アクセント: + マーク (左上) */
.about-section-ornaments span:nth-child(4) {
  top: 22%;
  left: 8%;
  width: 1.1rem;
  height: 1.1rem;
  opacity: 0.42;
  background:
    linear-gradient(var(--about-yellow), var(--about-yellow)) 50% 0 / 22% 100% no-repeat,
    linear-gradient(var(--about-yellow), var(--about-yellow)) 0 50% / 100% 22% no-repeat;
  transform: rotate(-8deg);
}

/* 追加アクセント: ドット円 (右下) */
.about-section-ornaments span:nth-child(5) {
  right: 6%;
  bottom: 12%;
  width: clamp(5rem, 11vw, 9rem);
  aspect-ratio: 1;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(244, 124, 158, 0.18) 1px, transparent 1.6px) 0 0 / 6px 6px;
  opacity: 0.6;
}

/* 追加アクセント: 小さい + (右中央寄り) */
.about-section-ornaments span:nth-child(6) {
  top: 62%;
  right: 22%;
  width: 0.85rem;
  height: 0.85rem;
  opacity: 0.46;
  background:
    linear-gradient(var(--about-rose), var(--about-rose)) 50% 0 / 22% 100% no-repeat,
    linear-gradient(var(--about-rose), var(--about-rose)) 0 50% / 100% 22% no-repeat;
  transform: rotate(18deg);
}

/* 追加アクセント: 青ドット 3つ (左下寄り) */
.about-section-ornaments span:nth-child(7) {
  top: 76%;
  left: 36%;
  width: 0.46rem;
  height: 0.46rem;
  background: var(--about-blue);
  border-radius: 999px;
  opacity: 0.7;
  box-shadow:
    1.1rem -0.4rem 0 rgba(155, 223, 243, 0.7),
    2rem 0.6rem 0 rgba(244, 124, 158, 0.6);
}

.about-section--white {
  background:
    radial-gradient(circle, rgba(244, 124, 158, 0.13) 1px, transparent 1.5px) 0 0 / 30px 30px,
    radial-gradient(circle, rgba(155, 223, 243, 0.16) 1px, transparent 1.5px) 15px 15px / 30px 30px,
    #fff;
}

.about-section--features {
  /* 上の News 白セクションのピンク+青ドットを引き継ぐ */
  --about-wave-fill: #fff;
  --about-wave-dots:
    radial-gradient(circle, rgba(244, 124, 158, 0.13) 1px, transparent 1.5px) 0 0 / 30px 30px,
    radial-gradient(circle, rgba(155, 223, 243, 0.16) 1px, transparent 1.5px) 15px 15px / 30px 30px;
  /* 本体の起点をクリーム色にして、白い波の輪郭が見えるようにする */
  background:
    radial-gradient(circle, rgba(244, 124, 158, 0.13) 1px, transparent 1.5px) 0 0 / 30px 30px,
    radial-gradient(circle, rgba(155, 223, 243, 0.16) 1px, transparent 1.5px) 15px 15px / 30px 30px,
    linear-gradient(180deg, #fff7ee 0%, #fff0f6 100%);
}

.about-section--story {
  /* 上の features セクションの淡桜から始める */
  --about-wave-fill: #fff0f6;
  --about-wave-dots: radial-gradient(circle, rgba(244, 124, 158, 0.13) 1px, transparent 1.5px) 0 0 / 30px 30px;
  overflow: hidden;
  color: #fff;
  /* 底辺を青系(b8d6f6)で終え、次の桜ピンクのキャラとコントラスト */
  background:
    radial-gradient(circle at 18% 22%, rgba(255, 255, 255, 0.2), transparent 24%),
    radial-gradient(circle at 82% 18%, rgba(244, 124, 158, 0.24), transparent 22%),
    radial-gradient(circle, rgba(255, 255, 255, 0.26) 1px, transparent 1.6px) 0 0 / 34px 34px,
    linear-gradient(180deg, #fff0f6 0%, #9bdff3 14%, #b8d6f6 100%);
}

.about-section--pink {
  /* 上の読み方セクションの青系底辺の白ドットを引き継ぐ */
  --about-wave-fill: #b8d6f6;
  --about-wave-dots: radial-gradient(circle, rgba(255, 255, 255, 0.26) 1px, transparent 1.6px) 0 0 / 34px 34px;
  /* 波の青 #b8d6f6 から本体の桜ピンクへ短く強いグラデで上下のコントラストを残す */
  background:
    radial-gradient(circle, rgba(255, 255, 255, 0.36) 1px, transparent 1.5px) 0 0 / 32px 32px,
    linear-gradient(180deg, #b8d6f6 0%, #f3b8ce 6%, var(--about-pink) 18%, var(--about-pink) 100%);
}

.about-section--yellow {
  /* 上の characters ピンクセクションの白ドットを引き継ぐ */
  --about-wave-fill: var(--about-pink);
  --about-wave-dots: radial-gradient(circle, rgba(255, 255, 255, 0.36) 1px, transparent 1.5px) 0 0 / 32px 32px;
  /* 波の桜ピンクから本体黄色へ滑らかに繋ぐ */
  background:
    radial-gradient(circle, rgba(255, 255, 255, 0.36) 1px, transparent 1.5px) 0 0 / 32px 32px,
    linear-gradient(180deg, var(--about-pink) 0%, var(--about-yellow) 14%, var(--about-yellow) 100%);
}

.about-section--roadmap {
  /* 上の courses 黄セクションの白ドットを引き継ぐ */
  --about-wave-fill: var(--about-yellow);
  --about-wave-dots: radial-gradient(circle, rgba(255, 255, 255, 0.36) 1px, transparent 1.5px) 0 0 / 32px 32px;
  color: #fff;
  /* 旧 Special のピンク→黄グラデを Roadmap に移植 (波の黄から滑らかに) */
  background:
    radial-gradient(circle, rgba(255, 255, 255, 0.28) 1px, transparent 1.5px) 0 0 / 30px 30px,
    radial-gradient(circle at 14% 18%, rgba(255, 255, 255, 0.28), transparent 24%),
    linear-gradient(180deg, var(--about-yellow) 0%, rgba(244, 124, 158, 0.96) 12%, rgba(255, 169, 190, 0.92) 54%, rgba(255, 212, 81, 0.92) 100%);
}

.about-section--roadmap .about-section-lead {
  color: rgba(255, 255, 255, 0.94);
}

.about-section--special {
  /* 上の roadmap グレーセクションの青ドットを引き継ぐ */
  --about-wave-fill: #f5f5f5;
  --about-wave-dots: radial-gradient(circle, rgba(155, 223, 243, 0.14) 1px, transparent 1.5px) 0 0 / 34px 34px;
  color: #fff;
  /* 波のグレー #f5f5f5 から本体ピンク・黄グラデへ滑らかに繋ぐ */
  background:
    radial-gradient(circle, rgba(255, 255, 255, 0.28) 1px, transparent 1.5px) 0 0 / 30px 30px,
    radial-gradient(circle at 14% 18%, rgba(255, 255, 255, 0.28), transparent 24%),
    linear-gradient(180deg, #f5f5f5 0%, rgba(244, 124, 158, 0.96) 12%, rgba(255, 169, 190, 0.92) 54%, rgba(255, 212, 81, 0.92) 100%);
}

#about-profile {
  /* 上の special セクションの白ドットを引き継ぐ */
  --about-wave-fill: #ffd451;
  --about-wave-dots: radial-gradient(circle, rgba(255, 255, 255, 0.28) 1px, transparent 1.5px) 0 0 / 30px 30px;
  /* 波の黄から本体の白への縦グラデで段差を解消 */
  background:
    radial-gradient(circle, rgba(244, 124, 158, 0.13) 1px, transparent 1.5px) 0 0 / 30px 30px,
    radial-gradient(circle, rgba(155, 223, 243, 0.16) 1px, transparent 1.5px) 15px 15px / 30px 30px,
    linear-gradient(180deg, #ffd451 0%, #fff8eb 12%, #fff 28%);
}

.about-section__inner {
  position: relative;
  z-index: 1;
  width: min(980px, 100%);
  margin: 0 auto;
}

.about-section-title {
  margin-bottom: clamp(2rem, 4vw, 3rem);
  text-align: center;
}

.about-section-title span {
  display: block;
  color: #777790;
  font-size: clamp(2.3rem, 6vw, 5rem);
  line-height: 0.9;
  font-weight: 300;
  letter-spacing: 0.02em;
}

.about-section-title h2 {
  position: relative;
  display: inline-block;
  margin: 0.5rem 0 0;
  padding-bottom: 0.72rem;
  color: var(--about-ink);
  font-size: clamp(1.15rem, 2.4vw, 1.7rem);
  line-height: 1.45;
  font-weight: 900;
}

.about-section-title h2::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 0;
  width: min(8rem, 72%);
  height: 0.34rem;
  transform: translateX(-50%);
  background:
    repeating-radial-gradient(circle at 0.32rem 50%, var(--about-rose) 0 0.13rem, transparent 0.14rem 0.64rem) 0 50% / 0.64rem 100%;
  opacity: 0.72;
}

.about-section-title--light span,
.about-section-title--light h2 {
  color: #fff;
}

.about-section-title--light h2::after {
  background:
    repeating-radial-gradient(circle at 0.32rem 50%, rgba(255, 255, 255, 0.92) 0 0.13rem, transparent 0.14rem 0.64rem) 0 50% / 0.64rem 100%;
  opacity: 0.9;
}

.about-news-list {
  display: grid;
  gap: 0.85rem;
  width: min(760px, 100%);
  margin: 0 auto;
}

.about-news-card {
  position: relative;
  display: grid;
  grid-template-columns: 4.8rem minmax(0, 1fr);
  gap: 0.85rem;
  align-items: center;
  min-height: 96px;
  padding: 0.82rem 1.2rem 0.82rem 0.8rem;
  background: #fff7f9;
  border-radius: 999px 24px 24px 999px;
  border: 1px solid rgba(244, 124, 158, 0.08);
}

.about-news-card:nth-child(2) {
  background: #fffbe6;
}

.about-news-card:nth-child(3) {
  background: #eef7ff;
}

.about-news-card__thumb {
  width: 4.5rem;
  height: 4.5rem;
  margin: 0;
  overflow: hidden;
  border: 4px solid #fff;
  border-radius: 999px;
}

.about-news-card__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.about-news-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  align-items: center;
}

.about-news-card time {
  color: var(--about-muted);
  font-size: 0.78rem;
  font-weight: 800;
}

.about-news-card__category {
  display: inline-flex;
  min-height: 1.35rem;
  align-items: center;
  padding: 0.12rem 0.5rem;
  color: var(--about-rose);
  background: rgba(255, 255, 255, 0.7);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.about-news-card h3 {
  margin: 0.18rem 0 0;
  color: var(--about-ink);
  font-size: 0.98rem;
  line-height: 1.45;
  font-weight: 900;
}

.about-news-card p {
  margin: 0.2rem 0 0;
  color: var(--about-muted);
  font-size: 0.86rem;
  line-height: 1.6;
}

.about-feature-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.about-feature-card {
  min-height: 178px;
  padding: 1.25rem;
  background: #fff;
  border: 1px solid rgba(244, 124, 158, 0.16);
  border-radius: 8px;
}

.about-feature-card span {
  color: var(--about-rose);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.18em;
}

.about-feature-card h3 {
  margin: 0.45rem 0 0;
  color: var(--about-ink);
  font-size: 1.16rem;
  font-weight: 900;
}

.about-feature-card p {
  margin: 0.55rem 0 0;
  color: var(--about-muted);
  font-size: 0.92rem;
  line-height: 1.85;
  font-weight: 700;
}

.about-more-link,
.about-pill-link {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  padding: 0.55rem 1.55rem;
  color: var(--about-ink);
  text-decoration: none;
  background: #fff;
  border: 2px solid var(--about-ink);
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.about-more-link {
  margin: 2rem auto 0;
  display: flex;
  width: fit-content;
}

.about-more-link:hover,
.about-pill-link:hover {
  transform: translateY(-3px);
}

.about-wave {
  position: absolute;
  left: -5vw;
  width: 110vw;
  height: clamp(56px, 8vw, 110px);
  background: var(--about-wave-fill, inherit);
  clip-path: ellipse(58% 72% at 50% 0%);
}

.about-wave--top {
  top: -1px;
}

.about-story-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 0.78fr);
  gap: clamp(1.4rem, 4vw, 3rem);
  align-items: center;
}

.about-story-layout .about-section-title {
  grid-column: 1 / -1;
}

.about-story-heading-line {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(1rem, 2.4vw, 1.6rem);
}

.about-story-frame {
  margin: 0;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.25);
  border: 8px solid rgba(255, 255, 255, 0.7);
  border-radius: 18px;
}

.about-story-frame img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.about-story-copy {
  color: #fff;
}

.about-step-badge {
  display: inline-flex;
  margin-bottom: 1rem;
  padding: 0.45rem 0.9rem;
  color: #fff;
  border: 2px solid rgba(255, 255, 255, 0.72);
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.12em;
}

.about-story-copy h3 {
  margin: 0;
  font-size: clamp(1.55rem, 3.2vw, 2.5rem);
  line-height: 1.25;
  font-weight: 900;
}

.about-story-copy p {
  margin: 1rem 0 1.5rem;
  font-size: 0.98rem;
  line-height: 2;
  font-weight: 700;
}

.about-character-lead {
  width: min(720px, 100%);
  margin: -1rem auto 1.4rem;
  color: rgba(255, 255, 255, 0.94);
  text-align: center;
  font-size: 0.98rem;
  line-height: 1.9;
  font-weight: 800;
}

/* 参照のスロウスタート公式風: デュオ画像を中央に置き、両端に名札 */
 

/* タブレット以下: 縦並びに */
.about-character-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1rem, 2vw, 1.4rem);
  width: min(920px, 100%);
  margin: 0 auto;
}

.about-character-tile {
  --character-accent: var(--about-rose);
  display: grid;
  grid-template-columns: minmax(10rem, 0.92fr) minmax(0, 1fr);
  min-width: 0;
  overflow: hidden;
  color: var(--about-ink);
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 8px;
}

.about-character-tile.is-learner {
  --character-accent: #5eb8dc;
}

.about-character-tile__portrait {
  display: grid;
  min-height: clamp(16rem, 24vw, 21rem);
  margin: 0;
  padding: 0.9rem;
  background:
    radial-gradient(circle at 48% 18%, rgba(255, 255, 255, 0.92), transparent 34%),
    linear-gradient(180deg, rgba(255, 248, 251, 0.96), rgba(255, 223, 235, 0.78));
}

.about-character-tile.is-learner .about-character-tile__portrait {
  background:
    radial-gradient(circle at 48% 18%, rgba(255, 255, 255, 0.92), transparent 34%),
    linear-gradient(180deg, rgba(246, 253, 255, 0.96), rgba(209, 242, 252, 0.78));
}

/* 正方形の立ち絵素材を「角丸の白枠つき写真」として収める。
   端までべったり貼ると頭が枠ギリギリになり窮屈に見える */
.about-character-tile__portrait img {
  width: 100%;
  height: 100%;
  max-height: 21rem;
  object-fit: cover;
  object-position: center 22%;
  border-radius: var(--radius-lg);
  border: 3px solid rgba(255, 255, 255, 0.88);
}

.about-character-tile__body {
  display: grid;
  align-content: center;
  min-width: 0;
  padding: clamp(1.1rem, 2.5vw, 1.7rem);
}

.about-character-tile span {
  color: var(--character-accent);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.about-character-tile h3 {
  display: grid;
  gap: 0.08rem;
  margin: 0.3rem 0 0;
  color: var(--about-ink);
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  line-height: 1.15;
  font-weight: 900;
}

.about-character-tile h3 small {
  color: var(--about-muted);
  font-size: 0.75rem;
  line-height: 1.2;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.about-character-tile p {
  margin: 0.9rem 0 0;
  color: var(--about-muted);
  font-size: 0.95rem;
  line-height: 1.85;
  font-weight: 700;
}

.about-course-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.about-course-lineup {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  padding: 0;
  margin: 0 0 1rem;
  list-style: none;
}

.about-course-lineup li {
  min-height: 92px;
  display: grid;
  align-content: center;
  gap: 0.16rem;
  padding: 0.9rem;
  color: var(--about-ink);
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 8px;
}

.about-course-lineup span {
  color: var(--about-rose);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.18em;
}

.about-course-lineup strong,
.about-course-lineup small {
  display: block;
}

.about-course-lineup strong {
  font-size: 1rem;
  font-weight: 900;
}

.about-course-lineup small {
  color: #777790;
  font-size: 0.76rem;
  font-weight: 800;
}

.about-course-card {
  position: relative;
  min-height: 210px;
  display: grid;
  align-content: end;
  padding: 1.3rem;
  overflow: hidden;
  color: var(--about-ink);
  text-decoration: none;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 8px;
}

.about-course-card.is-disabled {
  cursor: default;
}

.about-course-card::before {
  content: "";
  position: absolute;
  top: -34px;
  right: -28px;
  width: 96px;
  height: 96px;
  background: var(--about-pink);
  border-radius: 999px;
  opacity: 0.55;
}

.about-course-card:nth-child(2)::before {
  background: var(--about-blue);
}

.about-course-card:nth-child(3)::before {
  background: #b9edc3;
}

.about-course-card span {
  color: var(--about-rose);
  font-size: 3.6rem;
  line-height: 0.8;
  font-weight: 300;
}

.about-course-card h3 {
  margin: 0.7rem 0 0;
  font-size: 1.25rem;
  font-weight: 900;
}

.about-course-card p {
  margin: 0.5rem 0 0;
  color: var(--about-muted);
  font-size: 0.9rem;
  line-height: 1.75;
  font-weight: 700;
}

.about-course-card ul {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  padding: 0;
  margin: 0.85rem 0 0;
  list-style: none;
}

.about-course-card li {
  padding: 0.22rem 0.52rem;
  color: var(--about-rose);
  background: rgba(255, 255, 255, 0.72);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 900;
}

.about-section-lead {
  max-width: 38rem;
  margin: -1.2rem auto 2rem;
  color: var(--about-muted);
  text-align: center;
  line-height: 1.8;
  font-weight: 800;
}

.about-roadmap-board,
.about-profile-card {
  width: min(820px, 100%);
  margin: 0 auto;
  padding: clamp(1.3rem, 3vw, 2.2rem);
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(244, 124, 158, 0.14);
  border-radius: 8px;
}

.about-profile-card {
  display: grid;
  grid-template-columns: 8rem minmax(0, 1fr);
  gap: clamp(1rem, 3vw, 1.8rem);
  align-items: center;
}

.about-profile-card > h3,
.about-profile-card > p {
  display: none;
}

.about-profile-avatar {
  width: clamp(6.4rem, 14vw, 8rem);
  aspect-ratio: 1;
  overflow: hidden;
  border: 5px solid #fff;
  border-radius: 999px;
}

.about-profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.about-profile-copy span {
  color: var(--about-rose);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.about-profile-quote {
  color: var(--about-rose) !important;
  font-style: italic;
}

.about-profile-note {
  margin-top: 0.7rem;
  font-size: 0.82rem;
  line-height: 1.7;
  color: rgba(89, 89, 111, 0.74);
  font-weight: 500;
  font-style: italic;
}

.about-profile-note::before {
  content: "※ ";
  color: var(--about-rose);
  font-style: normal;
}

.about-roadmap-row {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: 1rem;
  padding: 1.15rem 0;
  border-bottom: 1px solid rgba(244, 124, 158, 0.16);
}

.about-roadmap-row:first-child {
  padding-top: 0;
}

.about-roadmap-row:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.about-roadmap-row > span {
  color: var(--about-rose);
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.about-roadmap-row h3,
.about-profile-card h3 {
  margin: 0;
  color: var(--about-ink);
  font-size: clamp(1.2rem, 2.4vw, 1.75rem);
  font-weight: 900;
}

.about-roadmap-row p,
.about-profile-card p {
  margin: 0.45rem 0 0;
  color: var(--about-muted);
  font-size: 0.95rem;
  line-height: 1.85;
  font-weight: 700;
}

.about-special-strip,
.about-resource-shelf {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

.about-special-strip a {
  position: relative;
  min-height: 10rem;
  display: grid;
  align-content: end;
  overflow: hidden;
  padding: 1rem;
  color: #fff;
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 8px;
}

.about-special-strip a::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(180deg, rgba(41, 35, 63, 0.04), rgba(41, 35, 63, 0.72));
}

.about-special-strip img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.about-special-strip span,
.about-special-strip strong {
  position: relative;
  z-index: 2;
  display: block;
  font-weight: 900;
}

.about-special-strip span {
  color: rgba(255, 255, 255, 0.82);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.about-special-strip strong {
  margin-top: 0.2rem;
  font-size: 1.08rem;
}

.about-resource-shelf {
  margin-top: 0.75rem;
}

.about-resource-shelf article {
  min-height: 5.6rem;
  display: grid;
  align-content: center;
  gap: 0.18rem;
  padding: 0.9rem 1rem;
  color: var(--about-ink);
  text-decoration: none;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 8px;
}

.about-resource-shelf span {
  color: var(--about-rose);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.about-resource-shelf strong {
  font-size: 1rem;
  line-height: 1.3;
  font-weight: 900;
}

.about-resource-shelf small {
  color: var(--about-muted);
  font-size: 0.78rem;
  line-height: 1.5;
  font-weight: 700;
}

.about-finale {
  position: relative;
  padding: clamp(4.5rem, 8vw, 7rem) 1rem;
  color: #fff;
  text-align: center;
  background:
    radial-gradient(circle, rgba(255, 255, 255, 0.3) 1px, transparent 1.5px) 0 0 / 30px 30px,
    radial-gradient(circle at 85% 18%, rgba(255, 255, 255, 0.26), transparent 24%),
    linear-gradient(135deg, rgba(244, 124, 158, 0.96), rgba(255, 169, 190, 0.9) 48%, rgba(255, 212, 81, 0.92));
}

.about-finale__inner {
  display: grid;
  justify-items: center;
  gap: 0.9rem;
  width: min(680px, 100%);
  margin: 0 auto;
  padding: clamp(1.6rem, 4vw, 2.6rem) clamp(1rem, 4vw, 2rem);
}

.about-finale span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.36rem 0.82rem;
  color: rgba(255, 255, 255, 0.94);
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.62);
  border-radius: 999px;
  font-size: clamp(0.78rem, 1.2vw, 0.95rem);
  line-height: 1;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.about-finale h2 {
  max-width: 18em;
  margin: 0;
  font-size: clamp(1.65rem, 2.8vw, 2.45rem);
  line-height: 1.35;
  font-weight: 900;
  -webkit-text-stroke: 0;
  paint-order: stroke fill;
  text-wrap: balance;
}

.about-finale p {
  max-width: 42rem;
  margin: 0;
  font-size: clamp(0.95rem, 1.4vw, 1.05rem);
  font-weight: 800;
  line-height: 1.9;
}

.about-finale .about-pill-link {
  margin-top: 0.25rem;
}

.about-pill-link--white {
  color: var(--about-rose);
  border-color: #fff;
}

/* finale見出しのモバイル専用改行（「少しずつ」の途中で折れるのを防ぐ） */
.about-finale__br {
  display: none;
}

@media (max-width: 640px) {
  .about-finale__br {
    display: inline;
  }
}

:focus-visible {
  outline: 3px solid var(--about-blue);
  outline-offset: 4px;
}

@media (max-width: 1120px) {
  .about-information-links {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .about-kv__logo {
    top: 66svh;
  }
}

@media (max-width: 767px) {
  .about-kv {
    min-height: 780px;
  }

  .about-kv--extended {
    min-height: 780px;
  }

  .about-kv__visual {
    object-position: center top;
  }

  /* キャラの顔（画像の中段）に被らないよう、ロゴは上部の空に置く */
  .about-kv__logo {
    top: 26%;
  }

  .about-information-links,
  .about-character-list,
  .about-course-grid,
  .about-story-layout,
  .about-feature-grid,
  .about-special-strip,
  .about-resource-shelf {
    grid-template-columns: 1fr;
  }

  .about-course-lineup {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .about-kv-card {
    min-height: 72px;
  }

  .about-kv__onair {
    display: none;
  }

  .about-news-card {
    grid-template-columns: 58px minmax(0, 1fr);
    gap: 0.8rem;
    padding: 0.9rem;
    border-radius: 22px;
  }

  .about-news-card__thumb {
    width: 58px;
    height: 58px;
  }

  .about-character-tile {
    grid-template-columns: 1fr;
  }

  .about-character-tile__portrait {
    min-height: 17rem;
    padding-top: 1rem;
  }

  .about-roadmap-row {
    grid-template-columns: 1fr;
    gap: 0.35rem;
  }
}

@media (max-width: 480px) {
  .about-kv {
    min-height: 720px;
  }

  .about-kv--extended {
    min-height: 720px;
  }

  .about-kv__logo {
    top: 26%;
  }

  .about-kv__logo p {
    letter-spacing: 0.12em;
  }

}

/* ===========================================================
   Animations
   - Hero 入場: ページ読み込み時に自動で再生
   - セクション出現: スクロールで viewport に入ったとき発火 (.is-revealed)
   - ホバー: カード類の浮き上がり
   =========================================================== */

/* ----- Hero 入場 ----- */
@keyframes about-fade-up {
  from { opacity: 0; transform: translate3d(0, 24px, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes about-fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes about-zoom-in {
  from { opacity: 0; transform: scale(1.05); }
  to   { opacity: 1; transform: scale(1); }
}

.about-kv__visual {
  animation: about-zoom-in 1.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.about-kv__shade {
  animation: about-fade-in 1.6s ease both;
}

.about-kv__logo > span {
  animation: about-fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.3s both;
}

.about-kv__logo > h1 {
  animation: about-fade-up 1.05s cubic-bezier(0.22, 1, 0.36, 1) 0.45s both;
}

.about-kv__logo > p {
  animation: about-fade-up 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.6s both;
}

/* ----- セクション出現アニメーション (スクロールトリガー) ----- */
.about-section,
.about-finale {
  --reveal-base-delay: 0.05s;
  --reveal-step: 0.09s;
}

/* タイトル: 下から上にスケールも交えて登場 */
.about-section .about-section-title,
.about-finale__inner > * {
  opacity: 0;
  transform: translate3d(0, 56px, 0) scale(0.94);
  transition: opacity 1.1s cubic-bezier(0.22, 1, 0.36, 1),
              transform 1.1s cubic-bezier(0.22, 1, 0.36, 1);
}

.about-section .about-section-title.is-revealed,
.about-finale.is-revealed .about-finale__inner > * {
  opacity: 1;
  transform: translate3d(0, 0, 0) scale(1);
}

.about-finale.is-revealed .about-finale__inner > *:nth-child(1) { transition-delay: 0s; }
.about-finale.is-revealed .about-finale__inner > *:nth-child(2) { transition-delay: 0.1s; }
.about-finale.is-revealed .about-finale__inner > *:nth-child(3) { transition-delay: 0.2s; }
.about-finale.is-revealed .about-finale__inner > *:nth-child(4) { transition-delay: 0.3s; }

/* 共通: セクション内のリード文と主要ブロック - 大きめに下から */
.about-section .about-section-lead,
.about-section .about-news-list,
.about-section .about-information-links,
.about-section .about-feature-grid,
.about-section .about-story-frame,
.about-section .about-story-copy,
.about-section .about-character-list,
.about-section .about-course-lineup,
.about-section .about-course-grid,
.about-section .about-roadmap-board,
.about-section .about-profile-card {
  opacity: 0;
  transform: translate3d(0, 48px, 0);
  transition: opacity 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.15s,
              transform 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.15s;
}

.about-section .about-section-lead.is-revealed,
.about-section .about-news-list.is-revealed,
.about-section .about-information-links.is-revealed,
.about-section .about-feature-grid.is-revealed,
.about-section .about-story-frame.is-revealed,
.about-section .about-story-copy.is-revealed,
.about-section .about-character-list.is-revealed,
.about-section .about-course-lineup.is-revealed,
.about-section .about-course-grid.is-revealed,
.about-section .about-roadmap-board.is-revealed,
.about-section .about-profile-card.is-revealed {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

/* スタガー: 子要素 (カード) を順番に出す - 強め
   fill は backwards にする。both だと終了後もキーフレームの transform が
   効き続け、カードの hover 浮き上がりや3Dチルトを上書きしてしまう */
.about-section .about-news-list.is-revealed > *,
.about-section .about-information-links.is-revealed > *,
.about-section .about-feature-grid.is-revealed > *,
.about-section .about-course-lineup.is-revealed > *,
.about-section .about-course-grid.is-revealed > *,
.about-section .about-roadmap-board.is-revealed > * {
  animation: about-card-pop 0.95s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

@keyframes about-card-pop {
  from {
    opacity: 0;
    transform: translate3d(0, 42px, 0) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

.about-section .about-news-list.is-revealed > *:nth-child(1),
.about-section .about-information-links.is-revealed > *:nth-child(1),
.about-section .about-feature-grid.is-revealed > *:nth-child(1),
.about-section .about-course-lineup.is-revealed > *:nth-child(1),
.about-section .about-course-grid.is-revealed > *:nth-child(1),
.about-section .about-roadmap-board.is-revealed > *:nth-child(1) { animation-delay: 0.25s; }

.about-section .about-news-list.is-revealed > *:nth-child(2),
.about-section .about-information-links.is-revealed > *:nth-child(2),
.about-section .about-feature-grid.is-revealed > *:nth-child(2),
.about-section .about-course-lineup.is-revealed > *:nth-child(2),
.about-section .about-course-grid.is-revealed > *:nth-child(2),
.about-section .about-roadmap-board.is-revealed > *:nth-child(2) { animation-delay: 0.4s; }

.about-section .about-news-list.is-revealed > *:nth-child(3),
.about-section .about-information-links.is-revealed > *:nth-child(3),
.about-section .about-feature-grid.is-revealed > *:nth-child(3),
.about-section .about-course-lineup.is-revealed > *:nth-child(3),
.about-section .about-course-grid.is-revealed > *:nth-child(3),
.about-section .about-roadmap-board.is-revealed > *:nth-child(3) { animation-delay: 0.55s; }

.about-section .about-news-list.is-revealed > *:nth-child(4),
.about-section .about-information-links.is-revealed > *:nth-child(4),
.about-section .about-feature-grid.is-revealed > *:nth-child(4),
.about-section .about-course-lineup.is-revealed > *:nth-child(4),
.about-section .about-course-grid.is-revealed > *:nth-child(4),
.about-section .about-roadmap-board.is-revealed > *:nth-child(4) { animation-delay: 0.7s; }

/* Character 名札の左右からスライド (距離大きく) */
@keyframes about-slide-from-left {
  from { opacity: 0; transform: translate3d(-80px, 0, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes about-slide-from-right {
  from { opacity: 0; transform: translate3d(80px, 0, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}

/* ===========================================================
   セクション別の登場演出
   - 全部同じフェードアップだと単調なので、内容に合わせて変える
   =========================================================== */

/* News: カードが左右交互にスライドイン */
.about-section .about-news-list.is-revealed > *:nth-child(odd) {
  animation-name: about-slide-from-left;
}

.about-section .about-news-list.is-revealed > *:nth-child(even) {
  animation-name: about-slide-from-right;
}

/* おすすめ導線: トランプを配るように回転しながら着地 */
.about-section .about-information-links.is-revealed > * {
  animation-name: about-deal-in;
}

@keyframes about-deal-in {
  0%   { opacity: 0; transform: translate3d(0, 52px, 0) rotate(-7deg) scale(0.88); }
  65%  { opacity: 1; transform: translate3d(0, -4px, 0) rotate(2deg) scale(1.02); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg) scale(1); }
}

/* 特徴カード: 縦にパタッと起き上がるフリップ */
.about-section .about-feature-grid.is-revealed > * {
  animation-name: about-flip-in;
}

@keyframes about-flip-in {
  from { opacity: 0; transform: perspective(820px) rotateX(-32deg) translate3d(0, 26px, 0); }
  to   { opacity: 1; transform: perspective(820px) rotateX(0deg) translate3d(0, 0, 0); }
}

/* テーマカード: ぽよんと弾むズーム */
.about-section .about-course-grid.is-revealed > * {
  animation-name: about-pop-bounce;
  animation-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes about-pop-bounce {
  0%   { opacity: 0; transform: scale(0.72); }
  70%  { opacity: 1; transform: scale(1.05); }
  100% { opacity: 1; transform: scale(1); }
}

/* ロードマップ: タイムライン風に左から流れ込む */
.about-section .about-roadmap-board.is-revealed > * {
  animation-name: about-slide-from-left;
}

/* キャラクター: メサニアは左から、ユイは右から */
.about-section .about-character-list.is-revealed > *:first-child {
  animation: about-slide-from-left 1.05s cubic-bezier(0.22, 1, 0.36, 1) 0.2s backwards;
}

.about-section .about-character-list.is-revealed > *:last-child {
  animation: about-slide-from-right 1.05s cubic-bezier(0.22, 1, 0.36, 1) 0.38s backwards;
}

/* 見出し: 英語キッカーは字間が締まりながら静かにフェードイン
   （spanはdisplay: blockのまま＝日本語見出しの上に縦並びを維持） */
.about-section .about-section-title.is-revealed > span {
  animation: about-kicker-fade 0.9s ease-out 0.1s backwards;
}

@keyframes about-kicker-fade {
  from { opacity: 0; letter-spacing: 0.18em; }
  to   { opacity: 1; letter-spacing: 0.02em; }
}

/* Character 中央画像はちょっと回転しながらスケールイン */
/* 読み方セクションの画像フレームを傾けて登場 */
.about-section .about-story-frame.is-revealed {
  animation: about-tilt-in 1.05s cubic-bezier(0.34, 1.4, 0.5, 1) 0.3s both;
}

@keyframes about-tilt-in {
  from { opacity: 0; transform: translate3d(-30px, 30px, 0) rotate(-3deg); }
  to   { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); }
}

/* 読み方セクションのコピーは右からスライド */
.about-section .about-story-copy.is-revealed {
  animation: about-slide-from-right 1.05s cubic-bezier(0.22, 1, 0.36, 1) 0.45s both;
}

/* ----- ホバー: カード類の浮き上がり ----- */
.about-kv-card,
.about-news-card,
.about-feature-card,
.about-course-card,
.about-roadmap-row {
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.about-kv-card:hover,
.about-news-card:hover,
.about-feature-card:hover,
.about-course-card:not(.is-disabled):hover {
  transform: translateY(-4px);
}

.about-roadmap-row:hover {
  transform: translateX(4px);
}

.about-pill-link,
.about-more-link {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.about-pill-link:hover,
.about-more-link:hover {
  transform: translateY(-2px);
}

/* ----- 装飾要素の微小ドリフト ----- */
.about-section-ornaments span:nth-child(1) {
  animation: about-ornament-pulse 4.2s ease-in-out infinite;
}

.about-section-ornaments span:nth-child(3) {
  animation: about-ornament-drift 6.4s ease-in-out infinite;
}

.about-section-ornaments span:nth-child(4) {
  animation: about-ornament-pulse 5.6s ease-in-out infinite -1.4s;
}

.about-section-ornaments span:nth-child(6) {
  animation: about-ornament-pulse 4.8s ease-in-out infinite -2.4s;
}

.about-section-ornaments span:nth-child(7) {
  animation: about-ornament-drift 7.8s ease-in-out infinite -3.2s;
}

@keyframes about-ornament-pulse {
  0%, 100% { transform: rotate(12deg) scale(1); opacity: 0.52; }
  50%      { transform: rotate(20deg) scale(1.08); opacity: 0.72; }
}

@keyframes about-ornament-drift {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50%      { transform: translate3d(6px, -8px, 0); }
}

/* ----- アクセシビリティ: prefers-reduced-motion 尊重 ----- */
@media (prefers-reduced-motion: reduce) {
  .about-kv__visual,
  .about-kv__shade,
  .about-kv__logo > span,
  .about-kv__logo > h1,
  .about-kv__logo > p {
    animation: none !important;
  }

  .about-section .about-section-title,
  .about-section .about-section-lead,
  .about-section .about-news-list,
  .about-section .about-information-links,
  .about-section .about-feature-grid,
  .about-section .about-story-frame,
  .about-section .about-story-copy,
  .about-section .about-character-list,
  .about-section .about-course-lineup,
  .about-section .about-course-grid,
  .about-section .about-roadmap-board,
  .about-section .about-profile-card,
  .about-finale__inner > * {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }

  .about-section .is-revealed, .about-section .is-revealed > * { animation: none !important; }
  .about-section-ornaments span { animation: none !important; }
}

/* ===========================================================
   スロウスタート風アニメーション
   - 桜の花びらが舞い散る (about-petals)
   - キラキラ星 (about-sparkles)
   - キャラ画像のふわふわ浮遊
   =========================================================== */

/* ----- 桜の花びら ----- */
.about-petals {
  position: absolute;
  inset: 0;
  z-index: 8;
  pointer-events: none;
  overflow: hidden;
}

.about-petals span {
  position: absolute;
  top: -10%;
  width: 22px;
  height: 15px;
  border-radius: 78% 22% 72% 28%;
  background:
    radial-gradient(circle at 30% 22%, rgba(255, 255, 255, 0.95), transparent 38%),
    linear-gradient(135deg, #ffcad8, #e8709a);
  opacity: 0.95;
  animation-name: about-petal-fall;
  animation-iteration-count: infinite;
  animation-timing-function: linear;
  will-change: transform, opacity;
}

/* 各花びらの位置・速度・遅延をバラバラに */
.about-petals span:nth-child(1)  { left: 4%;  width: 22px; animation-duration: 17s; animation-delay: -1s; }
.about-petals span:nth-child(2)  { left: 12%; width: 14px; animation-duration: 21s; animation-delay: -10s; }
.about-petals span:nth-child(3)  { left: 22%; width: 24px; animation-duration: 18s; animation-delay: -4s; }
.about-petals span:nth-child(4)  { left: 32%; width: 13px; animation-duration: 23s; animation-delay: -14s; }
.about-petals span:nth-child(5)  { left: 42%; width: 19px; animation-duration: 16s; animation-delay: -6s; }
.about-petals span:nth-child(6)  { left: 52%; width: 16px; animation-duration: 20s; animation-delay: -2s; }
.about-petals span:nth-child(7)  { left: 62%; width: 22px; animation-duration: 19s; animation-delay: -12s; }
.about-petals span:nth-child(8)  { left: 72%; width: 15px; animation-duration: 22s; animation-delay: -8s; }
.about-petals span:nth-child(9)  { left: 82%; width: 20px; animation-duration: 17s; animation-delay: -15s; }
.about-petals span:nth-child(10) { left: 90%; width: 14px; animation-duration: 19s; animation-delay: -3s; }
.about-petals span:nth-child(11) { left: 8%;  width: 16px; animation-duration: 24s; animation-delay: -7s; }
.about-petals span:nth-child(12) { left: 58%; width: 13px; animation-duration: 21s; animation-delay: -18s; }

@keyframes about-petal-fall {
  0% {
    transform: translate3d(0, -10%, 0) rotate(0deg);
    opacity: 0;
  }
  8% {
    opacity: 0.85;
  }
  100% {
    transform: translate3d(-40px, 120vh, 0) rotate(420deg);
    opacity: 0;
  }
}

/* Character セクション用は少し濃いめ + 範囲狭め */
.about-petals--pink span {
  background:
    radial-gradient(circle at 30% 22%, rgba(255, 255, 255, 0.92), transparent 36%),
    linear-gradient(135deg, #fff0f5, #f47c9e);
}

/* ----- キラキラ星 ----- */
.about-sparkles {
  position: absolute;
  inset: 0;
  z-index: 8;
  pointer-events: none;
  overflow: hidden;
}

.about-sparkles span {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #ffffff;
  border-radius: 50%;
  animation: about-sparkle-twinkle 3.2s ease-in-out infinite;
  will-change: transform, opacity;
}

.about-sparkles span::before,
.about-sparkles span::after {
  content: "";
  position: absolute;
  inset: 0;
  margin: auto;
  background: #ffffff;
}

.about-sparkles span::before {
  width: 2px;
  height: 22px;
  border-radius: 1px;
  top: 50%;
  transform: translateY(-50%);
}

.about-sparkles span::after {
  width: 22px;
  height: 2px;
  border-radius: 1px;
  left: 50%;
  transform: translateX(-50%);
}

.about-sparkles span:nth-child(1) { top: 18%; left: 12%; animation-delay: 0s; }
.about-sparkles span:nth-child(2) { top: 28%; left: 78%; animation-delay: -0.8s; transform: scale(0.7); }
.about-sparkles span:nth-child(3) { top: 52%; left: 22%; animation-delay: -1.6s; transform: scale(0.5); }
.about-sparkles span:nth-child(4) { top: 64%; left: 88%; animation-delay: -2.4s; }
.about-sparkles span:nth-child(5) { top: 38%; left: 48%; animation-delay: -1.2s; transform: scale(0.6); }
.about-sparkles span:nth-child(6) { top: 72%; left: 56%; animation-delay: -2.0s; transform: scale(0.5); }

.about-sparkles--pink span {
  background: #fff;
}

@keyframes about-sparkle-twinkle {
  0%, 100% { opacity: 0; transform: scale(0.4) rotate(0deg); }
  50%      { opacity: 1; transform: scale(1) rotate(45deg); }
}

/* ----- キャラ画像のふわふわ浮遊 ----- */
/* ----- Hero 背景画像にもごく僅かなドリフト ----- */
.about-kv__visual {
  animation:
    about-zoom-in 1.6s cubic-bezier(0.22, 1, 0.36, 1) both,
    about-kv-drift 18s ease-in-out 1.6s infinite;
}

@keyframes about-kv-drift {
  0%, 100% { transform: scale(1) translate3d(0, 0, 0); }
  50%      { transform: scale(1.02) translate3d(0, -6px, 0); }
}

/* ===========================================================
   遊び心のあるインタラクション（派手め）
   - 3Dチルト / ふわふわ浮遊 / シャイン
   =========================================================== */

/* ----- キャラクタータイルの3Dチルト（マウス追従） ----- */
.about-character-tile {
  transform: perspective(900px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg));
  transition: transform 0.25s ease-out;
  will-change: transform;
}

/* ----- キャラ立ち絵のふわふわ浮遊 ----- */
.about-character-tile__portrait img {
  animation: about-float 5.4s ease-in-out infinite;
}

.about-character-tile.is-learner .about-character-tile__portrait img {
  animation-delay: -2.7s;
}

@keyframes about-float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-9px); }
}

/* ----- ピルボタンのシャイン（hoverで光が走る） ----- */
.about-pill-link {
  position: relative;
  overflow: hidden;
}

.about-pill-link::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: -60%;
  width: 45%;
  background: linear-gradient(105deg, transparent, rgba(255, 255, 255, 0.85), transparent);
  transform: translateX(0) skewX(-18deg);
  pointer-events: none;
}

.about-pill-link:hover::after {
  transform: translateX(360%) skewX(-18deg);
  transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

/* ----- アクセシビリティ: prefers-reduced-motion ----- */
@media (prefers-reduced-motion: reduce) {
  .about-petals,
  .about-sparkles { display: none !important; }
  .about-kv__visual { animation: about-fade-in 0.4s ease both !important; }
  .about-character-tile { transform: none !important; }
  .about-character-tile__portrait img { animation: none !important; }
  .about-pill-link::after { display: none !important; }
  .about-kv__logo { transition: none !important; }
}
</style>
