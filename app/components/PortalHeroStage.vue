<template>
  <section
    ref="stageRef"
    data-portal-stage
    :data-scene="activeScene"
    :data-focus="focus"
    :data-transition="sceneTransition"
    :data-reduced-motion="String(prefersReducedMotion)"
    class="washi-hub"
    :class="{ 'is-dragging': isDragging }"
    aria-label="めされよ！総合入口"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <!-- 1. ゼロ暗転カメラコンテナ（シーン切替とマウス位置に滑らかに追従） -->
    <div class="hub-camera" :style="cameraStyle">
      <!-- 背面：IT / TECH 世界（左：メサニア） -->
      <div class="world-layer world-layer--tech">
        <img
          src="/hero.webp"
          alt=""
          class="world-visual world-visual--tech"
          width="2944"
          height="1664"
          fetchpriority="high"
          decoding="async"
        />
        <div class="world-sayagata" aria-hidden="true"></div>
        <div class="world-wash world-wash--tech" aria-hidden="true"></div>
        <span
          class="world-watermark world-watermark--tech"
          :class="{ 'is-emphasized': focus === 'tech', 'is-receded': focus === 'ro' }"
          aria-hidden="true"
        >IT / TECH</span>
      </div>

      <!-- 前面：RAGNAROK ONLINE 世界（右：動くカーディナル） -->
      <div class="world-layer world-layer--ro" :style="{ clipPath: geometry.clipPath }">
        <video
          ref="roVideoRef"
          class="world-visual world-visual--ro"
          poster="/top-hero-desk-poster.webp"
          :autoplay="!prefersReducedMotion ? true : undefined"
          loop
          muted
          playsinline
          preload="metadata"
        >
          <source src="/top-hero-desk.mp4" type="video/mp4" />
        </video>
        <div class="world-wash world-wash--ro" aria-hidden="true"></div>

        <!-- 星ヘイロー着想 SVG 魔法陣 -->
        <svg viewBox="0 0 600 600" class="world-halo-ring" aria-hidden="true" fill="none" stroke="currentColor">
          <circle cx="300" cy="300" r="236" stroke-width="1.3" stroke-dasharray="8 6" />
          <circle cx="300" cy="300" r="190" stroke-width="1.2" class="world-halo-ring__gold" />
          <polygon points="300,72 496,412 104,412" stroke-width="1.15" />
          <polygon points="300,528 104,188 496,188" stroke-width="1.15" class="world-halo-ring__gold" />
        </svg>

        <span
          class="world-watermark world-watermark--ro"
          :class="{ 'is-emphasized': focus === 'ro', 'is-receded': focus === 'tech' }"
          aria-hidden="true"
        >RAGNAROK</span>
      </div>
    </div>

    <!-- 和紙のふんわり環境ヴェール（動き図鑑・案内シーンで滑らかに濃淡変化） -->
    <div class="world-ambient-veil" :style="{ opacity: ambientVeilOpacity }" aria-hidden="true"></div>

    <!-- 2. 和モダン角飾り ＆ 柔らかい和紙ヴィネット -->
    <div class="washi-frame" aria-hidden="true">
      <span class="washi-corner washi-corner--tl"></span>
      <span class="washi-corner washi-corner--tr"></span>
      <span class="washi-corner washi-corner--bl"></span>
      <span class="washi-corner washi-corner--br"></span>
    </div>

    <!-- 3. Canvas 2D: 風圧パーティクル ＋ バトンバースト -->
    <canvas ref="canvasRef" class="hub-canvas" aria-hidden="true"></canvas>

    <!-- 4. 斜めスラッシュ光筆致ライン ＆ ドラッグ可能バトンハンドル -->
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="hub-slash-svg" aria-hidden="true">
      <defs>
        <linearGradient id="hub-slash-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#e11d48" />
          <stop offset="50%" stop-color="#ffd451" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
      </defs>
      <line
        :x1="geometry.topX"
        y1="0"
        :x2="geometry.bottomX"
        y2="100"
        stroke="url(#hub-slash-grad)"
        :stroke-width="1.5 + slashEnergy * 1.4"
        stroke-linecap="round"
        :style="{ opacity: slashGlowBackOpacity }"
      />
      <line
        :x1="geometry.topX"
        y1="0"
        :x2="geometry.bottomX"
        y2="100"
        stroke="url(#hub-slash-grad)"
        :stroke-width="0.55 + slashEnergy * 0.35"
        :style="{ opacity: boundaryGlowOpacity }"
      />
    </svg>

    <button
      type="button"
      role="slider"
      class="hub-baton-handle"
      :class="{ 'is-dragging': isDragging }"
      aria-label="ITとROの世界切替スライダー"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(targetRatio * 100)"
      :style="{ left: `${geometry.midX}%`, opacity: activeScene === 'portal' || isDragging ? 1 : 0.72 }"
      @pointerdown="onHandlePointerDown"
      @keydown="onHandleKeydown"
    >
      <span aria-hidden="true">⇄</span>
    </button>

    <!-- 5. 空間中央のシーン別コンテンツ（方向性＆和紙トランジション付き） -->
    <div class="hub-stage-body">
      <Transition :name="sceneTransitionClass">
        <!-- 玄関 (portal): 中央を塞がず絵を見せる極小フローティング・チップ -->
        <div v-if="activeScene === 'portal'" key="portal" class="scene-layer">
          <div class="scene-portal-overlay">
            <p class="scene-portal-overlay__lead">ふたつの世界、ひとつの玄関</p>
            <div class="scene-portal-overlay__pills">
              <button type="button" class="scene-pill scene-pill--tech" @click="selectScene('tech')">
                メサニア（IT解説）へ
              </button>
              <button type="button" class="scene-pill scene-pill--ro" @click="selectScene('ro')">
                カーディナル（RO）へ
              </button>
            </div>
          </div>
        </div>

        <!-- IT解説 (tech): 右空間に浮上する和紙すりガラスパネル -->
        <div v-else-if="activeScene === 'tech'" key="tech" class="scene-layer">
          <article class="scene-hud scene-hud--right">
            <div class="scene-hud__header">
              <img src="/logo_touka.webp" alt="めされよ！" class="scene-hud__logo" width="180" height="44" />
              <span class="scene-hud__tag scene-hud__tag--tech">IT解説</span>
            </div>

            <div class="scene-dialogue">
              <img src="/character-icons/mesa_excited.png" alt="メサニア" class="scene-dialogue__avatar" width="52" height="52" />
              <div class="scene-dialogue__bubble scene-dialogue__bubble--it">
                <span class="scene-dialogue__name">メサニア</span>
                <p>むずかしいカタカナ語も、日常のたとえと会話でスッキリ解けるぞ。</p>
              </div>
            </div>

            <div class="scene-chips" aria-label="IT連載">
              <NuxtLink to="/article/it-term/" class="scene-chip scene-chip--tech">ITことば帖</NuxtLink>
              <NuxtLink to="/article/name-origin/" class="scene-chip scene-chip--tech">語源ものがたり</NuxtLink>
              <NuxtLink to="/article/security-incident/" class="scene-chip scene-chip--tech">セキュリティ事件簿</NuxtLink>
              <NuxtLink to="/motion/" class="scene-chip scene-chip--tech">CSSアニメ図鑑</NuxtLink>
            </div>

            <div v-if="latestTechArticles.length > 0" class="scene-list">
              <div class="scene-list__label">新着のIT記事</div>
              <ul>
                <li v-for="article in latestTechArticles" :key="article.path">
                  <NuxtLink :to="article.path" class="scene-list__link">
                    <span class="scene-list__title">{{ article.title }}</span>
                    <time v-if="article.created_at" class="scene-list__date">{{ formatToJapaneseDate(article.created_at) }}</time>
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <div class="scene-hud__actions">
              <NuxtLink to="/tech" class="scene-cta scene-cta--tech">
                <span>ITブログへ進む</span>
                <ArrowRight :size="16" aria-hidden="true" />
              </NuxtLink>
            </div>
          </article>
        </div>

        <!-- 動き図鑑 (motion): 和紙の色見本帳（扇状に展開・格納する双方向ファン・デッキ） -->
        <div v-else-if="activeScene === 'motion'" key="motion" class="scene-layer">
          <div class="scene-motion-wrap">
            <div
              data-motion-fan
              :data-fan-open="String(isFanOpen)"
              role="button"
              tabindex="0"
              :aria-expanded="isFanOpen"
              aria-label="和紙のモーション見本帳をひらく"
              class="fan-deck"
              :class="{ 'is-open': isFanOpen }"
              @click="toggleFan"
              @keydown.enter.prevent="toggleFan"
              @keydown.space.prevent="toggleFan"
            >
              <!-- 閉じた表紙（常時マウントし開閉トランジション） -->
              <div class="fan-cover" :aria-hidden="isFanOpen">
                <span class="fan-pin" aria-hidden="true"></span>
                <span class="fan-cover__kicker">和紙の見本帳</span>
                <strong class="fan-cover__title">CSSアニメ図鑑</strong>
                <span class="fan-cover__hint">クリックで扇状にひらく ✿</span>
              </div>

              <!-- 扇状に開く 4 枚のカード（常時マウントし開閉トランジション） -->
              <div class="fan-spread" :aria-hidden="!isFanOpen" @click.stop>
                <span class="fan-spread__pin" aria-hidden="true"></span>

                <!-- 葉1: 筆致ライン -->
                <div class="fan-card fan-card--1">
                  <span class="fan-card__tag">見本 01</span>
                  <strong class="fan-card__title">筆致ライン</strong>
                  <svg viewBox="0 0 120 44" class="fan-card__svg" aria-hidden="true">
                    <path d="M 8 32 Q 40 6 62 24 T 112 12" fill="none" stroke="#e11d48" stroke-width="3.2" stroke-linecap="round" class="fan-brush-path" />
                  </svg>
                  <small>SVGストローク描画</small>
                </div>

                <!-- 葉2: インク波紋 -->
                <div class="fan-card fan-card--2">
                  <span class="fan-card__tag">見本 02</span>
                  <strong class="fan-card__title">インク波紋</strong>
                  <div class="fan-ripple-box" aria-hidden="true">
                    <span class="fan-ripple"></span>
                    <span class="fan-ripple fan-ripple--delay"></span>
                    <span class="fan-ripple-core"></span>
                  </div>
                  <small>波紋リップル展開</small>
                </div>

                <!-- 葉3: 弾む文字 -->
                <div class="fan-card fan-card--3">
                  <span class="fan-card__tag">見本 03</span>
                  <strong class="fan-card__title">弾む文字</strong>
                  <div class="fan-bounce-word" aria-hidden="true">
                    <span style="--bi:0">め</span><span style="--bi:1">さ</span><span style="--bi:2">れ</span><span style="--bi:3">よ</span>
                  </div>
                  <small>弾性ディレイ波</small>
                </div>

                <!-- 葉4: 図鑑ページへ -->
                <NuxtLink to="/motion/" class="fan-card fan-card--4 fan-card--cta" :tabindex="isFanOpen ? 0 : -1" @click.stop>
                  <span class="fan-card__tag">CSSアニメ図鑑</span>
                  <strong class="fan-card__title">図鑑をひらく ↗</strong>
                  <small>動く見本とコード一覧へ</small>
                </NuxtLink>

                <button type="button" class="fan-close-btn" :tabindex="isFanOpen ? 0 : -1" @click.stop="closeFan">
                  見本帳を閉じる
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- らぐなろく (ro): 左空間に浮上する和紙すりガラスパネル -->
        <div v-else-if="activeScene === 'ro'" key="ro" class="scene-layer">
          <article class="scene-hud scene-hud--left">
            <div class="scene-hud__header">
              <h2 class="scene-ro-heading">めされよ！<small>- らぐなろく -</small></h2>
              <span class="scene-hud__tag scene-hud__tag--ro">らぐなろく</span>
            </div>

            <div class="scene-dialogue">
              <img src="/chara-icon/sticker-bust-display/cd_happy.png" alt="カーディナル" class="scene-dialogue__avatar scene-dialogue__avatar--sticker" width="56" height="56" />
              <div class="scene-dialogue__bubble scene-dialogue__bubble--ro">
                <span class="scene-dialogue__name">カーディナル</span>
                <p>…ようこそ、らぐなろく側へ。エンチャント支援やMAP検索をすぐ使えますよ。</p>
              </div>
            </div>

            <div class="scene-chips" aria-label="RO公開ツール">
              <NuxtLink v-for="tool in publicTools" :key="tool.path" :to="tool.path" class="scene-chip scene-chip--ro">
                {{ tool.title }}
              </NuxtLink>
              <NuxtLink to="/ro/tool" class="scene-chip scene-chip--ro">ツール一覧</NuxtLink>
            </div>

            <div v-if="latestRoArticles.length > 0" class="scene-list">
              <div class="scene-list__label">新着のRO記事</div>
              <ul>
                <li v-for="article in latestRoArticles" :key="article.path">
                  <NuxtLink :to="article.path" class="scene-list__link">
                    <span class="scene-list__title">{{ article.title }}</span>
                    <time v-if="article.created_at" class="scene-list__date">{{ formatToJapaneseDate(article.created_at) }}</time>
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <div class="scene-hud__actions">
              <NuxtLink to="/ro" class="scene-cta scene-cta--ro">
                <span>ROサイトへ進む</span>
                <ArrowRight :size="16" aria-hidden="true" />
              </NuxtLink>
            </div>
          </article>
        </div>

        <!-- 案内 (about): 中央空間に浮上する案内パネル -->
        <div v-else-if="activeScene === 'about'" key="about" class="scene-layer">
          <article class="scene-hud scene-hud--center">
            <div class="scene-hud__header">
              <h2 class="scene-about-heading">このサイトについて</h2>
              <span class="scene-hud__tag scene-hud__tag--tech">めされよ！</span>
            </div>

            <p class="scene-about-desc">
              初心者向けのやさしいIT用語解説ブログ（メサニア＆ユイ）と、ラグナロクオンライン攻略・自作ツール置き場（カーディナル）をひとつにまとめた個人サイトです。
            </p>

            <div class="scene-about-casts">
              <div class="about-cast-pill">
                <img src="/character-icons/mesa_happy.png" alt="メサニア" width="40" height="40" />
                <div><strong>メサニア</strong><small>IT用語・CSS図鑑案内</small></div>
              </div>
              <div class="about-cast-pill">
                <img src="/chara-icon/sticker-bust-display/cd_normal.png" alt="カーディナル" width="40" height="40" class="is-sticker" />
                <div><strong>カーディナル</strong><small>RO考察・自作ツール案内</small></div>
              </div>
            </div>

            <div class="scene-chips">
              <NuxtLink to="/about" class="scene-chip scene-chip--tech">ITサイトについて</NuxtLink>
              <NuxtLink to="/ro/about" class="scene-chip scene-chip--ro">ROサイトについて</NuxtLink>
              <NuxtLink to="/privacy" class="scene-chip scene-chip--tech">プライバシー</NuxtLink>
              <a href="https://x.com/mesa2a" target="_blank" rel="noopener noreferrer" class="scene-chip scene-chip--tech">X: @mesa2a</a>
              <a href="https://x.com/kado_mesa" target="_blank" rel="noopener noreferrer" class="scene-chip scene-chip--ro">X: @kado_mesa</a>
            </div>
          </article>
        </div>
      </Transition>
    </div>

    <!-- 6. オリジナル外周 UI -->
    <!-- 左上: 本物透過ロゴの和紙ピル -->
    <div class="corner corner--tl">
      <button type="button" class="portal-logo-btn" @click="selectScene('portal')" aria-label="めされよ！玄関へ戻る">
        <h1 class="portal-logo-heading">
          <img src="/logo_touka.webp" alt="めされよ！" class="portal-logo-img" width="150" height="36" />
        </h1>
      </button>
    </div>

    <!-- 右上: メサニア ⇄ カーディナルの顔付き「交代 ⇄」ピル ＋ 直通リンク -->
    <div class="corner corner--tr">
      <button type="button" data-baton-swap class="baton-pill" @click="swapBaton">
        <img src="/character-icons/mesa_happy.png" alt="" class="baton-pill__face" :class="{ 'is-lead': focus !== 'ro' }" width="26" height="26" />
        <span class="baton-pill__label">
          交代
          <span
            data-baton-glyph
            class="baton-pill__glyph"
            :style="{ transform: `rotate(${batonSpinCount * 180}deg)` }"
            aria-hidden="true"
          >⇄</span>
        </span>
        <img src="/chara-icon/sticker-bust-display/cd_normal.png" alt="" class="baton-pill__face baton-pill__face--ro" :class="{ 'is-lead': focus === 'ro' }" width="26" height="26" />
      </button>
      <div class="corner-direct-links">
        <NuxtLink to="/tech" class="corner-mini-link">ITへ</NuxtLink>
        <NuxtLink to="/ro" class="corner-mini-link corner-mini-link--ro">ROへ</NuxtLink>
      </div>
    </div>

    <!-- 画面下中央: 和紙ピル型「栞（しおり）ドック」 -->
    <nav class="bookmark-dock-wrap" aria-label="めされよ！案内タブ">
      <div class="bookmark-dock" :class="{ 'has-slider': dockIndicator.ready }">
        <span
          data-dock-slider
          class="bookmark-dock__slider"
          :class="`is-accent-${activeSceneConfig.accent}`"
          :style="dockSliderStyle"
          aria-hidden="true"
        ></span>
        <ul class="bookmark-dock__list">
          <li v-for="scene in PORTAL_SCENES" :key="scene.id">
            <button
              :ref="(el) => setTabRef(scene.id, el)"
              type="button"
              :data-scene-nav="scene.id"
              class="bookmark-tab"
              :class="[`is-accent-${scene.accent}`, { 'is-active': activeScene === scene.id }]"
              @click="selectScene(scene.id)"
            >
              <span class="bookmark-tab__dot" aria-hidden="true"></span>
              <span class="bookmark-tab__text">{{ scene.label }}</span>
              <svg v-if="activeScene === scene.id" viewBox="0 0 60 8" class="bookmark-tab__brush" aria-hidden="true">
                <path d="M 3 5 Q 28 2 57 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
              </svg>
            </button>
          </li>
        </ul>
      </div>
    </nav>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { formatToJapaneseDate } from '~/utils/dateFormat'
import {
  PORTAL_SCENES,
  clampSplitRatio,
  computeSlashGeometry,
  getNextBatonScene,
  getPortalScene,
  resolvePortalFocus,
  resolveSceneTransition,
  stepSpring,
  type PortalSceneAccent,
  type PortalSceneId,
  type PortalSceneTransition,
} from '~/utils/portalStage'

export interface PortalArticleSummary {
  path: string
  title: string
  created_at?: string | Date
}

export interface PortalToolLink {
  path: string
  title: string
  description?: string
}

defineProps<{
  latestTechArticles: PortalArticleSummary[]
  latestRoArticles: PortalArticleSummary[]
  publicTools: PortalToolLink[]
}>()

const checkPrefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const prefersReducedMotion = ref<boolean>(checkPrefersReducedMotion())
const stageRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const roVideoRef = ref<HTMLVideoElement | null>(null)

const activeScene = ref<PortalSceneId>('portal')
const sceneTransition = ref<PortalSceneTransition>('instant')
const isFanOpen = ref<boolean>(false)
const batonSpinCount = ref<number>(0)
const slashEnergy = ref<number>(0)

const tabButtonRefs = new Map<PortalSceneId, HTMLElement>()
const dockIndicator = ref<{ left: number; width: number; ready: boolean }>({
  left: 0,
  width: 0,
  ready: false,
})

const targetRatio = ref<number>(0.5)
const currentRatio = ref<number>(0.5)
let velocity = 0
const isDragging = ref<boolean>(false)

const pointer = ref({ x: 0.5, y: 0.5, vx: 0, vy: 0, lastX: 0.5, lastY: 0.5 })

const activeSceneConfig = computed(() => getPortalScene(activeScene.value))
const sceneTransitionClass = computed(() => `scene-${sceneTransition.value}`)
const focus = computed(() => resolvePortalFocus(targetRatio.value))
const geometry = computed(() => computeSlashGeometry(currentRatio.value, 7))
const boundaryGlowOpacity = computed(() => {
  const r = currentRatio.value
  if (r <= 0.02 || r >= 0.98) return 0
  return Math.min(1, 0.85 + slashEnergy.value * 0.15)
})
const slashGlowBackOpacity = computed(() => {
  const r = currentRatio.value
  if (r <= 0.02 || r >= 0.98) return 0
  const speedBoost = Math.min(0.45, Math.abs(velocity) * 6)
  return Math.min(0.85, 0.14 + slashEnergy.value * 0.55 + speedBoost)
})
const ambientVeilOpacity = computed(() => {
  if (activeScene.value === 'motion') return 0.2
  if (activeScene.value === 'about') return 0.28
  return 0
})

const dockSliderStyle = computed(() => {
  if (!dockIndicator.value.ready) {
    return { opacity: 0 }
  }
  return {
    opacity: 1,
    width: `${dockIndicator.value.width}px`,
    transform: `translate3d(${dockIndicator.value.left}px, 0, 0)`,
  }
})

const cameraStyle = computed(() => {
  const cfg = activeSceneConfig.value
  if (prefersReducedMotion.value) {
    return {
      filter: cfg.blurPx > 0 ? `blur(${cfg.blurPx}px)` : 'none',
    }
  }
  const px = (pointer.value.x - 0.5) * -1.4
  const py = (pointer.value.y - 0.5) * -1.0
  const tx = cfg.cameraX + px
  const ty = cfg.cameraY + py
  return {
    transform: `scale(${cfg.cameraScale}) translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0)`,
    filter: cfg.blurPx > 0 ? `blur(${cfg.blurPx}px)` : 'none',
  }
})

function setTabRef(id: PortalSceneId, el: unknown) {
  if (el instanceof HTMLElement) {
    tabButtonRefs.set(id, el)
  } else {
    tabButtonRefs.delete(id)
  }
}

function updateDockIndicator() {
  const btn = tabButtonRefs.get(activeScene.value)
  if (!btn) return
  const width = btn.offsetWidth
  const left = btn.offsetLeft
  if (width > 0) {
    dockIndicator.value = { left, width, ready: true }
  }
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vRot: number
  label: string
  isAccent: boolean
}

interface BurstDot {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  size: number
}

const techWords = ['API', 'DNS', 'CSS', 'TLS']
const particles: Particle[] = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 0.137) % 1,
  y: (i * 0.293) % 1,
  vx: ((i % 5) - 2) * 0.00018,
  vy: 0.00042 + (i % 4) * 0.00014,
  size: 4.5 + (i % 4) * 1.3,
  rot: (i * 0.7) % (Math.PI * 2),
  vRot: ((i % 3) - 1) * 0.018,
  label: techWords[i % techWords.length] ?? 'API',
  isAccent: i % 4 === 0,
}))
const bursts: BurstDot[] = []

let rafId: number | null = null
let motionMediaQuery: MediaQueryList | null = null

function spawnBatonBurst(xNorm: number, accent: PortalSceneAccent = 'rose') {
  if (prefersReducedMotion.value) return
  const paletteByAccent: Record<PortalSceneAccent, readonly [string, string, string]> = {
    rose: ['#e11d48', '#fb7185', '#ffd451'],
    honey: ['#f59e0b', '#ffd451', '#fb7185'],
    ice: ['#0284c7', '#38bdf8', '#ffd451'],
  }
  const palette = paletteByAccent[accent]
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16
    const speed = 0.002 + (i % 3) * 0.0012
    bursts.push({
      x: xNorm,
      y: 0.5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color: palette[i % 3] ?? '#ffd451',
      size: 2.8 + (i % 3) * 1.1,
    })
  }
}

function applyRatio(next: number, emitBurst: boolean, accent: PortalSceneAccent = activeSceneConfig.value.accent) {
  const clamped = clampSplitRatio(next)
  const diff = Math.abs(targetRatio.value - clamped)
  targetRatio.value = clamped
  if (prefersReducedMotion.value) {
    currentRatio.value = clamped
    velocity = 0
    slashEnergy.value = 0
  } else {
    if (emitBurst && (diff > 0.05 || slashEnergy.value > 0.5)) {
      spawnBatonBurst(geometry.value.midX / 100, accent)
    }
    ensureLoopRunning()
  }
}

function selectScene(id: PortalSceneId) {
  const prev = activeScene.value
  const cfg = getPortalScene(id)
  sceneTransition.value = resolveSceneTransition(prev, cfg.id, prefersReducedMotion.value)
  activeScene.value = cfg.id
  if (cfg.id !== 'motion') {
    isFanOpen.value = false
  }
  const changed = prev !== cfg.id
  if (changed && !prefersReducedMotion.value) {
    slashEnergy.value = 1
  }
  applyRatio(cfg.ratio, changed, cfg.accent)
}

function swapBaton() {
  if (!prefersReducedMotion.value) {
    batonSpinCount.value += 1
  }
  const nextScene = getNextBatonScene(focus.value)
  selectScene(nextScene)
}

function toggleFan() {
  isFanOpen.value = !isFanOpen.value
}

function closeFan() {
  isFanOpen.value = false
}

function onPointerMove(event: PointerEvent) {
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  pointer.value = {
    x: nx,
    y: ny,
    vx: Math.max(-0.04, Math.min(0.04, nx - pointer.value.lastX)),
    vy: Math.max(-0.04, Math.min(0.04, ny - pointer.value.lastY)),
    lastX: nx,
    lastY: ny,
  }

  if (isDragging.value) {
    const draggedRatio = clampSplitRatio(1 - nx)
    targetRatio.value = draggedRatio
    currentRatio.value = draggedRatio
    velocity = 0
  }
}

function onPointerLeave() {
  pointer.value = { ...pointer.value, x: 0.5, y: 0.5, vx: 0, vy: 0 }
}

function onHandlePointerDown(event: PointerEvent) {
  isDragging.value = true
  const target = event.currentTarget as HTMLElement | null
  if (target && typeof target.setPointerCapture === 'function') {
    try {
      target.setPointerCapture(event.pointerId)
    } catch {
      // jsdom 等未実装環境では無視
    }
  }
}

function onGlobalPointerUp() {
  if (!isDragging.value) return
  isDragging.value = false
  if (currentRatio.value <= 0.22) applyRatio(0, false)
  else if (currentRatio.value >= 0.78) applyRatio(1, false)
}

function onHandleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    applyRatio(targetRatio.value - 0.18, false)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    applyRatio(targetRatio.value + 0.18, false)
  }
}

function onGlobalKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  const index = ['1', '2', '3', '4', '5'].indexOf(event.key)
  if (index >= 0 && PORTAL_SCENES[index]) {
    selectScene(PORTAL_SCENES[index]!.id)
  }
}

function drawCanvasFrame() {
  const canvas = canvasRef.value
  const stage = stageRef.value
  if (!canvas || !stage) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const rect = stage.getBoundingClientRect()
  const w = Math.max(1, Math.floor(rect.width))
  const h = Math.max(1, Math.floor(rect.height))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  ctx.clearRect(0, 0, w, h)

  if (prefersReducedMotion.value) return

  const geo = geometry.value
  pointer.value.vx *= 0.9
  pointer.value.vy *= 0.9

  for (const p of particles) {
    const dx = p.x - pointer.value.x
    const dy = p.y - pointer.value.y
    const dist = Math.hypot(dx, dy)
    if (dist < 0.18) {
      p.vx += pointer.value.vx * 0.05 + (dx / Math.max(0.02, dist)) * 0.00018
      p.vy += pointer.value.vy * 0.04
    }
    p.vx = p.vx * 0.98 + Math.sin(p.y * 9 + p.rot) * 0.00003
    p.vy = p.vy * 0.98 + 0.000018
    p.x += p.vx
    p.y += p.vy
    p.rot += p.vRot
    if (p.y > 1.04) {
      p.y = -0.04
      p.x = (p.x + 0.37) % 1
    }
    if (p.x < -0.04) p.x = 1.04
    if (p.x > 1.04) p.x = -0.04

    const boundaryNorm = (geo.topX + (geo.bottomX - geo.topX) * p.y) / 100
    const isInRo = p.x >= boundaryNorm

    ctx.save()
    ctx.translate(p.x * w, p.y * h)
    ctx.rotate(p.rot)
    if (isInRo) {
      ctx.fillStyle = p.isAccent ? 'rgba(255, 212, 81, 0.72)' : 'rgba(56, 189, 248, 0.48)'
      ctx.beginPath()
      ctx.moveTo(0, -p.size * 0.72)
      ctx.lineTo(p.size * 0.48, 0)
      ctx.lineTo(0, p.size * 0.72)
      ctx.lineTo(-p.size * 0.48, 0)
      ctx.closePath()
      ctx.fill()
    } else if (p.isAccent) {
      ctx.font = '700 10px "M PLUS Rounded 1c", sans-serif'
      ctx.fillStyle = 'rgba(225, 29, 72, 0.34)'
      ctx.fillText(p.label, 0, 0)
    } else {
      ctx.fillStyle = 'rgba(251, 113, 133, 0.36)'
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]
    if (!b) continue
    b.x += b.vx
    b.y += b.vy
    b.life -= 0.032
    if (b.life <= 0) {
      bursts.splice(i, 1)
      continue
    }
    ctx.globalAlpha = b.life
    ctx.fillStyle = b.color
    ctx.beginPath()
    ctx.arc(b.x * w, b.y * h, b.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  }
}

function tick() {
  rafId = null
  if (typeof document !== 'undefined' && document.hidden) return

  let keepGoing = !prefersReducedMotion.value
  if (!isDragging.value && !prefersReducedMotion.value) {
    const step = stepSpring(currentRatio.value, targetRatio.value, velocity)
    currentRatio.value = step.value
    velocity = step.velocity
    if (slashEnergy.value > 0) {
      slashEnergy.value = slashEnergy.value < 0.01 ? 0 : slashEnergy.value * 0.9
    }
    keepGoing = !step.settled || bursts.length > 0 || slashEnergy.value > 0 || !prefersReducedMotion.value
  }

  drawCanvasFrame()

  if (keepGoing && typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(tick)
  }
}

function ensureLoopRunning() {
  if (rafId !== null || typeof requestAnimationFrame !== 'function') return
  rafId = requestAnimationFrame(tick)
}

function handleReducedMotionChange(event: MediaQueryListEvent) {
  prefersReducedMotion.value = event.matches
  if (event.matches) {
    currentRatio.value = targetRatio.value
    velocity = 0
    slashEnergy.value = 0
    sceneTransition.value = 'instant'
    roVideoRef.value?.pause()
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    drawCanvasFrame()
  } else {
    roVideoRef.value?.play().catch(() => {})
    ensureLoopRunning()
  }
}

function handleVisibilityChange() {
  if (typeof document === 'undefined') return
  if (document.hidden) {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  } else if (!prefersReducedMotion.value) {
    ensureLoopRunning()
  }
}

watch(activeScene, () => {
  nextTick(updateDockIndicator)
})

onMounted(() => {
  prefersReducedMotion.value = checkPrefersReducedMotion()
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    motionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (typeof motionMediaQuery.addEventListener === 'function') {
      motionMediaQuery.addEventListener('change', handleReducedMotionChange)
    }
  }
  window.addEventListener('pointerup', onGlobalPointerUp)
  window.addEventListener('keydown', onGlobalKeydown)
  window.addEventListener('resize', updateDockIndicator)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  nextTick(updateDockIndicator)

  const nuxtApp = typeof useNuxtApp === 'function' ? (useNuxtApp() as { $gsap?: any }) : null
  if (!prefersReducedMotion.value && nuxtApp?.$gsap && stageRef.value) {
    try {
      const chrome = stageRef.value.querySelectorAll('.corner, .bookmark-dock-wrap')
      if (chrome.length > 0 && typeof nuxtApp.$gsap.fromTo === 'function') {
        nuxtApp.$gsap.fromTo(
          chrome,
          { opacity: 0.25, y: 10 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power2.out', clearProps: 'transform,opacity' }
        )
      }
    } catch {
      // テスト環境等で失敗しても続行
    }
  }

  if (!prefersReducedMotion.value) {
    ensureLoopRunning()
  }
})

onBeforeUnmount(() => {
  if (rafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (motionMediaQuery && typeof motionMediaQuery.removeEventListener === 'function') {
    motionMediaQuery.removeEventListener('change', handleReducedMotionChange)
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointerup', onGlobalPointerUp)
    window.removeEventListener('keydown', onGlobalKeydown)
    window.removeEventListener('resize', updateDockIndicator)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
})
</script>

<style scoped lang="scss">
.washi-hub {
  position: relative;
  height: 100dvh;
  min-height: 540px;
  width: 100%;
  overflow: hidden;
  background: #fffaf7;
  isolation: isolate;
  color: #2b2528;
  font-family: 'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif;
}

.hub-camera {
  position: absolute;
  inset: -3%;
  transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), filter 0.55s ease;
  will-change: transform, filter;
}

.world-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.world-layer--tech {
  z-index: 1;
  background: #fffaf7;
}

.world-layer--ro {
  z-index: 2;
  background: #f5fbff;
}

.world-visual {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;

  &--tech {
    object-position: 18% center;
  }

  &--ro {
    object-position: 82% center;
  }
}

.world-sayagata {
  position: absolute;
  inset: 0;
  opacity: 0.08;
  background-image: url('/sayagata.svg');
  background-size: 320px;
  mix-blend-mode: multiply;
}

.world-wash {
  position: absolute;
  inset: 0;

  &--tech {
    background: linear-gradient(
      90deg,
      rgba(255, 250, 247, 0.04) 0%,
      rgba(255, 241, 242, 0.32) 45%,
      rgba(255, 250, 247, 0.78) 100%
    );
  }

  &--ro {
    background: linear-gradient(
      90deg,
      rgba(245, 251, 255, 0.82) 0%,
      rgba(224, 242, 254, 0.35) 52%,
      rgba(245, 251, 255, 0.05) 100%
    );
  }
}

.world-halo-ring {
  position: absolute;
  right: -6rem;
  top: -6rem;
  width: clamp(250px, 32vw, 440px);
  height: clamp(250px, 32vw, 440px);
  color: rgba(56, 189, 248, 0.3);
  pointer-events: none;
  animation: haloSpin 38s linear infinite;

  &__gold {
    stroke: rgba(255, 212, 81, 0.45);
  }
}

@keyframes haloSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.world-watermark {
  position: absolute;
  font-size: clamp(3.2rem, 10vw, 8.2rem);
  font-weight: 900;
  letter-spacing: 0.08em;
  line-height: 1;
  pointer-events: none;
  user-select: none;
  opacity: 0.075;
  transition: opacity 0.55s ease, transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);

  &--tech {
    left: 4%;
    bottom: 15%;
    color: #e11d48;
  }

  &--ro {
    right: 4%;
    bottom: 15%;
    color: #0284c7;
  }

  &.is-emphasized {
    opacity: 0.13;
    transform: translate3d(0, -6px, 0) scale(1.03);
  }

  &.is-receded {
    opacity: 0.03;
    transform: translate3d(0, 6px, 0) scale(0.97);
  }
}

.world-ambient-veil {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: radial-gradient(circle at 50% 45%, rgba(255, 250, 247, 0.72), rgba(255, 241, 242, 0.48));
  transition: opacity 0.5s ease;
}

/* 和モダン角飾り & 柔らかい和紙ヴィネット */
.washi-frame {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  box-shadow: inset 0 0 68px rgba(255, 250, 247, 0.55);
}

.washi-corner {
  position: absolute;
  width: 22px;
  height: 22px;
  border-color: rgba(225, 29, 72, 0.28);

  &--tl { top: 0.75rem; left: 0.75rem; border-top: 2px solid; border-left: 2px solid; border-top-left-radius: 6px; }
  &--tr { top: 0.75rem; right: 0.75rem; border-top: 2px solid; border-right: 2px solid; border-top-right-radius: 6px; border-color: rgba(2, 132, 199, 0.28); }
  &--bl { bottom: 0.75rem; left: 0.75rem; border-bottom: 2px solid; border-left: 2px solid; border-bottom-left-radius: 6px; }
  &--br { bottom: 0.75rem; right: 0.75rem; border-bottom: 2px solid; border-right: 2px solid; border-bottom-right-radius: 6px; border-color: rgba(2, 132, 199, 0.28); }
}

.hub-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 4;
  pointer-events: none;
}

.hub-slash-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 5;
  pointer-events: none;
}

.hub-baton-handle {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 12;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 9999px;
  border: 2px solid rgba(255, 255, 255, 0.96);
  background: linear-gradient(135deg, #e11d48, #f59e0b 50%, #0284c7);
  color: #fff;
  font-weight: 900;
  font-size: 0.9rem;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 24px rgba(43, 37, 40, 0.22);
  cursor: ew-resize;
  touch-action: none;
  transition: transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease, box-shadow 0.24s ease;

  &:hover {
    transform: translate(-50%, -50%) scale(1.1);
  }

  &.is-dragging {
    transform: translate(-50%, -50%) scale(1.18);
    box-shadow:
      0 0 0 8px rgba(255, 212, 81, 0.28),
      0 14px 32px rgba(43, 37, 40, 0.28);
  }

  &:focus-visible {
    outline: 3px solid #ffd451;
    outline-offset: 3px;
  }
}

/* 中央ステージ＆シーン遷移トランジション */
.hub-stage-body {
  position: absolute;
  inset: 0;
  z-index: 9;
  pointer-events: none;
}

.scene-layer {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4.75rem clamp(1rem, 4vw, 3.5rem) 5.5rem;
  pointer-events: none;
}

.scene-from-right-enter-active,
.scene-from-left-enter-active {
  transition:
    opacity 0.52s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.52s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.52s ease;
}

.scene-from-right-leave-active,
.scene-from-left-leave-active {
  transition:
    opacity 0.34s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.34s cubic-bezier(0.4, 0, 0.2, 1),
    filter 0.34s ease;
}

.scene-from-right-enter-from {
  opacity: 0;
  transform: translate3d(38px, 6px, 0) scale(0.96);
  filter: blur(6px);
}

.scene-from-right-leave-to {
  opacity: 0;
  transform: translate3d(-26px, 0, 0) scale(0.97);
  filter: blur(4px);
}

.scene-from-left-enter-from {
  opacity: 0;
  transform: translate3d(-38px, 6px, 0) scale(0.96);
  filter: blur(6px);
}

.scene-from-left-leave-to {
  opacity: 0;
  transform: translate3d(26px, 0, 0) scale(0.97);
  filter: blur(4px);
}

.scene-bloom-enter-active {
  transition:
    opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.48s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.48s ease;
}

.scene-bloom-leave-active {
  transition:
    opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    filter 0.3s ease;
}

.scene-bloom-enter-from {
  opacity: 0;
  transform: translate3d(0, 20px, 0) scale(0.94);
  filter: blur(6px);
}

.scene-bloom-leave-to {
  opacity: 0;
  transform: translate3d(0, -14px, 0) scale(0.96);
  filter: blur(4px);
}

.scene-instant-enter-active,
.scene-instant-leave-active {
  transition: none;
}

@keyframes hudChildReveal {
  from {
    opacity: 0;
    transform: translate3d(0, 10px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

.scene-portal-overlay {
  margin-top: auto;
  margin-bottom: 0.75rem;
  text-align: center;
  pointer-events: auto;
}

.scene-portal-overlay__lead {
  display: inline-block;
  margin: 0 0 0.6rem;
  padding: 0.3rem 0.95rem;
  border-radius: 9999px;
  background: rgba(255, 250, 247, 0.9);
  border: 1px solid rgba(225, 29, 72, 0.16);
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  box-shadow: 0 8px 20px rgba(43, 37, 40, 0.08);
  animation: hudChildReveal 0.44s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.scene-portal-overlay__pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  animation: hudChildReveal 0.48s cubic-bezier(0.22, 1, 0.36, 1) 70ms both;
}

.scene-pill {
  border: 0;
  border-radius: 9999px;
  padding: 0.55rem 1.15rem;
  font-size: 0.82rem;
  font-weight: 800;
  color: #fff;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(43, 37, 40, 0.16);
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover {
    transform: translateY(-2px) scale(1.03);
  }

  &:active {
    transform: translateY(0) scale(0.97);
  }

  &--tech {
    background: linear-gradient(135deg, #e11d48, #fb7185);
  }

  &--ro {
    background: linear-gradient(135deg, #0284c7, #38bdf8);
  }
}

/* 和紙すりガラスパネル */
.scene-hud {
  pointer-events: auto;
  width: min(100%, 30rem);
  max-height: calc(100dvh - 10.5rem);
  overflow-y: auto;
  padding: 1.35rem 1.45rem;
  border-radius: 1.5rem;
  background: rgba(255, 252, 249, 0.88);
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 22px 48px rgba(43, 37, 40, 0.15);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);

  & > * {
    animation: hudChildReveal 0.44s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  & > *:nth-child(1) { animation-delay: 40ms; }
  & > *:nth-child(2) { animation-delay: 80ms; }
  & > *:nth-child(3) { animation-delay: 120ms; }
  & > *:nth-child(4) { animation-delay: 160ms; }
  & > *:nth-child(5) { animation-delay: 200ms; }

  &--right { margin-left: auto; }
  &--left { margin-right: auto; }
  &--center { margin: 0 auto; width: min(100%, 34rem); }
}

.scene-hud__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.scene-hud__logo {
  height: 36px;
  width: auto;
  display: block;
}

.scene-ro-heading {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 900;
  color: #164e63;
  line-height: 1.2;

  small {
    display: block;
    font-size: 0.62em;
    color: #0284c7;
  }
}

.scene-about-heading {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 900;
  color: #2b2528;
}

.scene-hud__tag {
  padding: 0.22rem 0.7rem;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 800;

  &--tech {
    background: #fff1f2;
    color: #be123c;
    border: 1px solid rgba(225, 29, 72, 0.24);
  }

  &--ro {
    background: #e0f2fe;
    color: #0369a1;
    border: 1px solid rgba(2, 132, 199, 0.24);
  }
}

.scene-dialogue {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.9rem;
}

.scene-dialogue__avatar {
  width: 52px;
  height: 52px;
  border-radius: 9999px;
  object-fit: cover;
  border: 2px solid rgba(225, 29, 72, 0.28);
  background: #fff;
  flex-shrink: 0;

  &--sticker {
    width: 56px;
    height: 56px;
    border: 0;
    background: transparent;
    object-fit: contain;
    filter:
      drop-shadow(1.5px 0 0 rgba(255, 255, 252, 0.98))
      drop-shadow(-1.5px 0 0 rgba(255, 255, 252, 0.98))
      drop-shadow(0 1.5px 0 rgba(255, 255, 252, 0.98))
      drop-shadow(0 -1.5px 0 rgba(255, 255, 252, 0.98));
  }
}

.scene-dialogue__bubble {
  padding: 0.6rem 0.85rem;
  font-size: 0.8rem;
  line-height: 1.55;

  p {
    margin: 0;
  }

  &--it {
    background: #fff;
    border: 1.5px solid rgba(225, 29, 72, 0.2);
    border-radius: 14px;
  }

  &--ro {
    border: 1.5px solid rgba(58, 50, 48, 0.75);
    border-radius: 1.2em 1.45em 1.15em 1.35em / 1em 1.15em 0.96em 1.1em;
    background:
      repeating-linear-gradient(135deg, rgba(126, 202, 192, 0.2) 0 1.5px, transparent 1.5px 9px),
      rgba(255, 255, 252, 0.97);
    transform: rotate(0.35deg);
  }
}

.scene-dialogue__name {
  display: block;
  font-size: 0.7rem;
  font-weight: 800;
  margin-bottom: 0.1rem;
  color: #be123c;

  .scene-dialogue__bubble--ro & {
    color: #0369a1;
  }
}

.scene-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.9rem;
}

.scene-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.7rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }

  &--tech {
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(225, 29, 72, 0.22);
    color: #9f1239;

    &:hover {
      background: #e11d48;
      color: #fff;
    }
  }

  &--ro {
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(2, 132, 199, 0.24);
    color: #075985;

    &:hover {
      background: #0284c7;
      color: #fff;
    }
  }
}

.scene-list {
  padding: 0.65rem 0.8rem;
  border-radius: 0.9rem;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(43, 37, 40, 0.08);
  margin-bottom: 0.95rem;

  &__label {
    font-size: 0.68rem;
    font-weight: 800;
    color: #6b5b63;
    margin-bottom: 0.35rem;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  &__link {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.78rem;
    font-weight: 600;
    color: #2b2528;
    text-decoration: none;

    &:hover {
      color: #e11d48;
      text-decoration: underline;
    }
  }

  &__title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__date {
    flex-shrink: 0;
    font-size: 0.7rem;
    color: #6b5b63;
  }
}

.scene-hud__actions {
  display: flex;
}

.scene-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.68rem 1.3rem;
  border-radius: 9999px;
  color: #fff;
  font-size: 0.86rem;
  font-weight: 800;
  text-decoration: none;
  box-shadow: 0 10px 22px rgba(43, 37, 40, 0.16);
  transition: transform 0.22s ease;

  &:hover {
    transform: translateY(-2px);
  }

  &--tech { background: linear-gradient(135deg, #e11d48, #fb7185); }
  &--ro { background: linear-gradient(135deg, #0284c7, #38bdf8); }
}

/* 動き図鑑: 和紙の色見本帳（扇状に展開・格納する双方向ファン・デッキ） */
.scene-motion-wrap {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fan-deck {
  position: relative;
  width: min(92vw, 560px);
  height: 300px;
  display: grid;
  place-items: center;
  cursor: pointer;
  outline: none;

  &.is-open {
    cursor: default;
  }
}

.fan-cover {
  position: relative;
  grid-area: 1 / 1;
  z-index: 2;
  width: 210px;
  height: 256px;
  border-radius: 18px;
  border: 2px solid rgba(225, 29, 72, 0.3);
  background: linear-gradient(160deg, #fffaf7 0%, #fff1f2 100%);
  box-shadow:
    0 20px 42px rgba(43, 37, 40, 0.18),
    6px 6px 0 rgba(255, 212, 81, 0.55);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  padding: 1.5rem;
  text-align: center;
  opacity: 1;
  transform: scale(1) rotate(0deg);
  pointer-events: auto;
  transition: transform 0.44s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;

  &:hover {
    transform: translateY(-5px) rotate(-1.5deg);
  }

  .fan-deck.is-open & {
    opacity: 0;
    transform: scale(0.84) translateY(14px) rotate(-5deg);
    pointer-events: none;
  }

  &__kicker {
    font-size: 0.72rem;
    font-weight: 800;
    color: #be123c;
    padding: 0.18rem 0.65rem;
    border-radius: 9999px;
    background: #fff;
    border: 1px solid rgba(225, 29, 72, 0.2);
  }

  &__title {
    font-size: 1.25rem;
    font-weight: 900;
    color: #2b2528;
  }

  &__hint {
    font-size: 0.76rem;
    font-weight: 700;
    color: #5c4f55;
  }
}

.fan-pin,
.fan-spread__pin {
  position: absolute;
  bottom: 14px;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  background: radial-gradient(circle at 35% 35%, #fff5c0, #d97706);
  border: 1.5px solid #fff;
  box-shadow: 0 2px 6px rgba(43, 37, 40, 0.28);
}

.fan-spread {
  position: relative;
  grid-area: 1 / 1;
  z-index: 3;
  width: 100%;
  height: 300px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  pointer-events: none;

  .fan-deck.is-open & {
    pointer-events: auto;
  }

  &__pin {
    opacity: 0;
    transform: translateX(-50%) scale(0.6);
    transition: opacity 0.28s ease, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);

    .fan-deck.is-open & {
      opacity: 1;
      transform: translateX(-50%) scale(1);
    }
  }
}

.fan-card {
  position: absolute;
  bottom: 44px;
  left: 50%;
  width: 146px;
  height: 204px;
  margin-left: -73px;
  transform-origin: center 112%;
  border-radius: 16px;
  border: 1.5px solid rgba(43, 37, 40, 0.16);
  background: rgba(255, 250, 247, 0.96);
  box-shadow: 0 14px 30px rgba(43, 37, 40, 0.14);
  padding: 0.8rem 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  text-align: center;
  --fan-angle: 0deg;
  --fan-y: 0px;
  --fan-delay: 0ms;
  opacity: 0;
  transform: rotate(0deg) translateY(18px) scale(0.82);
  pointer-events: none;
  transition:
    transform 0.42s cubic-bezier(0.32, 0.72, 0, 1),
    opacity 0.26s ease,
    box-shadow 0.25s ease;

  .fan-deck.is-open & {
    opacity: 1;
    transform: rotate(var(--fan-angle)) translateY(var(--fan-y)) scale(1);
    pointer-events: auto;
    transition:
      transform 0.54s cubic-bezier(0.34, 1.48, 0.64, 1) var(--fan-delay),
      opacity 0.32s ease var(--fan-delay),
      box-shadow 0.25s ease;

    &:hover {
      transform: rotate(var(--fan-angle)) translateY(calc(var(--fan-y) - 10px)) scale(1.04);
      z-index: 4;
    }
  }

  &__tag {
    font-size: 0.66rem;
    font-weight: 800;
    color: #be123c;
    background: #fff1f2;
    padding: 0.14rem 0.5rem;
    border-radius: 9999px;
  }

  &__title {
    font-size: 0.88rem;
    font-weight: 900;
    color: #2b2528;
  }

  small {
    font-size: 0.68rem;
    color: #5c4f55;
    font-weight: 600;
  }

  &--1 { --fan-angle: -21deg; --fan-y: -6px; --fan-delay: 0ms; }
  &--2 { --fan-angle: -7deg; --fan-y: -10px; --fan-delay: 45ms; }
  &--3 { --fan-angle: 7deg; --fan-y: -10px; --fan-delay: 90ms; }
  &--4 { --fan-angle: 21deg; --fan-y: -6px; --fan-delay: 135ms; }

  &--cta {
    text-decoration: none;
    background: linear-gradient(155deg, #e11d48, #fb7185);
    border-color: transparent;

    .fan-card__tag {
      background: rgba(255, 255, 255, 0.22);
      color: #fff;
    }

    .fan-card__title,
    small {
      color: #fff;
    }

    &:hover {
      box-shadow: 0 20px 38px rgba(225, 29, 72, 0.3);
    }
  }
}

.fan-card__svg {
  width: 100%;
  height: 44px;
}

.fan-brush-path {
  stroke-dasharray: 160;
  animation: fanStroke 1.8s ease-in-out infinite alternate;
}

@keyframes fanStroke {
  from { stroke-dashoffset: 160; }
  to { stroke-dashoffset: 0; }
}

.fan-ripple-box {
  position: relative;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
}

.fan-ripple-core {
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  background: #e11d48;
}

.fan-ripple {
  position: absolute;
  inset: 4px;
  border-radius: 9999px;
  border: 2px solid #fb7185;
  animation: fanRipple 1.8s ease-out infinite;

  &--delay {
    animation-delay: 0.9s;
  }
}

@keyframes fanRipple {
  0% { transform: scale(0.35); opacity: 0.9; }
  100% { transform: scale(1.25); opacity: 0; }
}

.fan-bounce-word {
  display: flex;
  gap: 0.12rem;
  font-size: 1.05rem;
  font-weight: 900;
  color: #be123c;

  span {
    display: inline-block;
    animation: fanBounceChar 1.4s ease-in-out infinite;
    animation-delay: calc(var(--bi) * 140ms);
  }
}

@keyframes fanBounceChar {
  0%, 100% { transform: translateY(0); }
  40% { transform: translateY(-7px); }
}

.fan-close-btn {
  position: relative;
  z-index: 5;
  border: 1px solid rgba(43, 37, 40, 0.2);
  border-radius: 9999px;
  padding: 0.35rem 0.95rem;
  background: rgba(255, 255, 255, 0.92);
  font-size: 0.74rem;
  font-weight: 800;
  color: #2b2528;
  cursor: pointer;
  opacity: 0;
  transform: translateY(10px) scale(0.94);
  pointer-events: none;
  transition:
    opacity 0.24s ease,
    transform 0.32s ease,
    border-color 0.2s ease,
    color 0.2s ease;

  .fan-deck.is-open & {
    opacity: 1;
    transform: translateY(0) scale(1);
    pointer-events: auto;
    transition:
      opacity 0.32s ease 0.16s,
      transform 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.16s,
      border-color 0.2s ease,
      color 0.2s ease;
  }

  &:hover {
    border-color: #e11d48;
    color: #e11d48;
  }
}

/* 案内 */
.scene-about-desc {
  margin: 0 0 0.85rem;
  font-size: 0.82rem;
  line-height: 1.65;
  color: #4a3f45;
}

.scene-about-casts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
  margin-bottom: 0.9rem;
}

.about-cast-pill {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.5rem 0.65rem;
  border-radius: 0.9rem;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(43, 37, 40, 0.1);

  img {
    width: 40px;
    height: 40px;
    border-radius: 9999px;
    object-fit: cover;
    flex-shrink: 0;

    &.is-sticker {
      border-radius: 0;
      object-fit: contain;
    }
  }

  strong { display: block; font-size: 0.78rem; }
  small { display: block; font-size: 0.68rem; color: #5c4f55; }
}

/* 左上・右上・下中央のオリジナルUI */
.corner {
  position: absolute;
  z-index: 15;
  display: flex;
  align-items: center;
  gap: 0.45rem;

  &--tl {
    top: clamp(0.85rem, 2vw, 1.35rem);
    left: clamp(0.85rem, 2.5vw, 1.75rem);
  }

  &--tr {
    top: clamp(0.85rem, 2vw, 1.35rem);
    right: clamp(0.85rem, 2.5vw, 1.75rem);
  }
}

.portal-logo-btn {
  border: 1px solid rgba(225, 29, 72, 0.16);
  border-radius: 9999px;
  padding: 0.35rem 0.9rem;
  background: rgba(255, 250, 247, 0.88);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 20px rgba(43, 37, 40, 0.08);
  cursor: pointer;
}

.portal-logo-heading {
  margin: 0;
  display: block;
}

.portal-logo-img {
  height: 28px;
  width: auto;
  display: block;
}

.baton-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.45rem;
  border-radius: 9999px;
  border: 1px solid rgba(43, 37, 40, 0.14);
  background: rgba(255, 250, 247, 0.9);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 20px rgba(43, 37, 40, 0.12);
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }

  &__face {
    width: 26px;
    height: 26px;
    border-radius: 9999px;
    object-fit: cover;
    opacity: 0.55;
    transition: opacity 0.2s ease, transform 0.2s ease;

    &--ro {
      object-fit: contain;
      border-radius: 0;
    }

    &.is-lead {
      opacity: 1;
      transform: scale(1.1);
    }
  }

  &__label {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.75rem;
    font-weight: 800;
    color: #2b2528;
    padding: 0 0.15rem;
  }

  &__glyph {
    display: inline-block;
    transition: transform 0.52s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
}

.corner-direct-links {
  display: flex;
  gap: 0.25rem;
}

.corner-mini-link {
  padding: 0.34rem 0.65rem;
  border-radius: 9999px;
  background: rgba(255, 250, 247, 0.86);
  border: 1px solid rgba(225, 29, 72, 0.2);
  font-size: 0.72rem;
  font-weight: 800;
  color: #be123c;
  text-decoration: none;

  &--ro {
    border-color: rgba(2, 132, 199, 0.24);
    color: #0369a1;
  }
}

/* 画面下中央：和紙ピル型「栞（しおり）ドック」 */
.bookmark-dock-wrap {
  position: absolute;
  left: 50%;
  bottom: clamp(0.85rem, 2.2vw, 1.35rem);
  transform: translateX(-50%);
  z-index: 15;
  max-width: calc(100% - 1.5rem);
}

.bookmark-dock {
  position: relative;
  padding: 0.38rem 0.5rem;
  border-radius: 9999px;
  background: rgba(255, 250, 247, 0.9);
  border: 1.5px solid rgba(225, 29, 72, 0.16);
  box-shadow: 0 14px 32px rgba(43, 37, 40, 0.14);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  overflow-x: auto;

  &__list {
    position: relative;
    z-index: 1;
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    align-items: center;
    gap: 0.2rem;
  }

  &__slider {
    position: absolute;
    top: 0.38rem;
    bottom: 0.38rem;
    left: 0;
    border-radius: 9999px;
    z-index: 0;
    pointer-events: none;
    background: #fff1f2;
    transition:
      transform 0.44s cubic-bezier(0.22, 1, 0.36, 1),
      width 0.44s cubic-bezier(0.22, 1, 0.36, 1),
      background-color 0.32s ease,
      opacity 0.2s ease;

    &.is-accent-honey {
      background: #fef3c7;
    }

    &.is-accent-ice {
      background: #e0f2fe;
    }
  }
}

.bookmark-tab {
  position: relative;
  z-index: 1;
  border: 0;
  background: transparent;
  border-radius: 9999px;
  padding: 0.42rem 0.82rem 0.48rem;
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  font-size: 0.78rem;
  font-weight: 800;
  color: #5c4f55;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.24s ease, background-color 0.24s ease, transform 0.16s ease;

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 9999px;
    background: #e11d48;
    opacity: 0.45;
    transition: opacity 0.24s ease, transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  &.is-accent-honey &__dot { background: #d97706; }
  &.is-accent-ice &__dot { background: #0284c7; }

  &:hover {
    color: #2b2528;
    background: rgba(43, 37, 40, 0.04);
  }

  &:active {
    transform: scale(0.95);
  }

  &.is-active {
    color: #be123c;

    .bookmark-tab__dot {
      opacity: 1;
      transform: scale(1.25);
    }
  }

  &.is-active.is-accent-honey {
    color: #92400e;
  }

  &.is-active.is-accent-ice {
    color: #075985;
  }

  .bookmark-dock:not(.has-slider) &.is-active {
    background: #fff1f2;
  }

  .bookmark-dock:not(.has-slider) &.is-active.is-accent-honey {
    background: #fef3c7;
  }

  .bookmark-dock:not(.has-slider) &.is-active.is-accent-ice {
    background: #e0f2fe;
  }

  &__brush {
    position: absolute;
    left: 20%;
    right: 20%;
    bottom: 2px;
    width: 60%;
    height: 6px;
    pointer-events: none;

    path {
      stroke-dasharray: 64;
      animation: bookmarkBrushDraw 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
  }
}

@keyframes bookmarkBrushDraw {
  from { stroke-dashoffset: 64; opacity: 0.35; }
  to { stroke-dashoffset: 0; opacity: 1; }
}

@media (max-width: 720px) {
  .corner-direct-links {
    display: none;
  }

  .hub-baton-handle {
    top: 4.4rem;
  }

  .fan-card {
    width: 112px;
    height: 172px;
    margin-left: -56px;
    padding: 0.6rem 0.45rem;
  }

  .scene-about-casts {
    grid-template-columns: 1fr;
  }

  .bookmark-tab {
    padding: 0.38rem 0.62rem 0.44rem;
    font-size: 0.72rem;
  }
}

[data-reduced-motion='true'] {
  .world-halo-ring,
  .fan-brush-path,
  .fan-ripple,
  .fan-bounce-word span,
  .scene-hud > *,
  .scene-portal-overlay__lead,
  .scene-portal-overlay__pills,
  .bookmark-tab__brush path {
    animation: none;
  }

  .hub-camera,
  .fan-cover,
  .fan-card,
  .fan-close-btn,
  .bookmark-dock__slider,
  .baton-pill__glyph,
  .world-watermark,
  .world-ambient-veil {
    transition: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .world-halo-ring,
  .fan-brush-path,
  .fan-ripple,
  .fan-bounce-word span,
  .scene-hud > *,
  .scene-portal-overlay__lead,
  .scene-portal-overlay__pills,
  .bookmark-tab__brush path {
    animation: none;
  }

  .hub-camera,
  .fan-cover,
  .fan-card,
  .fan-close-btn,
  .bookmark-dock__slider,
  .baton-pill__glyph,
  .world-watermark,
  .world-ambient-veil,
  .scene-from-right-enter-active,
  .scene-from-right-leave-active,
  .scene-from-left-enter-active,
  .scene-from-left-leave-active,
  .scene-bloom-enter-active,
  .scene-bloom-leave-active {
    transition: none;
  }
}
</style>
