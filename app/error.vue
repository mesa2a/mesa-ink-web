<template>
  <NuxtLayout name="default">
    <div class="error-page" :class="errorThemeClass">
      <!-- 背景装飾（CSS図形のみ：浮遊する円） -->
      <div class="bg-decor" aria-hidden="true">
        <span class="decor decor-1"></span>
        <span class="decor decor-2"></span>
        <span class="decor decor-3"></span>
      </div>

      <!-- メインカード -->
      <article class="error-card">
        <!-- ヘッダー：エラーコード + キャラクター + タイトル -->
        <header class="card-header">
          <p class="status-code" aria-label="エラーコード">
            <span class="status-code-num">{{ error.statusCode }}</span>
            <span class="status-code-en">{{ statusCodeEn }}</span>
          </p>

          <div class="chara-area">
            <template v-if="error.statusCode === 418">
              <div class="teapot-container">
                <div class="teapot" :class="{ 'pouring': isPouring }">
                  <div class="steam" :class="{ 'active': isPouring }">
                    <span></span><span></span><span></span>
                  </div>
                  <svg viewBox="0 0 100 100" class="teapot-svg" aria-hidden="true">
                    <path d="M20,60 C20,50 30,40 50,40 C70,40 80,50 80,60 L80,75 C80,82 65,85 50,85 C35,85 20,82 20,75 Z" class="teapot-body" />
                    <path d="M20,65 C15,65 10,60 10,55 C10,50 15,48 20,50" class="teapot-spout" fill="none" stroke-width="3" />
                    <path d="M80,65 C85,65 90,60 90,55 C90,50 85,48 80,50" class="teapot-handle" fill="none" stroke-width="3" />
                    <ellipse cx="50" cy="40" rx="30" ry="5" class="teapot-lid" />
                    <circle cx="50" cy="37" r="2" class="teapot-knob" />
                  </svg>
                </div>
              </div>
            </template>
            <template v-else>
              <nuxt-img
                :src="characterImage"
                :alt="`${error.statusCode}エラー時のメサニア`"
                class="chara-img"
                loading="eager"
                width="120"
                height="120"
              />
            </template>
          </div>

          <h1 class="error-title">{{ speechText }}</h1>
          <p class="error-description">{{ subMessage }}</p>
        </header>

        <!-- ステータスコードの解説 -->
        <section class="info-section" aria-labelledby="info-heading">
          <h2 id="info-heading" class="section-heading">
            <BookOpenIcon class="section-icon" aria-hidden="true" />
            <span>「{{ error.statusCode }} {{ statusCodeEn }}」って何？</span>
          </h2>
          <p class="info-text">{{ codeExplanation }}</p>
        </section>

        <!-- キャラクター会話セクション -->
        <section class="dialog-section" aria-labelledby="dialog-heading">
          <h2 id="dialog-heading" class="section-heading">
            <MessageCircleIcon class="section-icon" aria-hidden="true" />
            <span>こんなとき、どうしよう？</span>
          </h2>
          <div class="dialog-list">
            <div class="dialog-row dialog-row--yui">
              <div class="dialog-avatar">
                <nuxt-img
                  :src="yuiImage"
                  alt="Yui"
                  width="48"
                  height="48"
                  loading="lazy"
                />
              </div>
              <div class="dialog-bubble dialog-bubble--yui">
                <span class="dialog-name">Yui</span>
                <p>{{ dialogYui }}</p>
              </div>
            </div>
            <div class="dialog-row dialog-row--mesa">
              <div class="dialog-bubble dialog-bubble--mesa">
                <span class="dialog-name">メサニア</span>
                <p>{{ dialogMesa }}</p>
              </div>
              <div class="dialog-avatar">
                <nuxt-img
                  :src="characterImage"
                  alt="メサニア"
                  width="48"
                  height="48"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- 次の一歩 -->
        <section class="next-section" aria-labelledby="next-heading">
          <h2 id="next-heading" class="section-heading">
            <CompassIcon class="section-icon" aria-hidden="true" />
            <span>次の一歩</span>
          </h2>
          <ul class="next-list">
            <li>
              <NuxtLink to="/" class="next-card">
                <HomeIcon class="next-card-icon" aria-hidden="true" />
                <span class="next-card-label">ホームに戻る</span>
                <span class="next-card-desc">トップから記事を探す</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/search" class="next-card">
                <SearchIcon class="next-card-icon" aria-hidden="true" />
                <span class="next-card-label">記事を検索</span>
                <span class="next-card-desc">キーワードで探す</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/article" class="next-card">
                <LibraryIcon class="next-card-icon" aria-hidden="true" />
                <span class="next-card-label">トピック一覧</span>
                <span class="next-card-desc">カテゴリから選ぶ</span>
              </NuxtLink>
            </li>
          </ul>

          <div class="aux-actions">
            <button
              v-if="showRetryButton"
              @click="retryAccess"
              class="btn-outline btn-pill"
              type="button"
            >
              再読み込み
            </button>
            <button
              v-if="error.statusCode === 418"
              @click="pourTea"
              class="btn-success btn-pill"
              :disabled="isPouring"
              type="button"
            >
              お茶を淹れるのじゃ
            </button>
          </div>
        </section>
      </article>
    </div>
  </NuxtLayout>
</template>

<script setup>
import {
  BookOpenIcon,
  MessageCircleIcon,
  CompassIcon,
  HomeIcon,
  SearchIcon,
  LibraryIcon,
} from 'lucide-vue-next';

const props = defineProps({
  error: {
    type: Object,
    required: true
  }
});

const isPouring = ref(false);

// エラーテーマクラス
const errorThemeClass = computed(() => {
  const themes = {
    403: 'theme-403',
    404: 'theme-404',
    418: 'theme-418',
    500: 'theme-500',
    503: 'theme-503',
  };
  return themes[props.error.statusCode] || 'theme-default';
});

// ステータスコード英語名
const statusCodeEn = computed(() => {
  switch (props.error.statusCode) {
    case 403: return 'Forbidden';
    case 404: return 'Not Found';
    case 418: return "I'm a teapot";
    case 500: return 'Internal Server Error';
    case 503: return 'Service Unavailable';
    default:  return 'Error';
  }
});

// キャラクター画像（メサニア）
const characterImage = computed(() => {
  const emotions = {
    403: 'surprised',
    404: 'panic',
    500: 'panic',
    503: 'normal',
    418: 'happy',
  };
  const emotion = emotions[props.error.statusCode] || 'surprised';
  return `https://res.cloudinary.com/dqlzsiigv/image/upload/v1716355617/blog/chara-icon/mesa_${emotion}.webp`;
});

// Yui画像（記事内では yui2 で登録されている）
const yuiImage = computed(() => {
  const emotions = {
    403: 'panic',
    404: 'panic',
    500: 'surprised',
    503: 'normal',
    418: 'happy',
  };
  const emotion = emotions[props.error.statusCode] || 'surprised';
  return `https://res.cloudinary.com/dqlzsiigv/image/upload/v1716355617/blog/chara-icon/yui2_${emotion}.webp`;
});

// タイトル（メサニア口調）
const speechText = computed(() => {
  switch (props.error.statusCode) {
    case 403: return 'ここは通れぬのじゃ…';
    case 404: return 'おや、道に迷ってしもうたかのう？';
    case 418: return 'わらわはティーポットじゃ';
    case 500: return 'うむむ、ちと調子が悪いのう';
    case 503: return 'いま、お店じまい中じゃ';
    default:  return 'はて、何かあったかのう？';
  }
});

// 説明文（短い概要）
const subMessage = computed(() => {
  switch (props.error.statusCode) {
    case 403: return 'このページを覗くには鍵が要るらしい。お主の道筋では入れぬようじゃ。';
    case 404: return 'お探しのページは消えてしもうたか、引っ越したのかもしれぬ。';
    case 418: return 'わらわはお茶を淹れるのが仕事じゃからのう、コーヒーは出せぬぞ。';
    case 500: return 'サーバーがちと疲れておるようじゃ。';
    case 503: return 'いまお手入れの最中でな。しばし待ってもらえぬか。';
    default:  return '思いがけぬことが起きたのう。';
  }
});

// エラーコードの技術的な説明（初心者向けに噛み砕く）
const codeExplanation = computed(() => {
  switch (props.error.statusCode) {
    case 403:
      return 'ウェブの世界でよく使われる「アクセス権が無い」ことを伝える合図です。たとえば会員専用ページに、ログインせずに入ろうとしたとき。お店の「関係者以外立入禁止」の札と同じ役割を、コンピュータ同士のやりとりで使っている、というイメージです。';
    case 404:
      return 'ウェブで「お探しのページが見つかりませんでした」と伝える合図です。URLの綴り間違いだったり、記事が削除・移動されていたりすると、サーバーは「そんなページは無い」と返事をします。インターネットでは一番よく出会うエラーかもしれません。';
    case 418:
      return '冗談みたいですが、本物のステータスコードです。1998年のエイプリルフールに「ティーポットにコーヒーを淹れてくれと頼んでも、淹れられないよ」という、ウェブ規格を作る人たちのユーモアで生まれました。本来コーヒーマシン向けの通信規格の中で定義されています。';
    case 500:
      return 'サーバー側で予想していないトラブルが起きた、という合図です。アクセスした側（あなた）に問題があるのではなく、サイトを動かしているコンピュータの内側で何か想定外のことが起きています。少し時間を置くと直ることが多いです。';
    case 503:
      return 'サーバーが「いま受け付けられない」と返事をしている状態です。メンテナンス中だったり、アクセスが集中して捌ききれなかったりすると出ます。お店が「準備中」の札を出しているような状態で、しばらく経つと再開していることが多いです。';
    default:
      return 'ウェブのやりとりで、サーバーが何らかの問題を伝えてきています。ページの再読み込みや、しばらく時間を置いてからのアクセスで解決することがあります。';
  }
});

// Yui のセリフ
const dialogYui = computed(() => {
  switch (props.error.statusCode) {
    case 403: return 'えっ、私入れないの…？何か悪いことしちゃった？';
    case 404: return 'リンクをクリックしたのに、ページが出てこないんだけど…！';
    case 418: return 'ねえ、コーヒーが飲みたいんだけど…？';
    case 500: return 'ボタンを押したらこの画面になっちゃった…私のせい？';
    case 503: return 'さっきまで見られたのに、急に開かなくなったよ？';
    default:  return 'なんか変な画面になっちゃった…';
  }
});

// メサニアの応答
const dialogMesa = computed(() => {
  switch (props.error.statusCode) {
    case 403: return 'お主のせいではないぞ。このページは特別な許可が要るだけじゃ。ログインしておれば入れるかもしれぬのう。';
    case 404: return 'お主のせいではない。リンクが古くなっておるか、ページが引っ越したのじゃろう。ホームから探し直すのが早いぞ。';
    case 418: return 'わらわはお茶しか淹れられぬ。コーヒーが欲しければ別の場所で頼むのじゃ。';
    case 500: return 'お主のせいではないぞ。サーバーの方でちと混乱しておるだけじゃ。少し休ませてやれば、また動き出す。';
    case 503: return '心配いらぬ。今お手入れ中なだけじゃ。しばらく経ってまた来てくれれば、開いておるはずじゃ。';
    default:  return '焦らずともよい。ホームに戻って、別の道を試してみるのじゃ。';
  }
});

const showRetryButton = computed(() => {
  return [500, 503].includes(props.error.statusCode);
});

const pourTea = () => {
  if (isPouring.value) return;
  isPouring.value = true;
  setTimeout(() => { isPouring.value = false; }, 3000);
};

const retryAccess = () => {
  window.location.reload();
};

useHead(() => ({
  title: `${props.error.statusCode} - ${speechText.value}`,
  meta: [
    { name: 'description', content: subMessage.value },
    { name: 'robots', content: 'noindex' },
  ],
}));
</script>

<style lang="scss" scoped>
/* ===== CSS変数（デフォルトテーマ：サイト基調のローズピンク） ===== */
.error-page {
  --error-bg-from: #fff1f2;
  --error-bg-to: #fecdd3;
  --error-accent: #e11d48;
  --error-accent-light: rgba(225, 29, 72, 0.1);
  --error-accent-soft: rgba(225, 29, 72, 0.06);
  --error-code-color: #e11d48;
  --error-title-color: #e11d48;
  --error-chara-border: #e11d48;
  --error-chara-bg: #fecdd3;
}

/* ===== テーマ別CSS変数 ===== */
.theme-404 { /* メインテーマそのまま */ }

.theme-403 {
  --error-bg-to: #f9d4e0;
  --error-accent: #9d174d;
  --error-accent-light: rgba(157, 23, 77, 0.1);
  --error-accent-soft: rgba(157, 23, 77, 0.06);
  --error-code-color: #9d174d;
  --error-title-color: #9d174d;
  --error-chara-border: #be185d;
  --error-chara-bg: #fbcfe8;
}

.theme-500 {
  --error-bg-to: #fed7aa;
  --error-accent: #c2410c;
  --error-accent-light: rgba(194, 65, 12, 0.1);
  --error-accent-soft: rgba(194, 65, 12, 0.06);
  --error-code-color: #c2410c;
  --error-title-color: #c2410c;
  --error-chara-border: #ea580c;
  --error-chara-bg: #fed7aa;
}

.theme-503 {
  --error-bg-to: #fde68a;
  --error-accent: #b45309;
  --error-accent-light: rgba(180, 83, 9, 0.1);
  --error-accent-soft: rgba(180, 83, 9, 0.06);
  --error-code-color: #b45309;
  --error-title-color: #b45309;
  --error-chara-border: #d97706;
  --error-chara-bg: #fde68a;
}

.theme-418 {
  --error-bg-to: #d1fae5;
  --error-accent: #047857;
  --error-accent-light: rgba(4, 120, 87, 0.1);
  --error-accent-soft: rgba(4, 120, 87, 0.06);
  --error-code-color: #047857;
  --error-title-color: #047857;
  --error-chara-border: #10b981;
  --error-chara-bg: #d1fae5;
}

/* ===== ベースレイアウト ===== */
.error-page {
  min-height: calc(100vh - 60px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  background: linear-gradient(160deg, var(--error-bg-from) 0%, var(--error-bg-to) 100%);
  font-family: 'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif;
  padding: 3rem 1rem 4rem;
  position: relative;
  overflow: hidden;
}

/* ===== 背景装飾（CSS図形のみ、絵文字なし） ===== */
.bg-decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.decor {
  position: absolute;
  border-radius: 50%;
  background: var(--error-accent);
  opacity: 0.06;
  animation: gentleFloat 8s ease-in-out infinite;

  &.decor-1 {
    width: 180px;
    height: 180px;
    top: 4%;
    left: -40px;
  }
  &.decor-2 {
    width: 240px;
    height: 240px;
    top: 8%;
    right: -60px;
    opacity: 0.05;
    animation-delay: 2.5s;
  }
  &.decor-3 {
    width: 160px;
    height: 160px;
    bottom: 6%;
    left: 8%;
    opacity: 0.07;
    animation-delay: 4.5s;
  }
}

@keyframes gentleFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

@media (prefers-reduced-motion: reduce) {
  .decor { animation: none; }
}

/* ===== メインカード ===== */
.error-card {
  position: relative;
  z-index: 1;
  max-width: 720px;
  width: 100%;
  background: #ffffff;
  border-radius: 1.25rem;
  padding: 2.5rem 2rem;
  box-shadow:
    0 10px 30px rgba(225, 29, 72, 0.08),
    0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid var(--error-accent-soft);
}

/* ===== カードヘッダー ===== */
.card-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.status-code {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  margin: 0 0 1.25rem;
  line-height: 1;
}

.status-code-num {
  font-size: 4.5rem;
  font-weight: 900;
  color: var(--error-code-color);
  opacity: 0.22;
  letter-spacing: 0.05em;
  font-family: 'M PLUS Rounded 1c', sans-serif;
}

.status-code-en {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--error-accent);
  letter-spacing: 0.25em;
  text-transform: uppercase;
  opacity: 0.7;
}

.chara-area {
  margin-bottom: 1rem;
}

.chara-img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--error-chara-border);
  background-color: var(--error-chara-bg);
  box-shadow: 0 4px 12px var(--error-accent-light);
}

.error-title {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--error-title-color);
  margin: 0 0 0.75rem;
  line-height: 1.5;
}

.error-description {
  font-size: 0.95rem;
  color: #4b5563;
  line-height: 1.7;
  max-width: 480px;
  margin: 0 auto;
}

/* ===== セクション共通 ===== */
.info-section,
.dialog-section,
.next-section {
  margin-top: 2rem;
  padding-top: 1.75rem;
  border-top: 1px solid var(--error-accent-soft);
}

.section-heading {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--error-accent);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1rem;
}

.section-icon {
  width: 1.15rem;
  height: 1.15rem;
  stroke-width: 2;
  flex-shrink: 0;
}

/* ===== ステータスコード解説 ===== */
.info-text {
  font-size: 0.92rem;
  color: #374151;
  line-height: 1.85;
  margin: 0;
  background: var(--error-accent-soft);
  border-radius: 0.75rem;
  padding: 1rem 1.25rem;
}

/* ===== キャラクター会話 ===== */
.dialog-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.dialog-row {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
}

.dialog-row--yui { justify-content: flex-start; }
.dialog-row--mesa { justify-content: flex-end; }

.dialog-avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--error-chara-border);
  background: #fff;
  flex-shrink: 0;
}

.dialog-bubble {
  position: relative;
  max-width: calc(100% - 64px);
  padding: 0.75rem 1rem;
  border-radius: 1rem;
  font-size: 0.9rem;
  line-height: 1.65;
  color: #374151;

  p { margin: 0; }
}

.dialog-name {
  display: block;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--error-accent);
  margin-bottom: 0.2rem;
  letter-spacing: 0.05em;
}

.dialog-bubble--yui {
  background: #f3f4f6;
  border-bottom-left-radius: 0.25rem;
}

.dialog-bubble--mesa {
  background: var(--error-accent-soft);
  border-bottom-right-radius: 0.25rem;
}

/* ===== 次の一歩 ===== */
.next-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
}

.next-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1.2rem 0.75rem;
  background: #fff;
  border: 1.5px solid var(--error-accent-soft);
  border-radius: 0.85rem;
  text-decoration: none;
  color: #374151;
  text-align: center;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--error-accent);
    transform: translateY(-2px);
    box-shadow: 0 6px 14px var(--error-accent-light);
  }

  &:focus-visible {
    outline: 2px solid var(--error-accent);
    outline-offset: 2px;
  }
}

.next-card-icon {
  width: 1.6rem;
  height: 1.6rem;
  stroke-width: 1.8;
  color: var(--error-accent);
}

.next-card-label {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--error-accent);
}

.next-card-desc {
  font-size: 0.72rem;
  color: #6b7280;
  line-height: 1.4;
}

/* 補助アクション */
.aux-actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-top: 1.25rem;
}

/* ===== テーマ別装飾（控えめ） ===== */

/* 500: 上部に控えめなオレンジストライプ */
.theme-500.error-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: repeating-linear-gradient(
    90deg,
    #ea580c 0px, #ea580c 10px,
    rgba(234, 88, 12, 0.2) 10px, rgba(234, 88, 12, 0.2) 20px
  );
  z-index: 3;
}

/* 403: 上部に細い破線 */
.theme-403.error-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background-image: linear-gradient(to right, rgba(157, 23, 77, 0.4) 50%, transparent 50%);
  background-size: 12px 2px;
  background-repeat: repeat-x;
  z-index: 3;
}

/* ===== ティーポット（418） ===== */
.teapot-container {
  height: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.teapot {
  position: relative;
  width: 120px;
  height: 120px;

  &.pouring {
    transform-origin: 80% 30%;
    animation: pour 3s ease-in-out;
  }
}

.steam {
  position: absolute;
  top: 15px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 40px;
  opacity: 0;

  &.active { opacity: 1; }

  span {
    position: absolute;
    width: 4px;
    height: 40px;
    background: var(--error-chara-bg);
    border-radius: 50%;
    opacity: 0;
    animation: steam 2s infinite;

    &:nth-child(1) { left: 10px; animation-delay: 0.2s; }
    &:nth-child(2) { left: 25px; animation-delay: 0.4s; }
    &:nth-child(3) { left: 40px; animation-delay: 0.6s; }
  }
}

.teapot-svg {
  width: 100%;
  height: 100%;

  .teapot-body { fill: var(--error-chara-bg); stroke: var(--error-accent); stroke-width: 2; }
  .teapot-spout, .teapot-handle { stroke: var(--error-accent); }
  .teapot-lid { fill: var(--error-chara-bg); stroke: var(--error-accent); stroke-width: 2; }
  .teapot-knob { fill: var(--error-accent); }
}

@keyframes steam {
  0% { transform: translateY(0) scaleX(1); opacity: 0; }
  15% { opacity: 1; }
  50% { transform: translateY(-150%) scaleX(5); opacity: 0.5; }
  100% { transform: translateY(-300%) scaleX(10); opacity: 0; }
}

@keyframes pour {
  0%, 100% { transform: rotate(0); }
  20%, 80% { transform: rotate(-45deg); }
}

/* ===== レスポンシブ ===== */
@media (max-width: 768px) {
  .error-card {
    padding: 2rem 1.25rem;
    border-radius: 1rem;
  }
  .status-code-num { font-size: 3.5rem; }
  .error-title { font-size: 1.2rem; }
  .info-text { font-size: 0.88rem; padding: 0.85rem 1rem; }
  .dialog-bubble { font-size: 0.85rem; }
  .decor {
    &.decor-1 { width: 120px; height: 120px; }
    &.decor-2 { width: 160px; height: 160px; }
    &.decor-3 { width: 100px; height: 100px; }
  }
}

@media (max-width: 480px) {
  .error-page { padding: 1.5rem 0.75rem 3rem; }
  .error-card { padding: 1.75rem 1rem; }
  .status-code-num { font-size: 3rem; }
  .chara-img { width: 96px; height: 96px; }
  .error-title { font-size: 1.05rem; }
  .error-description { font-size: 0.85rem; }
  .next-list {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  .next-card { flex-direction: row; justify-content: flex-start; padding: 0.85rem 1rem; }
  .next-card-icon { width: 1.4rem; height: 1.4rem; }
  .next-card-label { font-size: 0.95rem; }
  .next-card-desc { display: none; }
  .decor-3 { display: none; }
  .teapot { width: 100px; height: 100px; }
  .teapot-container { height: 120px; }
}
</style>
