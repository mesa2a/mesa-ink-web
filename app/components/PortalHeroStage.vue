<template>
  <section
    ref="stageRef"
    data-portal-stage
    :data-scene="activeScene"
    :data-focus="focus"
    :data-mood="mood"
    :data-reduced-motion="String(prefersReducedMotion)"
    class="spatial-hub"
    aria-label="めされよ！総合空間ハブ"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <!-- 1. ゼロ暗転カメラコンテナ（シーン切替とマウス位置に滑らかに追従） -->
    <div class="spatial-camera" :style="cameraStyle">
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
        <span class="world-watermark world-watermark--tech" aria-hidden="true">IT / TECH</span>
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

        <span class="world-watermark world-watermark--ro" aria-hidden="true">RAGNAROK</span>
      </div>
    </div>

    <!-- 2. 環境光ポストプロセスレイヤー (Day / Dusk) -->
    <div class="spatial-atmosphere" aria-hidden="true"></div>

    <!-- 3. 極細空間設計グリッド（5×4 ヘアライン） -->
    <div class="spatial-grid" aria-hidden="true">
      <span v-for="x in [20, 40, 60, 80]" :key="`vx-${x}`" class="spatial-grid__v" :style="{ left: `${x}%` }"></span>
      <span v-for="y in [25, 50, 75]" :key="`hy-${y}`" class="spatial-grid__h" :style="{ top: `${y}%` }"></span>
    </div>

    <!-- 4. Canvas 2D: 風圧パーティクル ＋ バトンバースト -->
    <canvas ref="canvasRef" class="spatial-canvas" aria-hidden="true"></canvas>

    <!-- 5. 斜めスラッシュ光筆致ライン ＆ ドラッグ可能バトンハンドル -->
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="spatial-slash-svg" aria-hidden="true">
      <defs>
        <linearGradient id="spatial-slash-grad" x1="0%" y1="0%" x2="0%" y2="100%">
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
        stroke="url(#spatial-slash-grad)"
        stroke-width="0.55"
        :style="{ opacity: boundaryGlowOpacity }"
      />
    </svg>

    <button
      type="button"
      role="slider"
      class="spatial-baton-handle"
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

    <!-- 6. 空間中央のシーン別コンテンツ（暗転ゼロでカメラの先に浮上） -->
    <div class="spatial-stage-body">
      <!-- 01 Portal: 中央を塞がず絵を見せる極小フローティング・チップ -->
      <div v-if="activeScene === 'portal'" class="scene-portal-overlay">
        <p class="scene-portal-overlay__lead">ふたつの世界、ひとつの玄関</p>
        <div class="scene-portal-overlay__pills">
          <button type="button" class="scene-pill scene-pill--tech" @click="selectScene('tech')">
            メサニア (IT) へ
          </button>
          <button type="button" class="scene-pill scene-pill--ro" @click="selectScene('ro')">
            カーディナル (RO) へ
          </button>
        </div>
      </div>

      <!-- 02 IT / Tech: 右空間に浮上するすりガラス HUD パネル -->
      <article v-else-if="activeScene === 'tech'" class="scene-hud scene-hud--right scene-hud--tech">
        <div class="scene-hud__header">
          <img src="/logo_touka.webp" alt="めされよ！" class="scene-hud__logo" width="180" height="44" />
          <span class="scene-hud__tag scene-hud__tag--tech">IT / TECH</span>
        </div>

        <div class="scene-dialogue scene-dialogue--it">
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
          <div class="scene-list__label">RECENT ARTICLES</div>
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

      <!-- 03 Motion: クリックで立体から十字展開図へ変形するモーションキューブ -->
      <div v-else-if="activeScene === 'motion'" class="scene-motion-wrap">
        <div
          data-motion-cube
          :data-cube-unfolded="String(isCubeUnfolded)"
          role="button"
          tabindex="0"
          :aria-expanded="isCubeUnfolded"
          aria-label="モーションキューブを展開する"
          class="motion-cube-stage"
          :class="{ 'is-unfolded': isCubeUnfolded }"
          @click="toggleCube"
          @keydown.enter.prevent="toggleCube"
          @keydown.space.prevent="toggleCube"
        >
          <div v-if="!isCubeUnfolded" class="cube-3d-shell">
            <div class="cube-3d">
              <div class="cube-face cube-face--front"><span>MOTION</span><small>クリックで展開</small></div>
              <div class="cube-face cube-face--right"><span>SVG</span></div>
              <div class="cube-face cube-face--top"><span>CSS</span></div>
              <div class="cube-face cube-face--left"><span>CLIP</span></div>
              <div class="cube-face cube-face--bottom"><span>3D</span></div>
              <div class="cube-face cube-face--back"><span>LAB</span></div>
            </div>
            <p class="cube-hint">立体キューブをクリックして展開図を見る</p>
          </div>

          <div v-else class="cube-cross-net" @click.stop>
            <div class="cross-cell cross-cell--top">
              <span class="cross-cell__kicker">01 / SVG</span>
              <strong>筆致ストローク</strong>
            </div>
            <div class="cross-cell cross-cell--left">
              <span class="cross-cell__kicker">02 / MASK</span>
              <strong>斜めクリップ</strong>
            </div>
            <div class="cross-cell cross-cell--center">
              <span class="cross-cell__kicker">CSSアニメ図鑑</span>
              <strong>{{ brandTitle }}</strong>
              <button type="button" class="cross-close-btn" @click="isCubeUnfolded = false">立体に戻す</button>
            </div>
            <div class="cross-cell cross-cell--right">
              <span class="cross-cell__kicker">03 / SPRING</span>
              <strong>3D 紙チルト</strong>
            </div>
            <NuxtLink to="/motion/" class="cross-cell cross-cell--bottom cross-cell--link">
              <span class="cross-cell__kicker">OPEN GALLERY</span>
              <strong>図鑑を開く ↗</strong>
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- 04 Ragnarok: 左空間に浮上するすりガラス HUD パネル -->
      <article v-else-if="activeScene === 'ro'" class="scene-hud scene-hud--left scene-hud--ro">
        <div class="scene-hud__header">
          <h2 class="scene-ro-heading">めされよ！<small>- らぐなろく -</small></h2>
          <span class="scene-hud__tag scene-hud__tag--ro">RO</span>
        </div>

        <div class="scene-dialogue scene-dialogue--ro">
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
          <div class="scene-list__label">RO NOTES</div>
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

      <!-- 05 About: 中央空間に浮上する案内パネル -->
      <article v-else-if="activeScene === 'about'" class="scene-hud scene-hud--center scene-hud--about">
        <div class="scene-hud__header">
          <h2 class="scene-about-heading">このサイトについて</h2>
          <span class="scene-hud__tag scene-hud__tag--tech">MESA.INK</span>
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

    <!-- 7. 四隅ミニマル UI -->
    <!-- 左上: 極小ブランドロゴ -->
    <div class="corner corner--tl">
      <button type="button" class="corner-brand" @click="selectScene('portal')" aria-label="めされよ！ポータル初期状態へ戻る">
        <span class="corner-brand__mark" aria-hidden="true">め</span>
        <h1 class="corner-brand__title">
          <span>mesa.ink</span>
          <small>{{ brandTitle }}</small>
        </h1>
      </button>
    </div>

    <!-- 右上: Day / Dusk 環境光トグル ＋ 直通ミニリンク -->
    <div class="corner corner--tr">
      <button
        type="button"
        data-mood-toggle
        class="corner-mood-btn"
        :aria-pressed="mood === 'dusk'"
        @click="toggleMood"
      >
        <span :class="{ 'is-on': mood === 'day' }">Day</span>
        <span aria-hidden="true">/</span>
        <span :class="{ 'is-on': mood === 'dusk' }">Dusk</span>
      </button>
      <div class="corner-direct-links">
        <NuxtLink to="/tech" class="corner-mini-link">/tech</NuxtLink>
        <NuxtLink to="/ro" class="corner-mini-link">/ro</NuxtLink>
      </div>
    </div>

    <!-- 左下: 01〜05 インデックス・ナビ（矩形カーソル点灯） -->
    <nav class="corner corner--bl" aria-label="ポータル空間メニュー">
      <ul class="index-nav">
        <li v-for="scene in PORTAL_SCENES" :key="scene.id">
          <button
            type="button"
            :data-scene-nav="scene.id"
            class="index-nav__btn"
            :class="{ 'is-active': activeScene === scene.id }"
            @click="selectScene(scene.id)"
          >
            <span class="index-nav__num">{{ scene.index }}</span>
            <span class="index-nav__label">{{ scene.label }}</span>
            <span v-if="activeScene === scene.id" class="index-nav__cursor" aria-hidden="true">▮</span>
          </button>
        </li>
      </ul>
    </nav>

    <!-- 右下: 現在の主役表示 ＋ バトンタッチ ⇄ ボタン -->
    <div class="corner corner--br">
      <div class="cast-telemetry">
        <span class="cast-telemetry__label">CAST</span>
        <strong class="cast-telemetry__name">{{ activeSceneConfig.castLabel }}</strong>
      </div>
      <button type="button" data-baton-swap class="baton-swap-btn" @click="swapBaton">
        <span>バトンタッチ</span>
        <span aria-hidden="true">⇄</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { formatToJapaneseDate } from '~/utils/dateFormat'
import {
  PORTAL_SCENES,
  clampSplitRatio,
  computeSlashGeometry,
  getNextBatonScene,
  getPortalScene,
  resolvePortalFocus,
  stepSpring,
  type PortalMood,
  type PortalSceneId,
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

const brandTitle = 'めされよ！'

const checkPrefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const prefersReducedMotion = ref<boolean>(checkPrefersReducedMotion())
const stageRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const roVideoRef = ref<HTMLVideoElement | null>(null)

const activeScene = ref<PortalSceneId>('portal')
const mood = ref<PortalMood>('day')
const isCubeUnfolded = ref<boolean>(false)

const targetRatio = ref<number>(0.5)
const currentRatio = ref<number>(0.5)
let velocity = 0
const isDragging = ref<boolean>(false)

const pointer = ref({ x: 0.5, y: 0.5, vx: 0, vy: 0, lastX: 0.5, lastY: 0.5 })

const activeSceneConfig = computed(() => getPortalScene(activeScene.value))
const focus = computed(() => resolvePortalFocus(targetRatio.value))
const geometry = computed(() => computeSlashGeometry(currentRatio.value, 7))
const boundaryGlowOpacity = computed(() => {
  const r = currentRatio.value
  if (r <= 0.02 || r >= 0.98) return 0
  return 0.9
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

function spawnBatonBurst(xNorm: number) {
  if (prefersReducedMotion.value) return
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16
    const speed = 0.002 + (i % 3) * 0.0012
    bursts.push({
      x: xNorm,
      y: 0.5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color: i % 3 === 0 ? '#e11d48' : i % 3 === 1 ? '#ffd451' : '#38bdf8',
      size: 2.8 + (i % 3) * 1.1,
    })
  }
}

function applyRatio(next: number, emitBurst: boolean) {
  const clamped = clampSplitRatio(next)
  const diff = Math.abs(targetRatio.value - clamped)
  targetRatio.value = clamped
  if (prefersReducedMotion.value) {
    currentRatio.value = clamped
    velocity = 0
  } else {
    if (emitBurst && diff > 0.25) {
      spawnBatonBurst(geometry.value.midX / 100)
    }
    ensureLoopRunning()
  }
}

function selectScene(id: PortalSceneId) {
  const cfg = getPortalScene(id)
  activeScene.value = cfg.id
  if (cfg.id !== 'motion') {
    isCubeUnfolded.value = false
  }
  applyRatio(cfg.ratio, true)
}

function swapBaton() {
  const nextScene = getNextBatonScene(focus.value)
  selectScene(nextScene)
}

function toggleMood() {
  mood.value = mood.value === 'day' ? 'dusk' : 'day'
}

function toggleCube() {
  isCubeUnfolded.value = !isCubeUnfolded.value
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
  const isDusk = mood.value === 'dusk'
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
    if (isInRo || isDusk) {
      ctx.fillStyle = p.isAccent || isDusk ? 'rgba(255, 212, 81, 0.72)' : 'rgba(56, 189, 248, 0.48)'
      ctx.beginPath()
      ctx.moveTo(0, -p.size * 0.72)
      ctx.lineTo(p.size * 0.48, 0)
      ctx.lineTo(0, p.size * 0.72)
      ctx.lineTo(-p.size * 0.48, 0)
      ctx.closePath()
      ctx.fill()
    } else if (p.isAccent) {
      ctx.font = '700 10px monospace'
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
    keepGoing = !step.settled || bursts.length > 0 || !prefersReducedMotion.value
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
  document.addEventListener('visibilitychange', handleVisibilityChange)

  const nuxtApp = typeof useNuxtApp === 'function' ? (useNuxtApp() as { $gsap?: any }) : null
  if (!prefersReducedMotion.value && nuxtApp?.$gsap && stageRef.value) {
    try {
      const corners = stageRef.value.querySelectorAll('.corner')
      if (corners.length > 0 && typeof nuxtApp.$gsap.fromTo === 'function') {
        nuxtApp.$gsap.fromTo(
          corners,
          { opacity: 0.2, y: 8 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' }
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
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
})
</script>

<style scoped lang="scss">
.spatial-hub {
  position: relative;
  height: 100dvh;
  min-height: 540px;
  width: 100%;
  overflow: hidden;
  background: #fffaf7;
  isolation: isolate;
  color: #2b2528;
}

.spatial-camera {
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
  opacity: 0.08;

  &--tech {
    left: 4%;
    bottom: 14%;
    color: #e11d48;
  }

  &--ro {
    right: 4%;
    bottom: 14%;
    color: #0284c7;
  }
}

/* 環境光 (Day / Dusk) */
.spatial-atmosphere {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.6s ease;
  background:
    radial-gradient(circle at 20% 20%, rgba(251, 113, 133, 0.24), transparent 50%),
    radial-gradient(circle at 80% 30%, rgba(129, 140, 248, 0.28), transparent 55%),
    linear-gradient(180deg, rgba(24, 24, 52, 0.42) 0%, rgba(67, 24, 58, 0.34) 100%);
}

[data-mood='dusk'] .spatial-atmosphere {
  opacity: 1;
}

/* 極細空間設計グリッド */
.spatial-grid {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;

  &__v {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1px;
    background: rgba(43, 37, 40, 0.08);
  }

  &__h {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(43, 37, 40, 0.08);
  }
}

[data-mood='dusk'] .spatial-grid__v,
[data-mood='dusk'] .spatial-grid__h {
  background: rgba(255, 255, 255, 0.14);
}

.spatial-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 5;
  pointer-events: none;
}

.spatial-slash-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 6;
  pointer-events: none;
}

.spatial-baton-handle {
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
  box-shadow: 0 10px 24px rgba(24, 20, 32, 0.25);
  cursor: ew-resize;
  touch-action: none;
  transition: transform 0.2s ease, opacity 0.25s ease;

  &:hover {
    transform: translate(-50%, -50%) scale(1.1);
  }

  &:focus-visible {
    outline: 3px solid #ffd451;
    outline-offset: 3px;
  }
}

/* 中央空間ステージ */
.spatial-stage-body {
  position: absolute;
  inset: 0;
  z-index: 9;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4.5rem clamp(1rem, 4vw, 3.5rem) 5.5rem;
  pointer-events: none;
}

.scene-portal-overlay {
  margin-top: auto;
  margin-bottom: 1.5rem;
  text-align: center;
  pointer-events: auto;
}

.scene-portal-overlay__lead {
  display: inline-block;
  margin: 0 0 0.65rem;
  padding: 0.3rem 0.9rem;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(43, 37, 40, 0.12);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  backdrop-filter: blur(10px);
}

.scene-portal-overlay__pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}

.scene-pill {
  border: 0;
  border-radius: 9999px;
  padding: 0.55rem 1.15rem;
  font-size: 0.82rem;
  font-weight: 800;
  color: #fff;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(24, 20, 32, 0.18);
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover {
    transform: translateY(-2px) scale(1.03);
  }

  &--tech {
    background: linear-gradient(135deg, #e11d48, #fb7185);
  }

  &--ro {
    background: linear-gradient(135deg, #0284c7, #38bdf8);
  }
}

/* すりガラス HUD パネル */
.scene-hud {
  pointer-events: auto;
  width: min(100%, 30rem);
  max-height: calc(100dvh - 10.5rem);
  overflow-y: auto;
  padding: 1.35rem 1.45rem;
  border-radius: 1.5rem;
  background: rgba(255, 252, 249, 0.86);
  border: 1.5px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 22px 50px rgba(32, 24, 34, 0.18);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);

  &--right {
    margin-left: auto;
  }

  &--left {
    margin-right: auto;
  }

  &--center {
    margin: 0 auto;
    width: min(100%, 34rem);
  }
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
  padding: 0.22rem 0.65rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 800;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;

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
    font-size: 0.66rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: #6b5b63;
    margin-bottom: 0.35rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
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
  box-shadow: 0 10px 22px rgba(32, 24, 34, 0.16);
  transition: transform 0.22s ease;

  &:hover {
    transform: translateY(-2px);
  }

  &--tech {
    background: linear-gradient(135deg, #e11d48, #fb7185);
  }

  &--ro {
    background: linear-gradient(135deg, #0284c7, #38bdf8);
  }
}

/* 03 Motion: 立体キューブ ＆ 十字展開図 */
.scene-motion-wrap {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.motion-cube-stage {
  cursor: pointer;
  outline: none;
}

.cube-3d-shell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  perspective: 800px;
}

.cube-3d {
  width: 132px;
  height: 132px;
  position: relative;
  transform-style: preserve-3d;
  animation: cubeFloat 12s linear infinite;
}

@keyframes cubeFloat {
  0% { transform: rotateX(-16deg) rotateY(0deg); }
  100% { transform: rotateX(-16deg) rotateY(360deg); }
}

.cube-face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px solid rgba(43, 37, 40, 0.72);
  border-radius: 14px;
  background: rgba(255, 250, 247, 0.92);
  font-weight: 900;
  font-size: 0.95rem;
  color: #be123c;
  box-shadow: 0 10px 25px rgba(43, 37, 40, 0.12);

  small {
    font-size: 0.68rem;
    color: #5c4f55;
    margin-top: 0.2rem;
  }

  &--front  { transform: translateZ(66px); }
  &--back   { transform: rotateY(180deg) translateZ(66px); }
  &--right  { transform: rotateY(90deg) translateZ(66px); color: #0284c7; }
  &--left   { transform: rotateY(-90deg) translateZ(66px); color: #0f766e; }
  &--top    { transform: rotateX(90deg) translateZ(66px); color: #b45309; }
  &--bottom { transform: rotateX(-90deg) translateZ(66px); }
}

.cube-hint {
  margin: 0;
  padding: 0.35rem 0.9rem;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.88);
  font-size: 0.78rem;
  font-weight: 700;
}

.cube-cross-net {
  display: grid;
  grid-template-columns: repeat(3, minmax(92px, 128px));
  grid-template-rows: repeat(3, minmax(84px, 108px));
  gap: 0.4rem;
  animation: netUnfold 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes netUnfold {
  from { opacity: 0; transform: scale(0.72) rotateX(18deg); }
  to { opacity: 1; transform: scale(1) rotateX(0deg); }
}

.cross-cell {
  border-radius: 14px;
  border: 1.5px solid rgba(43, 37, 40, 0.75);
  background: rgba(255, 250, 247, 0.95);
  padding: 0.55rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.2rem;
  box-shadow: 0 12px 26px rgba(32, 24, 34, 0.14);

  &__kicker {
    font-size: 0.64rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-weight: 800;
    color: #be123c;
  }

  strong {
    font-size: 0.82rem;
    color: #2b2528;
  }

  &--top { grid-column: 2; grid-row: 1; }
  &--left { grid-column: 1; grid-row: 2; }
  &--center { grid-column: 2; grid-row: 2; background: #fff1f2; }
  &--right { grid-column: 3; grid-row: 2; }
  &--bottom { grid-column: 2; grid-row: 3; }

  &--link {
    text-decoration: none;
    background: linear-gradient(135deg, #e11d48, #fb7185);
    border-color: transparent;

    .cross-cell__kicker,
    strong {
      color: #fff;
    }

    &:hover {
      filter: brightness(1.06);
    }
  }
}

.cross-close-btn {
  margin-top: 0.2rem;
  border: 1px solid rgba(43, 37, 40, 0.25);
  border-radius: 9999px;
  padding: 0.15rem 0.55rem;
  background: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  cursor: pointer;
}

/* 05 About */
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

  strong {
    display: block;
    font-size: 0.78rem;
  }

  small {
    display: block;
    font-size: 0.68rem;
    color: #5c4f55;
  }
}

/* 四隅ミニマル UI */
.corner {
  position: absolute;
  z-index: 15;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &--tl {
    top: clamp(0.75rem, 2vw, 1.35rem);
    left: clamp(0.85rem, 2.5vw, 1.75rem);
  }

  &--tr {
    top: clamp(0.75rem, 2vw, 1.35rem);
    right: clamp(0.85rem, 2.5vw, 1.75rem);
  }

  &--bl {
    bottom: clamp(0.75rem, 2vw, 1.35rem);
    left: clamp(0.85rem, 2.5vw, 1.75rem);
  }

  &--br {
    bottom: clamp(0.75rem, 2vw, 1.35rem);
    right: clamp(0.85rem, 2.5vw, 1.75rem);
    flex-direction: column;
    align-items: flex-end;
    gap: 0.35rem;
  }
}

.corner-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.35rem 0.75rem 0.35rem 0.45rem;
  border-radius: 9999px;
  border: 1px solid rgba(43, 37, 40, 0.12);
  background: rgba(255, 255, 255, 0.84);
  backdrop-filter: blur(10px);
  cursor: pointer;

  &__mark {
    width: 1.7rem;
    height: 1.7rem;
    border-radius: 9999px;
    background: linear-gradient(135deg, #e11d48, #fb7185);
    color: #fff;
    font-weight: 900;
    font-size: 0.8rem;
    display: grid;
    place-items: center;
  }

  &__title {
    margin: 0;
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
    font-size: 0.86rem;
    font-weight: 900;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;

    small {
      font-family: inherit;
      font-size: 0.72rem;
      color: #5c4f55;
      font-weight: 700;
    }
  }
}

.corner-mood-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.78rem;
  border-radius: 9999px;
  border: 1px solid rgba(43, 37, 40, 0.14);
  background: rgba(255, 255, 255, 0.84);
  backdrop-filter: blur(10px);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.74rem;
  font-weight: 700;
  color: #6b5b63;
  cursor: pointer;

  .is-on {
    color: #2b2528;
    text-decoration: underline;
    font-weight: 900;
  }
}

.corner-direct-links {
  display: flex;
  gap: 0.3rem;
}

.corner-mini-link {
  padding: 0.35rem 0.65rem;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(43, 37, 40, 0.12);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.72rem;
  font-weight: 800;
  color: #2b2528;
  text-decoration: none;

  &:hover {
    border-color: #e11d48;
    color: #e11d48;
  }
}

.index-nav {
  list-style: none;
  margin: 0;
  padding: 0.45rem 0.7rem;
  border-radius: 1rem;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(43, 37, 40, 0.12);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  gap: 0.18rem;

  &__btn {
    border: 0;
    background: transparent;
    padding: 0.16rem 0.25rem;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.78rem;
    font-weight: 700;
    color: #5c4f55;
    cursor: pointer;
    transition: transform 0.2s ease, color 0.2s ease;

    &:hover,
    &.is-active {
      color: #2b2528;
      transform: translateX(4px);
    }

    &.is-active .index-nav__label {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }

  &__num {
    opacity: 0.65;
    font-size: 0.7rem;
  }

  &__cursor {
    color: #e11d48;
    animation: cursorBlink 1.1s steps(2, start) infinite;
  }
}

@keyframes cursorBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}

.cast-telemetry {
  padding: 0.22rem 0.68rem;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(43, 37, 40, 0.12);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.68rem;
  display: inline-flex;
  gap: 0.4rem;
  align-items: center;

  &__label {
    color: #6b5b63;
  }

  &__name {
    color: #2b2528;
  }
}

.baton-swap-btn {
  border: 0;
  border-radius: 9999px;
  padding: 0.52rem 1rem;
  background: linear-gradient(135deg, #e11d48, #0284c7);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  box-shadow: 0 10px 24px rgba(32, 24, 34, 0.22);
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
}

@media (max-width: 720px) {
  .corner-direct-links {
    display: none;
  }

  .index-nav {
    flex-direction: row;
    flex-wrap: wrap;
    max-width: 58vw;
    gap: 0.25rem 0.45rem;
    padding: 0.35rem 0.55rem;

    &__label {
      display: none;
    }
  }

  .spatial-baton-handle {
    top: 4.3rem;
  }

  .cube-cross-net {
    grid-template-columns: repeat(3, minmax(84px, 100px));
    grid-template-rows: repeat(3, 80px);
  }

  .scene-about-casts {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .world-halo-ring,
  .cube-3d,
  .index-nav__cursor {
    animation: none;
  }

  .spatial-camera,
  .cube-cross-net {
    transition: opacity 0.2s ease;
    animation: none;
  }
}
</style>
