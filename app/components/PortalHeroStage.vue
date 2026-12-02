<template>
  <section
    ref="stageRef"
    data-portal-stage
    :data-scene="activeScene"
    :data-focus="focus"
    :data-transition="sceneTransition"
    :data-reduced-motion="String(isReducedMotion)"
    class="washi-hub"
    :class="{ 'is-dragging': isDragging }"
    aria-label="めされよ！総合入口"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @wheel="onStageWheel"
  >
    <!-- 1. ゼロ暗転 60fps スムーズカメラコンテナ（シーン切替とマウス視差を滑らかに補間） -->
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
          :autoplay="!isReducedMotion ? true : undefined"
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

    <!-- 和紙のふんわり環境ヴェール（案内シーンで柔らかな背景コントラストを作る） -->
    <div class="world-ambient-veil" :style="{ opacity: ambientVeilOpacity }" aria-hidden="true"></div>

    <!-- 2. 和モダン角飾り ＆ 柔らかい和紙ヴィネット -->
    <div class="washi-frame" aria-hidden="true">
      <span class="washi-corner washi-corner--tl"></span>
      <span class="washi-corner washi-corner--tr"></span>
      <span class="washi-corner washi-corner--bl"></span>
      <span class="washi-corner washi-corner--br"></span>
    </div>

    <!-- 3. Canvas 2D: 風圧パーティクル ＋ 境界光の軌跡 ＋ バトンバースト -->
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
        :stroke-width="1.7 + slashEnergy * 1.8"
        stroke-linecap="round"
        :style="{ opacity: slashGlowBackOpacity }"
      />
      <line
        :x1="geometry.topX"
        y1="0"
        :x2="geometry.bottomX"
        y2="100"
        stroke="url(#hub-slash-grad)"
        :stroke-width="0.6 + slashEnergy * 0.45"
        :style="{ opacity: boundaryGlowOpacity }"
      />
    </svg>

    <button
      type="button"
      role="slider"
      class="hub-baton-handle"
      :class="{ 'is-dragging': isDragging, 'is-portal': activeScene === 'portal' }"
      aria-label="ITとROの世界切替スライダー"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(targetRatio * 100)"
      :style="{ left: `clamp(26px, ${geometry.midX.toFixed(2)}%, calc(100% - 26px))`, opacity: activeScene === 'portal' || isDragging ? 1 : 0.78 }"
      @pointerdown="onHandlePointerDown"
      @keydown="onHandleKeydown"
    >
      <span aria-hidden="true" class="hub-baton-handle__glyph">⇄</span>
      <span v-if="activeScene === 'portal' && !hasInteracted" class="baton-hint" aria-hidden="true">
        ドラッグ・スクロールで交代
      </span>
    </button>

    <!-- 5. 空間中央のシーン別コンテンツ（3D奥行き＆方向性アニメーション付き） -->
    <div class="hub-stage-body">
      <Transition name="portal-scene">
        <!-- 玄関 (portal): キャラの顔を塞がず下部左右で世界へ誘うインタラクティブ入口カード -->
        <div v-if="activeScene === 'portal'" key="portal" class="scene-layer scene-layer--portal">
          <div class="scene-portal-stage">
            <button
              type="button"
              data-world-card="tech"
              class="world-entry world-entry--tech"
              @click="selectScene('tech')"
              @pointerenter="setHoverNudge(-0.09)"
              @pointerleave="setHoverNudge(0)"
            >
              <img src="/character-icons/mesa_happy.png" alt="" class="world-entry__avatar" width="48" height="48" />
              <div class="world-entry__body">
                <span class="world-entry__badge world-entry__badge--tech">IT / TECH</span>
                <strong class="world-entry__title">IT解説を読む</strong>
                <small class="world-entry__desc">カタカナ語・仕組み・CSS図鑑</small>
              </div>
              <ArrowRight :size="18" class="world-entry__arrow" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-world-card="ro"
              class="world-entry world-entry--ro"
              @click="selectScene('ro')"
              @pointerenter="setHoverNudge(0.09)"
              @pointerleave="setHoverNudge(0)"
            >
              <img src="/chara-icon/sticker-bust-display/cd_normal.png" alt="" class="world-entry__avatar world-entry__avatar--sticker" width="52" height="52" />
              <div class="world-entry__body">
                <span class="world-entry__badge world-entry__badge--ro">RAGNAROK</span>
                <strong class="world-entry__title">らぐなろくへ</strong>
                <small class="world-entry__desc">エンチャント支援・MAP・攻略ログ</small>
              </div>
              <ArrowRight :size="18" class="world-entry__arrow" aria-hidden="true" />
            </button>
          </div>
        </div>

        <!-- IT解説 (tech): 右空間に浮上する和紙すりガラスパネル（CSSアニメ図鑑を統合） -->
        <div v-else-if="activeScene === 'tech'" key="tech" class="scene-layer">
          <article
            class="scene-hud scene-hud--right scene-hud--tech"
            @pointermove="onCardPointerMove"
            @pointerleave="onCardPointerLeave"
          >
            <div class="scene-hud__header">
              <img src="/logo.webp" alt="めされよ！" class="scene-hud__logo" width="150" height="34" />
              <span class="scene-hud__tag scene-hud__tag--tech">IT解説</span>
            </div>

            <div class="scene-dialogue">
              <img src="/character-icons/mesa_excited.png" alt="メサニア" class="scene-dialogue__avatar" width="52" height="52" />
              <div class="scene-dialogue__bubble scene-dialogue__bubble--it">
                <span class="scene-dialogue__name">メサニア</span>
                <p>むずかしいカタカナ語も、日常のたとえと会話でスッキリ解けるぞ。</p>
              </div>
            </div>

            <div class="scene-feature-grid" aria-label="ITコンテンツ一覧">
              <NuxtLink to="/article/it-term/" class="feature-card feature-card--tech">
                <span class="feature-card__kicker">基礎解説</span>
                <strong class="feature-card__title">ITことば帖</strong>
                <small>身近なたとえで理解</small>
              </NuxtLink>

              <NuxtLink to="/article/name-origin/" class="feature-card feature-card--tech">
                <span class="feature-card__kicker">豆知識</span>
                <strong class="feature-card__title">語源ものがたり</strong>
                <small>名前の由来を辿る</small>
              </NuxtLink>

              <NuxtLink to="/article/security-incident/" class="feature-card feature-card--tech">
                <span class="feature-card__kicker">実例学ぶ</span>
                <strong class="feature-card__title">セキュリティ事件簿</strong>
                <small>仕組みから防ぐコツ</small>
              </NuxtLink>

              <NuxtLink to="/motion/" data-motion-preview class="feature-card feature-card--motion">
                <div class="feature-card__motion-head">
                  <span class="feature-card__kicker">動く図鑑</span>
                  <svg viewBox="0 0 64 20" class="feature-card__spark" aria-hidden="true">
                    <path d="M 4 14 Q 20 3 34 11 T 60 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" class="feature-card__stroke" />
                  </svg>
                </div>
                <strong class="feature-card__title">CSSアニメ図鑑</strong>
                <small>動く見本とコード</small>
              </NuxtLink>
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

        <!-- らぐなろく (ro): 左空間に浮上する和紙すりガラスパネル -->
        <div v-else-if="activeScene === 'ro'" key="ro" class="scene-layer">
          <article
            class="scene-hud scene-hud--left scene-hud--ro"
            @pointermove="onCardPointerMove"
            @pointerleave="onCardPointerLeave"
          >
            <div class="scene-hud__header">
              <div class="scene-ro-brand">
                <h2 class="sr-only">めされよ！ - らぐなろく -</h2>
                <img src="/logo.webp" alt="めされよ！" class="scene-ro-brand__main" width="136" height="31" />
                <img src="/logo2.webp" alt="- らぐなろく -" class="scene-ro-brand__sub" width="128" height="29" />
              </div>
              <span class="scene-hud__tag scene-hud__tag--ro">らぐなろく</span>
            </div>

            <div class="scene-dialogue">
              <img src="/chara-icon/sticker-bust-display/cd_happy.png" alt="カーディナル" class="scene-dialogue__avatar scene-dialogue__avatar--sticker" width="56" height="56" />
              <div class="scene-dialogue__bubble scene-dialogue__bubble--ro">
                <span class="scene-dialogue__name">カーディナル</span>
                <p>…ようこそ、らぐなろく側へ。エンチャント支援やMAP検索をすぐ使えますよ。</p>
              </div>
            </div>

            <div class="scene-tool-grid" aria-label="RO公開ツール">
              <NuxtLink v-for="tool in publicTools" :key="tool.path" :to="tool.path" class="tool-card">
                <strong class="tool-card__title">{{ tool.title }}</strong>
                <small v-if="tool.description" class="tool-card__desc">{{ tool.description }}</small>
              </NuxtLink>
              <NuxtLink to="/ro/tool" class="tool-card tool-card--all">
                <strong class="tool-card__title">ツール一覧 ↗</strong>
                <small class="tool-card__desc">公開ツールをすべて見る</small>
              </NuxtLink>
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
          <article
            class="scene-hud scene-hud--center scene-hud--about"
            @pointermove="onCardPointerMove"
            @pointerleave="onCardPointerLeave"
          >
            <div class="scene-hud__header">
              <h2 class="scene-about-heading">このサイトについて</h2>
              <span class="scene-hud__tag scene-hud__tag--honey">めされよ！</span>
            </div>

            <p class="scene-about-desc">
              初心者向けのやさしいIT用語解説ブログ（メサニア＆ユイ）と、ラグナロクオンライン攻略・自作ツール置き場（カーディナル）をひとつにまとめた個人サイトです。
            </p>

            <div class="scene-about-casts">
              <button type="button" class="about-cast-pill about-cast-pill--tech" @click="selectScene('tech')">
                <img src="/character-icons/mesa_happy.png" alt="メサニア" width="42" height="42" />
                <div>
                  <strong>メサニア</strong>
                  <small>IT用語・CSS図鑑案内 →</small>
                </div>
              </button>
              <button type="button" class="about-cast-pill about-cast-pill--ro" @click="selectScene('ro')">
                <img src="/chara-icon/sticker-bust-display/cd_normal.png" alt="カーディナル" width="42" height="42" class="is-sticker" />
                <div>
                  <strong>カーディナル</strong>
                  <small>RO考察・自作ツール案内 →</small>
                </div>
              </button>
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
    <!-- 左上: カラーロゴの和紙ピル ＋ reduced-motion環境向けフル演出トグル -->
    <div class="corner corner--tl">
      <button type="button" class="portal-logo-btn" @click="selectScene('portal')" aria-label="めされよ！玄関へ戻る">
        <h1 class="portal-logo-heading">
          <img src="/logo.webp" alt="めされよ！" class="portal-logo-img" width="140" height="32" />
        </h1>
      </button>
      <button
        v-if="osReducedMotion"
        type="button"
        data-motion-toggle
        class="motion-mode-btn"
        :class="{ 'is-full': forceFullMotion }"
        :aria-pressed="forceFullMotion"
        @click="toggleMotionMode"
      >
        {{ forceFullMotion ? 'フル演出 ON' : '✨ フル演出にする' }}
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

    <!-- 画面下中央: 和紙ピル型「栞（しおり）ドック」＋ 連続スプリット進捗インジケータ -->
    <nav class="bookmark-dock-wrap" aria-label="めされよ！案内タブ">
      <div ref="dockRef" class="bookmark-dock" :class="{ 'has-slider': dockIndicator.ready }">
        <span
          data-dock-slider
          class="bookmark-dock__slider"
          :class="`is-accent-${activeSceneConfig.accent}`"
          :style="dockSliderStyle"
          aria-hidden="true"
        ></span>
        <ul class="bookmark-dock__list">
          <li
            v-for="scene in PORTAL_SCENES"
            :key="scene.id"
            :class="{ 'is-separated': scene.id === 'about' }"
          >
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
        <div class="bookmark-dock__track" aria-hidden="true">
          <span class="bookmark-dock__track-thumb" :style="{ left: `${(currentRatio * 100).toFixed(1)}%` }"></span>
        </div>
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
  WHEEL_COOLDOWN_MS,
  clampSplitRatio,
  computeSlashGeometry,
  getNextBatonScene,
  getPortalScene,
  resolvePortalFocus,
  resolveSceneFromRatio,
  resolveSceneTransition,
  resolveSnapRatio,
  resolveWheelNextScene,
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

const nuxtAppRef = typeof useNuxtApp === 'function'
  ? (useNuxtApp() as { $gsap?: any; isHydrating?: boolean })
  : null

const osReducedMotion = ref<boolean>(nuxtAppRef?.isHydrating ? false : checkPrefersReducedMotion())
const forceFullMotion = ref<boolean>(false)
const isReducedMotion = computed(() => osReducedMotion.value && !forceFullMotion.value)

const stageRef = ref<HTMLElement | null>(null)
const dockRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const roVideoRef = ref<HTMLVideoElement | null>(null)

const activeScene = ref<PortalSceneId>('portal')
const sceneTransition = ref<PortalSceneTransition>('instant')
const batonSpinCount = ref<number>(0)
const slashEnergy = ref<number>(0)
const hasInteracted = ref<boolean>(false)

const tabButtonRefs = new Map<PortalSceneId, HTMLElement>()
const dockIndicator = ref<{ left: number; width: number; ready: boolean }>({
  left: 0,
  width: 0,
  ready: false,
})

const targetRatio = ref<number>(0.5)
const currentRatio = ref<number>(0.5)
const hoverNudge = ref<number>(0)
let velocity = 0
let lastWheelAt = -WHEEL_COOLDOWN_MS
const isDragging = ref<boolean>(false)

const pointer = ref({ x: 0.5, y: 0.5, vx: 0, vy: 0, lastX: 0.5, lastY: 0.5 })
const camState = ref({ scale: 1.02, x: 0, y: 0, blur: 0 })

const activeSceneConfig = computed(() => getPortalScene(activeScene.value))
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
  const speedBoost = Math.min(0.55, Math.abs(velocity) * 7)
  return Math.min(0.9, 0.18 + slashEnergy.value * 0.58 + speedBoost)
})

const ambientVeilOpacity = computed(() => {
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
  if (isReducedMotion.value) {
    return {
      filter: cfg.blurPx > 0 ? `blur(${Math.min(2, cfg.blurPx)}px)` : 'none',
    }
  }
  return {
    transform: `scale(${camState.value.scale.toFixed(4)}) translate3d(${camState.value.x.toFixed(2)}%, ${camState.value.y.toFixed(2)}%, 0)`,
    filter: camState.value.blur > 0.08 ? `blur(${camState.value.blur.toFixed(2)}px)` : 'none',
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
  const dockEl = dockRef.value
  if (!btn || !dockEl) return
  const btnRect = btn.getBoundingClientRect()
  const dockRect = dockEl.getBoundingClientRect()
  if (btnRect.width > 0 && dockRect.width > 0) {
    dockIndicator.value = {
      left: btnRect.left - dockRect.left + dockEl.scrollLeft,
      width: btnRect.width,
      ready: true,
    }
  } else if (btn.offsetWidth > 0) {
    dockIndicator.value = {
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      ready: true,
    }
  }
}

function setHoverNudge(nudge: number) {
  if (activeScene.value !== 'portal' || isDragging.value || isReducedMotion.value) return
  hoverNudge.value = nudge
  ensureLoopRunning()
}

function toggleMotionMode() {
  forceFullMotion.value = !forceFullMotion.value
  if (!isReducedMotion.value) {
    roVideoRef.value?.play?.()?.catch?.(() => {})
    ensureLoopRunning()
  } else {
    hoverNudge.value = 0
    slashEnergy.value = 0
    roVideoRef.value?.pause?.()
    drawCanvasFrame()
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

const paletteByAccent: Record<PortalSceneAccent, readonly [string, string, string]> = {
  rose: ['#e11d48', '#fb7185', '#ffd451'],
  honey: ['#f59e0b', '#ffd451', '#fb7185'],
  ice: ['#0284c7', '#38bdf8', '#ffd451'],
}

function spawnBatonBurst(xNorm: number, accent: PortalSceneAccent = 'rose') {
  if (isReducedMotion.value) return
  const palette = paletteByAccent[accent]
  for (let i = 0; i < 18; i++) {
    const angle = (Math.PI * 2 * i) / 18
    const speed = 0.0022 + (i % 3) * 0.0014
    bursts.push({
      x: xNorm,
      y: 0.5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color: palette[i % 3] ?? '#ffd451',
      size: 2.8 + (i % 3) * 1.2,
    })
  }
}

function spawnSlashTrail(count = 2) {
  if (isReducedMotion.value || bursts.length > 72) return
  const geo = geometry.value
  const colors = ['#fb7185', '#ffd451', '#38bdf8']
  for (let i = 0; i < count; i++) {
    const yNorm = 0.08 + Math.random() * 0.84
    const xNorm = (geo.topX + (geo.bottomX - geo.topX) * yNorm) / 100
    if (xNorm <= 0.01 || xNorm >= 0.99) continue
    bursts.push({
      x: xNorm,
      y: yNorm,
      vx: (Math.random() - 0.5) * 0.0032,
      vy: (Math.random() - 0.5) * 0.0022,
      life: 0.88,
      color: colors[Math.floor(Math.random() * colors.length)] ?? '#ffd451',
      size: 2.2 + Math.random() * 2.2,
    })
  }
}

function applyRatio(next: number, emitBurst: boolean, accent: PortalSceneAccent = activeSceneConfig.value.accent) {
  const clamped = clampSplitRatio(next)
  const diff = Math.abs(targetRatio.value - clamped)
  targetRatio.value = clamped
  hoverNudge.value = 0
  if (!isReducedMotion.value && emitBurst && (diff > 0.05 || slashEnergy.value > 0.5)) {
    spawnBatonBurst(geometry.value.midX / 100, accent)
  }
  ensureLoopRunning()
}

function syncSceneFromRatio(ratio: number) {
  const nextScene = resolveSceneFromRatio(ratio)
  if (nextScene === activeScene.value) return
  const prev = activeScene.value
  sceneTransition.value = resolveSceneTransition(prev, nextScene, isReducedMotion.value)
  activeScene.value = nextScene
  hasInteracted.value = true
  if (!isReducedMotion.value) {
    slashEnergy.value = 1
    const cfg = getPortalScene(nextScene)
    spawnBatonBurst(geometry.value.midX / 100, cfg.accent)
  }
  ensureLoopRunning()
}

function selectScene(id: PortalSceneId) {
  const prev = activeScene.value
  const cfg = getPortalScene(id)
  sceneTransition.value = resolveSceneTransition(prev, cfg.id, isReducedMotion.value)
  activeScene.value = cfg.id
  hasInteracted.value = true
  const changed = prev !== cfg.id
  if (changed && !isReducedMotion.value) {
    slashEnergy.value = 1
  }
  applyRatio(cfg.ratio, changed, cfg.accent)
}

function swapBaton() {
  batonSpinCount.value += 1
  const nextScene = getNextBatonScene(focus.value)
  selectScene(nextScene)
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
    hoverNudge.value = 0
    syncSceneFromRatio(draggedRatio)
    if (!isReducedMotion.value) {
      slashEnergy.value = Math.max(slashEnergy.value, 0.72)
      spawnSlashTrail(3)
    }
  }
}

function onPointerLeave() {
  pointer.value = { ...pointer.value, x: 0.5, y: 0.5, vx: 0, vy: 0 }
}

function onCardPointerMove(event: PointerEvent) {
  if (isReducedMotion.value) return
  if (!(event.currentTarget instanceof HTMLElement)) return
  const rect = event.currentTarget.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const x = ((event.clientX - rect.left) / rect.width) * 100
  const y = ((event.clientY - rect.top) / rect.height) * 100
  event.currentTarget.style.setProperty('--card-mx', `${x.toFixed(1)}%`)
  event.currentTarget.style.setProperty('--card-my', `${y.toFixed(1)}%`)
}

function onCardPointerLeave(event: PointerEvent) {
  if (!(event.currentTarget instanceof HTMLElement)) return
  event.currentTarget.style.removeProperty('--card-mx')
  event.currentTarget.style.removeProperty('--card-my')
}

function onHandlePointerDown(event: PointerEvent) {
  isDragging.value = true
  hasInteracted.value = true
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
  const snapped = resolveSnapRatio(currentRatio.value)
  syncSceneFromRatio(snapped)
  applyRatio(snapped, false)
}

function onHandleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    const next = clampSplitRatio(targetRatio.value - 0.18)
    syncSceneFromRatio(next)
    applyRatio(next, false)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    const next = clampSplitRatio(targetRatio.value + 0.18)
    syncSceneFromRatio(next)
    applyRatio(next, false)
  }
}

function canScrollInsideHud(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof Element)) return false
  const hud = target.closest('.scene-hud')
  if (!(hud instanceof HTMLElement)) return false
  if (hud.scrollHeight <= hud.clientHeight + 2) return false
  if (deltaY > 0 && hud.scrollTop + hud.clientHeight < hud.scrollHeight - 2) return true
  if (deltaY < 0 && hud.scrollTop > 2) return true
  return false
}

function onStageWheel(event: WheelEvent) {
  const rawDelta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
  if (Math.abs(rawDelta) < 12) return
  if (Math.abs(event.deltaY) >= Math.abs(event.deltaX) && canScrollInsideHud(event.target, event.deltaY)) {
    return
  }

  event.preventDefault()
  const now = Date.now()
  if (now - lastWheelAt < WHEEL_COOLDOWN_MS) return

  const nextScene = resolveWheelNextScene(activeScene.value, rawDelta)
  if (nextScene !== activeScene.value) {
    lastWheelAt = now
    selectScene(nextScene)
  }
}

function onGlobalKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  const index = ['1', '2', '3', '4'].indexOf(event.key)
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

  if (isReducedMotion.value) return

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
    b.life -= 0.03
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

  const reduced = isReducedMotion.value
  let springSettled = true

  if (!isDragging.value) {
    const effectiveTarget = clampSplitRatio(targetRatio.value + (reduced ? 0 : hoverNudge.value))
    const step = stepSpring(
      currentRatio.value,
      effectiveTarget,
      velocity,
      reduced ? 0.16 : 0.14,
      reduced ? 0.82 : 0.74
    )
    currentRatio.value = step.value
    velocity = step.velocity
    springSettled = step.settled
    if (!reduced && Math.abs(velocity) > 0.004) {
      spawnSlashTrail(2)
    }
  }

  if (!reduced) {
    if (slashEnergy.value > 0) {
      slashEnergy.value = slashEnergy.value < 0.01 ? 0 : slashEnergy.value * 0.9
    }

    // 60fps カメラ＆視差補間（CSS transition と競合せずに滑らか追従）
    const cfg = activeSceneConfig.value
    const px = (pointer.value.x - 0.5) * -1.8
    const py = (pointer.value.y - 0.5) * -1.3
    const dragCamX = isDragging.value ? (currentRatio.value - 0.5) * 4.4 : cfg.cameraX
    const dragScale = isDragging.value ? 1.02 + Math.abs(currentRatio.value - 0.5) * 0.08 : cfg.cameraScale
    const lerp = 0.14
    camState.value = {
      scale: camState.value.scale + (dragScale - camState.value.scale) * lerp,
      x: camState.value.x + ((dragCamX + px) - camState.value.x) * lerp,
      y: camState.value.y + ((cfg.cameraY + py) - camState.value.y) * lerp,
      blur: camState.value.blur + (cfg.blurPx - camState.value.blur) * lerp,
    }
  } else {
    slashEnergy.value = 0
  }

  drawCanvasFrame()

  const keepGoing = !reduced || !springSettled
  if (keepGoing && typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(tick)
  }
}

function ensureLoopRunning() {
  if (rafId !== null || typeof requestAnimationFrame !== 'function') return
  rafId = requestAnimationFrame(tick)
}

function handleReducedMotionChange(event: MediaQueryListEvent) {
  osReducedMotion.value = event.matches
  if (isReducedMotion.value) {
    hoverNudge.value = 0
    slashEnergy.value = 0
    roVideoRef.value?.pause?.()
    drawCanvasFrame()
  } else {
    roVideoRef.value?.play?.()?.catch?.(() => {})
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
  } else if (!isReducedMotion.value) {
    ensureLoopRunning()
  }
}

watch(activeScene, () => {
  nextTick(updateDockIndicator)
})

onMounted(() => {
  osReducedMotion.value = checkPrefersReducedMotion()
  if (isReducedMotion.value) {
    roVideoRef.value?.pause?.()
  }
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

  if (!isReducedMotion.value && nuxtAppRef?.$gsap && stageRef.value) {
    try {
      const chrome = stageRef.value.querySelectorAll('.corner, .bookmark-dock-wrap, .world-entry')
      if (chrome.length > 0 && typeof nuxtAppRef.$gsap.fromTo === 'function') {
        nuxtAppRef.$gsap.fromTo(
          chrome,
          { opacity: 0.25, y: 12 },
          { opacity: 1, y: 0, duration: 0.62, stagger: 0.07, ease: 'power2.out', clearProps: 'transform,opacity' }
        )
      }
    } catch {
      // テスト環境等で失敗しても続行
    }
  }

  if (!isReducedMotion.value) {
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
  --scene-enter-x: 0px;
  --scene-leave-x: 0px;
  --scene-enter-y: 36px;
  --scene-leave-y: -24px;
  --scene-enter-ry: 0deg;
  --scene-leave-ry: 0deg;
  --scene-enter-scale: 0.92;
  --scene-leave-scale: 0.95;
  --scene-blur: 8px;

  &[data-transition='from-right'] {
    --scene-enter-x: 110px;
    --scene-leave-x: -76px;
    --scene-enter-y: 14px;
    --scene-leave-y: -8px;
    --scene-enter-ry: -6deg;
    --scene-leave-ry: 4deg;
  }

  &[data-transition='from-left'] {
    --scene-enter-x: -110px;
    --scene-leave-x: 76px;
    --scene-enter-y: 14px;
    --scene-leave-y: -8px;
    --scene-enter-ry: 6deg;
    --scene-leave-ry: -4deg;
  }

  &[data-transition='bloom'] {
    --scene-enter-x: 0px;
    --scene-leave-x: 0px;
    --scene-enter-y: 44px;
    --scene-leave-y: -28px;
  }

  &[data-reduced-motion='true'] {
    --scene-enter-y: 18px;
    --scene-leave-y: -12px;
    --scene-enter-ry: 0deg;
    --scene-leave-ry: 0deg;
    --scene-enter-scale: 0.97;
    --scene-leave-scale: 0.98;
    --scene-blur: 0px;

    &[data-transition='from-right'] {
      --scene-enter-x: 38px;
      --scene-leave-x: -28px;
    }

    &[data-transition='from-left'] {
      --scene-enter-x: -38px;
      --scene-leave-x: 28px;
    }
  }
}

.hub-camera {
  position: absolute;
  inset: -4%;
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
  color: rgba(56, 189, 248, 0.32);
  pointer-events: none;
  animation: haloSpin 36s linear infinite;

  &__gold {
    stroke: rgba(255, 212, 81, 0.48);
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
  transition: opacity 0.6s ease, transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);

  &--tech {
    left: 4%;
    bottom: 18%;
    color: #e11d48;
  }

  &--ro {
    right: 4%;
    bottom: 18%;
    color: #0284c7;
  }

  &.is-emphasized {
    opacity: 0.14;
    transform: translate3d(0, -10px, 0) scale(1.04);
  }

  &.is-receded {
    opacity: 0.025;
    transform: translate3d(0, 8px, 0) scale(0.96);
  }
}

.world-ambient-veil {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: radial-gradient(circle at 50% 45%, rgba(255, 250, 247, 0.72), rgba(255, 241, 242, 0.48));
  transition: opacity 0.55s ease;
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
  width: 2.7rem;
  height: 2.7rem;
  border-radius: 9999px;
  border: 2px solid rgba(255, 255, 255, 0.96);
  background: linear-gradient(135deg, #e11d48, #f59e0b 50%, #0284c7);
  color: #fff;
  font-weight: 900;
  font-size: 0.95rem;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 26px rgba(43, 37, 40, 0.24);
  cursor: ew-resize;
  touch-action: none;
  transition: transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease, box-shadow 0.24s ease;

  &.is-portal::after {
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: 9999px;
    border: 2px solid rgba(255, 212, 81, 0.65);
    animation: batonPulseRing 2.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;
    pointer-events: none;
  }

  &:hover {
    transform: translate(-50%, -50%) scale(1.12);
  }

  &.is-dragging {
    transform: translate(-50%, -50%) scale(1.22);
    box-shadow:
      0 0 0 10px rgba(255, 212, 81, 0.32),
      0 16px 36px rgba(43, 37, 40, 0.32);
  }

  &:focus-visible {
    outline: 3px solid #ffd451;
    outline-offset: 3px;
  }
}

.baton-hint {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  padding: 0.24rem 0.65rem;
  border-radius: 9999px;
  background: rgba(255, 250, 247, 0.94);
  border: 1px solid rgba(225, 29, 72, 0.22);
  color: #4a3f45;
  font-size: 0.68rem;
  font-weight: 800;
  box-shadow: 0 6px 16px rgba(43, 37, 40, 0.12);
  pointer-events: none;
  animation: batonHintFloat 2.4s ease-in-out infinite;
}

@keyframes batonPulseRing {
  0% { transform: scale(0.92); opacity: 0.85; }
  100% { transform: scale(1.55); opacity: 0; }
}

@keyframes batonHintFloat {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-4px); }
}

/* 中央ステージ＆ 3D シーン遷移トランジション */
.hub-stage-body {
  position: absolute;
  inset: 0;
  z-index: 9;
  perspective: 1200px;
  pointer-events: none;
}

.scene-layer {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4.75rem clamp(1rem, 4vw, 3.5rem) 5.8rem;
  pointer-events: none;

  &--portal {
    align-items: flex-end;
    padding-bottom: 5.5rem;
  }
}

.portal-scene-enter-active {
  transition:
    opacity 0.54s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.58s cubic-bezier(0.16, 1, 0.3, 1),
    filter 0.52s ease;
}

.portal-scene-leave-active {
  transition:
    opacity 0.36s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.38s cubic-bezier(0.4, 0, 0.2, 1),
    filter 0.36s ease;
}

.portal-scene-enter-from {
  opacity: 0;
  transform: translate3d(var(--scene-enter-x), var(--scene-enter-y), 0) scale(var(--scene-enter-scale)) rotateY(var(--scene-enter-ry));
  filter: blur(var(--scene-blur));
}

.portal-scene-leave-to {
  opacity: 0;
  transform: translate3d(var(--scene-leave-x), var(--scene-leave-y), 0) scale(var(--scene-leave-scale)) rotateY(var(--scene-leave-ry));
  filter: blur(var(--scene-blur));
}

.washi-hub[data-transition='instant'] .portal-scene-enter-active,
.washi-hub[data-transition='instant'] .portal-scene-leave-active {
  transition: none;
}

@keyframes hudChildReveal {
  from {
    opacity: 0;
    transform: translate3d(0, 24px, 0) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes avatarPop {
  from {
    opacity: 0;
    transform: scale(0.65) rotate(-8deg);
  }
  to {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

/* 玄関（portal）下部左右のインタラクティブ入口カード */
.scene-portal-stage {
  pointer-events: auto;
  width: min(100%, 66rem);
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
}

.world-entry {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  max-width: 19.5rem;
  padding: 0.65rem 0.95rem 0.65rem 0.7rem;
  border-radius: 1.25rem;
  border: 1.5px solid rgba(255, 255, 255, 0.9);
  background: rgba(255, 252, 249, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 18px 40px rgba(43, 37, 40, 0.14);
  text-align: left;
  cursor: pointer;
  color: #2b2528;
  transition:
    transform 0.36s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.32s ease,
    border-color 0.25s ease;

  &:hover {
    transform: translateY(-6px) scale(1.02);

    .world-entry__arrow {
      transform: translateX(4px);
    }
  }

  &:active {
    transform: translateY(-2px) scale(0.99);
  }

  &--tech {
    animation: hudChildReveal 0.56s cubic-bezier(0.16, 1, 0.3, 1) both;

    &:hover {
      border-color: rgba(225, 29, 72, 0.45);
      box-shadow: 0 22px 44px rgba(225, 29, 72, 0.2);
    }
  }

  &--ro {
    animation: hudChildReveal 0.56s cubic-bezier(0.16, 1, 0.3, 1) 80ms both;

    &:hover {
      border-color: rgba(2, 132, 199, 0.45);
      box-shadow: 0 22px 44px rgba(2, 132, 199, 0.2);
    }
  }

  &__avatar {
    width: 48px;
    height: 48px;
    border-radius: 9999px;
    object-fit: cover;
    flex-shrink: 0;
    border: 2px solid rgba(225, 29, 72, 0.25);
    background: #fff;

    &--sticker {
      width: 52px;
      height: 52px;
      border: 0;
      border-radius: 0;
      background: transparent;
      object-fit: contain;
      filter:
        drop-shadow(1.5px 0 0 rgba(255, 255, 252, 0.98))
        drop-shadow(-1.5px 0 0 rgba(255, 255, 252, 0.98))
        drop-shadow(0 1.5px 0 rgba(255, 255, 252, 0.98))
        drop-shadow(0 -1.5px 0 rgba(255, 255, 252, 0.98));
    }
  }

  &__body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  &__badge {
    align-self: flex-start;
    font-size: 0.62rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    padding: 0.08rem 0.45rem;
    border-radius: 9999px;

    &--tech { background: #fff1f2; color: #be123c; }
    &--ro { background: #e0f2fe; color: #0369a1; }
  }

  &__title {
    font-size: 0.94rem;
    font-weight: 900;
    line-height: 1.25;
  }

  &__desc {
    font-size: 0.69rem;
    color: #5c4f55;
    font-weight: 600;
    line-height: 1.3;
  }

  &__arrow {
    flex-shrink: 0;
    color: #5c4f55;
    transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
}

/* 和紙すりガラスパネル（マウス追従ラジアル光彩付き） */
.scene-hud {
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
  pointer-events: auto;
  width: min(100%, 31.5rem);
  max-height: calc(100dvh - 10.5rem);
  padding: 1.35rem 1.45rem;
  border-radius: 1.55rem;
  background: rgba(255, 252, 249, 0.9);
  border: 1.5px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 26px 56px rgba(43, 37, 40, 0.17);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  --card-mx: 50%;
  --card-my: 30%;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(360px circle at var(--card-mx) var(--card-my), rgba(225, 29, 72, 0.09), transparent 70%);
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover::before {
    opacity: 1;
  }

  &--ro::before {
    background: radial-gradient(360px circle at var(--card-mx) var(--card-my), rgba(56, 189, 248, 0.14), transparent 70%);
  }

  &--about::before {
    background: radial-gradient(360px circle at var(--card-mx) var(--card-my), rgba(245, 158, 11, 0.11), transparent 70%);
  }

  & > * {
    position: relative;
    z-index: 1;
    animation: hudChildReveal 0.56s cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  & > *:nth-child(1) { animation-delay: 40ms; }
  & > *:nth-child(2) { animation-delay: 105ms; }
  & > *:nth-child(3) { animation-delay: 170ms; }
  & > *:nth-child(4) { animation-delay: 235ms; }
  & > *:nth-child(5) { animation-delay: 300ms; }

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
  height: 34px;
  width: auto;
  display: block;
}

.scene-ro-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;

  &__main {
    height: 30px;
    width: auto;
    display: block;
  }

  &__sub {
    height: 24px;
    width: auto;
    display: block;
  }
}

.scene-about-heading {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 900;
  color: #2b2528;
}

.scene-hud__tag {
  padding: 0.22rem 0.72rem;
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

  &--honey {
    background: #fef3c7;
    color: #92400e;
    border: 1px solid rgba(217, 119, 6, 0.26);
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
  animation: avatarPop 0.56s cubic-bezier(0.34, 1.56, 0.64, 1) 80ms both;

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

/* IT解説内 2x2 インタラクティブ・フィーチャーグリッド（CSSアニメ図鑑統合） */
.scene-feature-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin-bottom: 0.9rem;
}

.feature-card {
  display: flex;
  flex-direction: column;
  gap: 0.14rem;
  padding: 0.55rem 0.72rem;
  border-radius: 0.9rem;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(225, 29, 72, 0.18);
  text-decoration: none;
  color: #2b2528;
  transition:
    transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1),
    border-color 0.22s ease,
    box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-3px);
    border-color: rgba(225, 29, 72, 0.45);
    box-shadow: 0 10px 22px rgba(225, 29, 72, 0.14);
  }

  &__kicker {
    font-size: 0.62rem;
    font-weight: 800;
    color: #be123c;
  }

  &__title {
    font-size: 0.82rem;
    font-weight: 900;
    line-height: 1.25;
  }

  small {
    font-size: 0.66rem;
    color: #6b5b63;
    font-weight: 600;
  }

  &--motion {
    background: linear-gradient(145deg, #fffaf0 0%, #fff1f2 100%);
    border-color: rgba(217, 119, 6, 0.34);

    .feature-card__kicker {
      color: #b45309;
    }

    &:hover {
      border-color: #d97706;
      box-shadow: 0 10px 24px rgba(245, 158, 11, 0.22);
    }
  }

  &__motion-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem;
  }

  &__spark {
    width: 44px;
    height: 14px;
    color: #e11d48;
  }

  &__stroke {
    stroke-dasharray: 80;
    animation: previewStroke 2s ease-in-out infinite alternate;
  }
}

@keyframes previewStroke {
  from { stroke-dashoffset: 80; }
  to { stroke-dashoffset: 0; }
}

/* RO 公開ツールカードグリッド */
.scene-tool-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin-bottom: 0.9rem;
}

.tool-card {
  display: flex;
  flex-direction: column;
  gap: 0.14rem;
  padding: 0.55rem 0.72rem;
  border-radius: 0.9rem;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(2, 132, 199, 0.2);
  text-decoration: none;
  color: #0f172a;
  transition:
    transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1),
    border-color 0.22s ease,
    box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-3px);
    border-color: #0284c7;
    box-shadow: 0 10px 22px rgba(2, 132, 199, 0.16);
  }

  &__title {
    font-size: 0.8rem;
    font-weight: 900;
    color: #075985;
  }

  &__desc {
    font-size: 0.66rem;
    color: #475569;
    font-weight: 600;
    line-height: 1.3;
  }

  &--all {
    background: linear-gradient(145deg, #f0f9ff 0%, #e0f2fe 100%);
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
  padding: 0.3rem 0.72rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease, color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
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
  background: rgba(255, 255, 255, 0.74);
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
    transition: transform 0.2s ease, color 0.2s ease;

    &:hover {
      color: #e11d48;
      transform: translateX(4px);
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
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.7rem 1.38rem;
  border-radius: 9999px;
  color: #fff;
  font-size: 0.86rem;
  font-weight: 800;
  text-decoration: none;
  box-shadow: 0 12px 26px rgba(43, 37, 40, 0.18);
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(110deg, transparent 25%, rgba(255, 255, 255, 0.35) 50%, transparent 75%);
    transform: translateX(-110%);
    transition: transform 0.65s ease;
  }

  &:hover {
    transform: translateY(-3px) scale(1.02);

    &::after {
      transform: translateX(110%);
    }
  }

  &--tech { background: linear-gradient(135deg, #e11d48, #fb7185); }
  &--ro { background: linear-gradient(135deg, #0284c7, #38bdf8); }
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
  padding: 0.55rem 0.7rem;
  border-radius: 0.95rem;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(43, 37, 40, 0.12);
  text-align: left;
  color: #2b2528;
  cursor: pointer;
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.22s ease, box-shadow 0.24s ease;

  &:hover {
    transform: translateY(-3px);
  }

  &--tech:hover {
    border-color: rgba(225, 29, 72, 0.45);
    box-shadow: 0 10px 20px rgba(225, 29, 72, 0.12);
  }

  &--ro:hover {
    border-color: rgba(2, 132, 199, 0.45);
    box-shadow: 0 10px 20px rgba(2, 132, 199, 0.12);
  }

  img {
    width: 42px;
    height: 42px;
    border-radius: 9999px;
    object-fit: cover;
    flex-shrink: 0;

    &.is-sticker {
      border-radius: 0;
      object-fit: contain;
    }
  }

  strong { display: block; font-size: 0.8rem; }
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
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover {
    transform: translateY(-2px);
  }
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

.motion-mode-btn {
  border: 1px solid rgba(225, 29, 72, 0.24);
  border-radius: 9999px;
  padding: 0.32rem 0.72rem;
  background: rgba(255, 250, 247, 0.9);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 18px rgba(43, 37, 40, 0.08);
  font-size: 0.7rem;
  font-weight: 800;
  color: #be123c;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.22s ease, background-color 0.22s ease, color 0.22s ease, border-color 0.22s ease;

  &:hover {
    transform: translateY(-1px);
  }

  &.is-full {
    background: linear-gradient(135deg, #e11d48, #f59e0b);
    border-color: transparent;
    color: #fff;
  }
}

.baton-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.48rem;
  border-radius: 9999px;
  border: 1px solid rgba(43, 37, 40, 0.14);
  background: rgba(255, 250, 247, 0.9);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 20px rgba(43, 37, 40, 0.12);
  cursor: pointer;
  transition: transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.24s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 24px rgba(43, 37, 40, 0.16);
  }

  &:active {
    transform: scale(0.96);
  }

  &__face {
    width: 26px;
    height: 26px;
    border-radius: 9999px;
    object-fit: cover;
    opacity: 0.52;
    transition: opacity 0.28s ease, transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1);

    &--ro {
      object-fit: contain;
      border-radius: 0;
    }

    &.is-lead {
      opacity: 1;
      transform: scale(1.14);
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
    transition: transform 0.54s cubic-bezier(0.34, 1.56, 0.64, 1);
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
  transition: transform 0.22s ease, background-color 0.2s ease, color 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    background: #e11d48;
    color: #fff;
  }

  &--ro {
    border-color: rgba(2, 132, 199, 0.24);
    color: #0369a1;

    &:hover {
      background: #0284c7;
      color: #fff;
    }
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
  padding: 0.4rem 0.55rem 0.52rem;
  border-radius: 9999px;
  background: rgba(255, 250, 247, 0.92);
  border: 1.5px solid rgba(225, 29, 72, 0.16);
  box-shadow: 0 16px 36px rgba(43, 37, 40, 0.16);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  overflow-x: auto;

  &__list {
    position: relative;
    z-index: 1;
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    align-items: center;
    gap: 0.22rem;

    li.is-separated {
      position: relative;
      margin-left: 0.55rem;

      &::before {
        content: '';
        position: absolute;
        left: -0.36rem;
        top: 22%;
        bottom: 22%;
        width: 1px;
        background: rgba(43, 37, 40, 0.16);
      }
    }
  }

  &__slider {
    position: absolute;
    top: 0.4rem;
    bottom: 0.52rem;
    left: 0;
    border-radius: 9999px;
    z-index: 0;
    pointer-events: none;
    background: #fff1f2;
    transition:
      transform 0.48s cubic-bezier(0.16, 1, 0.3, 1),
      width 0.48s cubic-bezier(0.16, 1, 0.3, 1),
      background-color 0.32s ease,
      opacity 0.2s ease;

    &.is-accent-honey {
      background: #fef3c7;
    }

    &.is-accent-ice {
      background: #e0f2fe;
    }
  }

  &__track {
    position: absolute;
    left: 1.4rem;
    right: 1.4rem;
    bottom: 0.22rem;
    height: 2.5px;
    border-radius: 9999px;
    background: linear-gradient(90deg, rgba(225, 29, 72, 0.22), rgba(255, 212, 81, 0.28), rgba(2, 132, 199, 0.22));
    pointer-events: none;
  }

  &__track-thumb {
    position: absolute;
    top: 50%;
    width: 18px;
    height: 4px;
    border-radius: 9999px;
    transform: translate(-50%, -50%);
    background: linear-gradient(90deg, #e11d48, #f59e0b, #0284c7);
    box-shadow: 0 0 8px rgba(245, 158, 11, 0.45);
  }
}

.bookmark-tab {
  position: relative;
  z-index: 1;
  border: 0;
  background: transparent;
  border-radius: 9999px;
  padding: 0.4rem 0.85rem 0.46rem;
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  font-size: 0.78rem;
  font-weight: 800;
  color: #5c4f55;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.24s ease, background-color 0.24s ease, transform 0.18s ease;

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
      animation: bookmarkBrushDraw 0.42s cubic-bezier(0.16, 1, 0.3, 1) both;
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
    top: 4.5rem;
  }

  .scene-portal-stage {
    flex-direction: column;
    align-items: stretch;
    gap: 0.55rem;
  }

  .world-entry {
    max-width: none;
  }

  .scene-feature-grid,
  .scene-tool-grid,
  .scene-about-casts {
    grid-template-columns: 1fr;
  }

  .bookmark-tab {
    padding: 0.36rem 0.64rem 0.42rem;
    font-size: 0.72rem;
  }
}

/* 穏やか演出モード：酔いやすい連続ループ系は抑えつつ、操作トリガーの遷移は滑らかに保つ */
[data-reduced-motion='true'] {
  .world-halo-ring,
  .feature-card__stroke,
  .hub-baton-handle.is-portal::after,
  .baton-hint {
    animation: none;
  }

  .portal-scene-enter-active {
    transition: opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .portal-scene-leave-active {
    transition: opacity 0.26s ease, transform 0.28s ease;
  }

  .bookmark-dock__slider {
    transition:
      transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
      width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
      background-color 0.26s ease,
      opacity 0.2s ease;
  }

  .baton-pill__glyph {
    transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .washi-hub:not([data-reduced-motion='false']) {
    --scene-enter-y: 18px;
    --scene-leave-y: -12px;
    --scene-enter-ry: 0deg;
    --scene-leave-ry: 0deg;
    --scene-enter-scale: 0.97;
    --scene-leave-scale: 0.98;
    --scene-blur: 0px;

    .world-halo-ring,
    .feature-card__stroke,
    .hub-baton-handle.is-portal::after,
    .baton-hint {
      animation: none;
    }

    .portal-scene-enter-active {
      transition: opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .portal-scene-leave-active {
      transition: opacity 0.26s ease, transform 0.28s ease;
    }

    .bookmark-dock__slider {
      transition:
        transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        background-color 0.26s ease,
        opacity 0.2s ease;
    }

    .baton-pill__glyph {
      transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
    }
  }
}
</style>
