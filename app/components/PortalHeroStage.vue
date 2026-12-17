<template>
  <section
    ref="stageRef"
    data-portal-stage
    :data-focus="focus"
    :data-reduced-motion="String(isReducedMotion)"
    class="portal-stage"
    :class="{ 'is-dragging': isDragging }"
    aria-label="めされよ！総合入口"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @click="onStageClick"
  >
    <!-- 1. 全面 2 世界カメラ（左：メサニア＆ユイ / 右：動くカーディナル） -->
    <div class="hub-camera" :style="cameraStyle">
      <div
        class="world-layer world-layer--tech"
        :class="{
          'is-active': activeSide === 'tech',
          'is-dimmed': activeSide === 'ro',
        }"
      >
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
      </div>

      <div
        class="world-layer world-layer--ro"
        :class="{
          'is-active': activeSide === 'ro',
          'is-dimmed': activeSide === 'tech',
        }"
        :style="{ clipPath: geometry.clipPath }"
      >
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

        <!-- 星ヘイロー魔法陣 -->
        <svg viewBox="0 0 600 600" class="world-halo-ring" aria-hidden="true" fill="none" stroke="currentColor">
          <circle cx="300" cy="300" r="236" stroke-width="1.3" stroke-dasharray="8 6" />
          <circle cx="300" cy="300" r="190" stroke-width="1.2" class="world-halo-ring__gold" />
          <polygon points="300,72 496,412 104,412" stroke-width="1.15" />
          <polygon points="300,528 104,188 496,188" stroke-width="1.15" class="world-halo-ring__gold" />
        </svg>
      </div>
    </div>

    <!-- 2. Canvas 2D：カーソル軌跡・浮遊粒子・クリック波紋・境界バースト -->
    <canvas ref="canvasRef" class="hub-canvas" aria-hidden="true"></canvas>

    <!-- 3. 斜めスラッシュ光境界 ＆ ドラッグ可能バトンハンドル -->
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="hub-slash-svg" aria-hidden="true">
      <defs>
        <linearGradient id="hub-slash-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#e11d48" />
          <stop offset="50%" stop-color="#ffd451" />
          <stop offset="100%" stop-color="#0284c7" />
        </linearGradient>
      </defs>
      <line
        :x1="geometry.topX"
        y1="0"
        :x2="geometry.bottomX"
        y2="100"
        stroke="url(#hub-slash-grad)"
        stroke-width="2.1"
        stroke-opacity="0.34"
        class="hub-slash-glow-back"
        :style="{ opacity: slashGlowBackOpacity }"
      />
      <line
        :x1="geometry.topX"
        y1="0"
        :x2="geometry.bottomX"
        y2="100"
        stroke="url(#hub-slash-grad)"
        stroke-width="0.62"
        class="hub-slash-line"
        :style="{ opacity: boundaryGlowOpacity }"
      />
    </svg>

    <div
      role="slider"
      tabindex="0"
      aria-label="ITとROの世界の境界をドラッグして動かせます"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(currentRatio * 100)"
      class="hub-baton-handle"
      :class="{ 'is-dragging': isDragging }"
      :style="{ left: `${geometry.midX}%`, opacity: boundaryGlowOpacity }"
      @pointerdown.stop="onHandlePointerDown"
      @keydown="onHandleKeydown"
    >
      <span class="hub-baton-handle__icon" aria-hidden="true">⇄</span>
      <span v-if="!hasInteracted && !isReducedMotion" class="baton-hint" aria-hidden="true">
        ドラッグで境界を動かす
      </span>
    </div>

    <!-- 4. 上部ミニマルヘッダー（左：ロゴ / 右：音・演出トグルのみ） -->
    <header class="portal-topbar">
      <h1 class="portal-logo">
        <img src="/logo.webp" alt="めされよ！" class="portal-logo__img" width="140" height="32" />
      </h1>

      <div class="portal-controls">
        <button
          type="button"
          data-sound-toggle
          class="portal-pill"
          :class="{ 'is-on': isSoundEnabled }"
          :aria-pressed="isSoundEnabled"
          aria-label="効果音のオン・オフを切り替え"
          @click="toggleSound"
        >
          <Volume2 v-if="isSoundEnabled" :size="14" aria-hidden="true" />
          <VolumeX v-else :size="14" aria-hidden="true" />
          <span>{{ isSoundEnabled ? '音 ON' : '音 OFF' }}</span>
        </button>

        <button
          type="button"
          data-motion-toggle
          class="portal-pill"
          :class="{ 'is-reduced': isReducedMotion }"
          :aria-pressed="isReducedMotion"
          @click="toggleMotionMode"
        >
          {{ isReducedMotion ? '演出: 控えめ' : '演出: フル' }}
        </button>
      </div>
    </header>

    <!-- 5. 背景の本人から直接生えるライブ掛け合い吹き出し ＋ 1クリック入口 -->
    <div class="portal-foreground">
      <!-- 左右の直接吹き出し（小アイコンなし） -->
      <div class="speech-stage">
        <button
          type="button"
          data-portal-speech="mesa"
          :data-emotion="portalActors.mesa.emotion"
          :data-motion="portalActors.mesa.motion"
          class="direct-speech direct-speech--mesa"
          :class="{
            'is-lead': activeSide === 'tech' || banterSpeaker === 'mesa',
            'is-reply': banterSpeaker === 'cd' && !isReducedMotion,
            [`is-motion-${portalActors.mesa.motion}`]: !isReducedMotion,
          }"
          aria-label="メサニアに話しかける"
          @click.stop="onDirectPoke('mesa')"
        >
          <span
            v-if="mesaEmote"
            :key="`mesa-emote-${actorPulses.mesa}`"
            class="direct-speech__emote direct-speech__emote--mesa"
            aria-hidden="true"
          >{{ mesaEmote }}</span>
          <span class="direct-speech__speaker">メサニア</span>
          <p
            :key="`mesa-line-${actorPulses.mesa}-${portalActors.mesa.line}`"
            class="direct-speech__line"
            aria-live="polite"
          >{{ portalActors.mesa.line }}</p>
        </button>

        <button
          type="button"
          data-portal-speech="cd"
          :data-emotion="portalActors.cd.emotion"
          :data-motion="portalActors.cd.motion"
          class="direct-speech direct-speech--cd"
          :class="{
            'is-lead': activeSide === 'ro' || banterSpeaker === 'cd',
            'is-reply': banterSpeaker === 'mesa' && !isReducedMotion,
            [`is-motion-${portalActors.cd.motion}`]: !isReducedMotion,
          }"
          aria-label="カーディナルに話しかける"
          @click.stop="onDirectPoke('cd')"
        >
          <span
            v-if="cdEmote"
            :key="`cd-emote-${actorPulses.cd}`"
            class="direct-speech__emote direct-speech__emote--cd"
            aria-hidden="true"
          >{{ cdEmote }}</span>
          <span class="direct-speech__speaker direct-speech__speaker--cd">カーディナル</span>
          <p
            :key="`cd-line-${actorPulses.cd}-${portalActors.cd.line}`"
            class="direct-speech__line"
            aria-live="polite"
          >{{ portalActors.cd.line }}</p>
        </button>
      </div>

      <!-- 左右 1 クリック直通入口ボタンのみ -->
      <nav class="portal-actions" aria-label="サイト入口">
        <NuxtLink
          to="/tech"
          data-portal-enter="tech"
          class="portal-enter portal-enter--tech"
          :class="{ 'is-active': activeSide === 'tech' }"
          @pointerenter="onSideFocus('tech')"
          @pointerleave="onSideLeave"
          @focus="onSideFocus('tech')"
          @click="onDirectEnter('tech', $event)"
        >
          <span class="portal-enter__copy">
            <span class="portal-enter__kicker">IT / TECH</span>
            <strong class="portal-enter__title">ITブログへ進む</strong>
            <span class="portal-enter__sub">やさしいIT用語解説・CSSアニメ図鑑</span>
          </span>
          <span class="portal-enter__arrow" aria-hidden="true">
            <ArrowRight :size="20" />
          </span>
        </NuxtLink>

        <NuxtLink
          to="/ro"
          data-portal-enter="ro"
          class="portal-enter portal-enter--ro"
          :class="{ 'is-active': activeSide === 'ro' }"
          @pointerenter="onSideFocus('ro')"
          @pointerleave="onSideLeave"
          @focus="onSideFocus('ro')"
          @click="onDirectEnter('ro', $event)"
        >
          <span class="portal-enter__copy">
            <span class="portal-enter__kicker">RAGNAROK ONLINE</span>
            <strong class="portal-enter__title">ROサイトへ進む</strong>
            <span class="portal-enter__sub">
              {{ publicTools.length > 0 ? 'エンチャント支援・MAP検索・攻略' : '攻略メモ・装備考察・プレイ日記' }}
            </span>
          </span>
          <span class="portal-enter__arrow" aria-hidden="true">
            <ArrowRight :size="20" />
          </span>
        </NuxtLink>
      </nav>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowRight, Volume2, VolumeX } from 'lucide-vue-next'
import { createPortalAudioEngine } from '~/utils/portalAudio'
import {
  getDefaultReaction,
  getPortalDragBanter,
  getPortalEnterBanter,
  getPortalFocusBanter,
  getPortalIdleBanter,
  getPortalPokeBanter,
  type PortalBanterPair,
  type PortalCharacterEmotion,
  type PortalCharacterReaction,
} from '~/utils/portalCharacter'
import {
  clampSplitRatio,
  computeSlashGeometry,
  resolvePortalFocus,
  stepSpring,
  type PortalSceneAccent,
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

const props = defineProps<{
  latestTechArticles: PortalArticleSummary[]
  latestRoArticles: PortalArticleSummary[]
  publicTools: PortalToolLink[]
}>()

const isReducedMotion = ref<boolean>(false)
const isSoundEnabled = ref<boolean>(false)
const audio = createPortalAudioEngine()

const stageRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const roVideoRef = ref<HTMLVideoElement | null>(null)

const hasInteracted = ref<boolean>(false)
const slashEnergy = ref<number>(0)
const isDragging = ref<boolean>(false)

const targetRatio = ref<number>(0.5)
const currentRatio = ref<number>(0.5)
const hoverNudge = ref<number>(0)
let velocity = 0

const activeSide = ref<'tech' | 'ro' | null>(null)
const banterSpeaker = ref<'mesa' | 'cd' | 'both'>('both')
let lastPointerZone: 'tech' | 'ro' | null = null
let lastDragBanterAt = 0
let idleBanterStep = 0
let idleBanterTimer: ReturnType<typeof setTimeout> | null = null
let enterNavTimer: ReturnType<typeof setTimeout> | null = null

const portalActors = ref<{ mesa: PortalCharacterReaction; cd: PortalCharacterReaction }>({
  mesa: {
    ...getDefaultReaction('portal'),
    line: 'よう来たのう！左はIT用語解説、右はROじゃ。気になった方へすぐ入れるぞ！',
  },
  cd: {
    character: 'cd',
    emotion: 'normal',
    motion: 'float',
    line: '…ようこそ。気になる方を選んでみてくださいね。',
  },
})

const actorPulses = ref<{ mesa: number; cd: number }>({ mesa: 0, cd: 0 })
const pokeCounters = new Map<'mesa' | 'cd', { count: number; lastAt: number }>()

const pointer = ref({ x: 0.5, y: 0.5, vx: 0, vy: 0, lastX: 0.5, lastY: 0.5 })
const camState = ref({ scale: 1.02, x: 0, y: 0 })

const focus = computed(() => resolvePortalFocus(targetRatio.value))
const geometry = computed(() => computeSlashGeometry(currentRatio.value, 7))

function resolveEmote(emotion: PortalCharacterEmotion, motion: string): string {
  if (emotion === 'panic' || emotion === 'surprised' || emotion === 'angry') return '！'
  if (emotion === 'excited') return '✦'
  if (emotion === 'happy' && (motion === 'hop' || motion === 'bounce')) return '♪'
  return ''
}

const mesaEmote = computed(() =>
  resolveEmote(portalActors.value.mesa.emotion, portalActors.value.mesa.motion)
)
const cdEmote = computed(() =>
  resolveEmote(portalActors.value.cd.emotion, portalActors.value.cd.motion)
)

const boundaryGlowOpacity = computed(() => {
  const r = currentRatio.value
  if (r <= 0.02 || r >= 0.98) return 0
  return Math.min(1, 0.86 + slashEnergy.value * 0.14)
})

const slashGlowBackOpacity = computed(() => {
  const r = currentRatio.value
  if (r <= 0.02 || r >= 0.98) return 0
  const speedBoost = Math.min(0.55, Math.abs(velocity) * 7)
  return Math.min(0.92, 0.2 + slashEnergy.value * 0.58 + speedBoost)
})

const cameraStyle = computed(() => {
  if (isReducedMotion.value) return {}
  return {
    transform: `scale(${camState.value.scale.toFixed(4)}) translate3d(${camState.value.x.toFixed(2)}%, ${camState.value.y.toFixed(2)}%, 0)`,
  }
})

function applyPortalBanter(
  pair: PortalBanterPair,
  options?: { playSound?: boolean; burst?: boolean }
) {
  banterSpeaker.value = pair.speaker
  actorPulses.value.mesa += 1
  actorPulses.value.cd += 1
  portalActors.value = { mesa: pair.mesa, cd: pair.cd }

  const lead = pair.speaker === 'cd' ? pair.cd : pair.mesa
  if (options?.playSound) {
    audio.playVoiceChime(lead.character, lead.emotion)
  }
  if (options?.burst && !isReducedMotion.value) {
    const xNorm = lead.character === 'cd' ? 0.78 : 0.22
    const accent: PortalSceneAccent = lead.character === 'cd' ? 'ice' : 'rose'
    spawnBurst(xNorm, accent)
    ensureLoopRunning()
  }
}

function clearIdleBanterTimer() {
  if (idleBanterTimer !== null) {
    clearTimeout(idleBanterTimer)
    idleBanterTimer = null
  }
}

function scheduleIdleBanter(delayMs = 6000) {
  clearIdleBanterTimer()
  idleBanterTimer = setTimeout(() => {
    idleBanterTimer = null
    if (isDragging.value) return
    const pair = getPortalIdleBanter(idleBanterStep, {
      hasPublicTools: props.publicTools.length > 0,
    })
    idleBanterStep += 1
    applyPortalBanter(pair)
    scheduleIdleBanter(7500)
  }, delayMs)
}

function onSideFocus(side: 'tech' | 'ro') {
  activeSide.value = side
  lastPointerZone = side
  if (!isDragging.value && !isReducedMotion.value) {
    hoverNudge.value = side === 'tech' ? -0.095 : 0.095
    ensureLoopRunning()
  }
  applyPortalBanter(
    getPortalFocusBanter(side, { hasPublicTools: props.publicTools.length > 0 })
  )
  scheduleIdleBanter(6500)
}

function onSideLeave() {
  activeSide.value = null
  hoverNudge.value = 0
  scheduleIdleBanter(6000)
}

function onDirectPoke(character: 'mesa' | 'cd') {
  hasInteracted.value = true
  const now = Date.now()
  const prev = pokeCounters.get(character)
  const nextCount = prev && now - prev.lastAt < 4500 ? prev.count + 1 : 1
  pokeCounters.set(character, { count: nextCount, lastAt: now })
  activeSide.value = character === 'mesa' ? 'tech' : 'ro'
  const pair = getPortalPokeBanter(character, nextCount, {
    hasPublicTools: props.publicTools.length > 0,
  })
  applyPortalBanter(pair, { playSound: true, burst: true })
  scheduleIdleBanter(6500)
}

function triggerWorldEnter(side: 'tech' | 'ro', event?: MouseEvent) {
  if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) {
    return
  }
  hasInteracted.value = true
  activeSide.value = side
  clearIdleBanterTimer()
  applyPortalBanter(getPortalEnterBanter(side), { playSound: true, burst: true })

  if (isReducedMotion.value || typeof navigateTo !== 'function') {
    return
  }

  event?.preventDefault()
  targetRatio.value = side === 'tech' ? 0.04 : 0.96
  hoverNudge.value = 0
  slashEnergy.value = 1
  spawnBurst(geometry.value.midX / 100, side === 'tech' ? 'rose' : 'ice')
  ensureLoopRunning()

  if (enterNavTimer !== null) {
    clearTimeout(enterNavTimer)
  }
  enterNavTimer = setTimeout(() => {
    enterNavTimer = null
    navigateTo(side === 'tech' ? '/tech' : '/ro')
  }, 260)
}

function onDirectEnter(side: 'tech' | 'ro', event: MouseEvent) {
  triggerWorldEnter(side, event)
}

function toggleMotionMode() {
  isReducedMotion.value = !isReducedMotion.value
  if (!isReducedMotion.value) {
    roVideoRef.value?.play?.()?.catch?.(() => {})
    ensureLoopRunning()
  } else {
    hoverNudge.value = 0
    slashEnergy.value = 0
    trailPoints.length = 0
    roVideoRef.value?.pause?.()
    drawCanvasFrame()
  }
}

function toggleSound() {
  isSoundEnabled.value = audio.toggle()
  if (isSoundEnabled.value) {
    audio.playRipple(activeSide.value === 'ro' ? 'ro' : 'tech')
  }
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

  if (!isReducedMotion.value) {
    trailPoints.push({ x: nx, y: ny, age: 1 })
    if (trailPoints.length > 22) {
      trailPoints.shift()
    }
  }

  if (isDragging.value) {
    const draggedRatio = clampSplitRatio(1 - nx)
    targetRatio.value = draggedRatio
    currentRatio.value = draggedRatio
    velocity = 0
    hoverNudge.value = 0
    if (!isReducedMotion.value) {
      slashEnergy.value = Math.max(slashEnergy.value, 0.78)
      spawnSlashTrail(3)
    }

    const now = Date.now()
    if ((draggedRatio < 0.38 || draggedRatio > 0.62) && now - lastDragBanterAt > 700) {
      lastDragBanterAt = now
      const dragSide: 'tech' | 'ro' = draggedRatio > 0.5 ? 'ro' : 'tech'
      activeSide.value = dragSide
      applyPortalBanter(getPortalDragBanter(dragSide))
    }
  } else {
    const zone: 'tech' | 'ro' | null = nx < 0.36 ? 'tech' : nx > 0.64 ? 'ro' : null
    if (zone && zone !== lastPointerZone) {
      onSideFocus(zone)
    }
  }
}

function onPointerLeave() {
  pointer.value = { ...pointer.value, x: 0.5, y: 0.5, vx: 0, vy: 0 }
  activeSide.value = null
  lastPointerZone = null
  hoverNudge.value = 0
}

function onStageClick(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null
  if (target?.closest('button, a, [role="slider"]')) return
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  const geo = geometry.value
  const boundaryNorm = (geo.topX + (geo.bottomX - geo.topX) * ny) / 100
  const side: 'tech' | 'ro' = nx >= boundaryNorm ? 'ro' : 'tech'

  spawnClickRipple(nx, ny, side)
  onDirectPoke(side === 'tech' ? 'mesa' : 'cd')
}

function onHandlePointerDown(event: PointerEvent) {
  isDragging.value = true
  hasInteracted.value = true
  audio.playTick()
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
  const ratio = currentRatio.value
  // 端まで振り切ったらそのままその世界へ飛び込む
  if (ratio <= 0.14) {
    triggerWorldEnter('tech')
    return
  }
  if (ratio >= 0.86) {
    triggerWorldEnter('ro')
    return
  }
  targetRatio.value = 0.5
  hoverNudge.value = 0
  ensureLoopRunning()
}

function onHandleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    hasInteracted.value = true
    audio.playTick()
    targetRatio.value = clampSplitRatio(targetRatio.value - 0.16)
    applyPortalBanter(getPortalDragBanter('tech'))
    ensureLoopRunning()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    hasInteracted.value = true
    audio.playTick()
    targetRatio.value = clampSplitRatio(targetRatio.value + 0.16)
    applyPortalBanter(getPortalDragBanter('ro'))
    ensureLoopRunning()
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

interface TrailPoint {
  x: number
  y: number
  age: number
}

interface StageRipple {
  x: number
  y: number
  progress: number
  side: 'tech' | 'ro'
}

const techWords = ['API', 'DNS', 'CSS', 'TLS']
const particles: Particle[] = Array.from({ length: 28 }, (_, i) => ({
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
const trailPoints: TrailPoint[] = []
const ripples: StageRipple[] = []

let rafId: number | null = null

const paletteByAccent: Record<PortalSceneAccent, readonly [string, string, string]> = {
  rose: ['#e11d48', '#fb7185', '#ffd451'],
  honey: ['#f59e0b', '#ffd451', '#fb7185'],
  ice: ['#0284c7', '#38bdf8', '#ffd451'],
}

function spawnBurst(xNorm: number, accent: PortalSceneAccent = 'rose') {
  if (isReducedMotion.value) return
  const palette = paletteByAccent[accent]
  for (let i = 0; i < 20; i++) {
    const angle = (Math.PI * 2 * i) / 20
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
  if (isReducedMotion.value || bursts.length > 76) return
  const geo = geometry.value
  const colors = ['#fb7185', '#ffd451', '#38bdf8']
  for (let i = 0; i < count; i++) {
    const yNorm = 0.08 + Math.random() * 0.84
    const xNorm = (geo.topX + (geo.bottomX - geo.topX) * yNorm) / 100
    if (xNorm <= 0.01 || xNorm >= 0.99) continue
    bursts.push({
      x: xNorm,
      y: yNorm,
      vx: (Math.random() - 0.5) * 0.0034,
      vy: (Math.random() - 0.5) * 0.0024,
      life: 0.9,
      color: colors[Math.floor(Math.random() * colors.length)] ?? '#ffd451',
      size: 2.2 + Math.random() * 2.2,
    })
  }
}

function spawnClickRipple(xNorm: number, yNorm: number, side: 'tech' | 'ro') {
  audio.playRipple(side)
  if (isReducedMotion.value) return
  ripples.push({ x: xNorm, y: yNorm, progress: 0, side })

  for (const p of particles) {
    const dx = p.x - xNorm
    const dy = p.y - yNorm
    const dist = Math.hypot(dx, dy)
    if (dist < 0.25 && dist > 0.005) {
      const push = (0.25 - dist) * 0.025
      p.vx += (dx / dist) * push
      p.vy += (dy / dist) * push
    }
  }
  ensureLoopRunning()
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.35
    const angle = (Math.PI * i) / 4
    const x = Math.cos(angle) * rad
    const y = Math.sin(angle) * rad
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

function drawCanvasFrame() {
  const canvas = canvasRef.value
  const stage = stageRef.value
  if (!canvas || !stage) return
  let ctx: CanvasRenderingContext2D | null = null
  try {
    ctx = canvas.getContext('2d')
  } catch {
    return
  }
  if (!ctx) return

  const rect = stage.getBoundingClientRect()
  if (rect.width < 2 || rect.height < 2) return
  const w = Math.floor(rect.width)
  const h = Math.floor(rect.height)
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
      ctx.fillStyle = p.isAccent ? 'rgba(255, 212, 81, 0.78)' : 'rgba(56, 189, 248, 0.52)'
      ctx.beginPath()
      ctx.moveTo(0, -p.size * 0.72)
      ctx.lineTo(p.size * 0.48, 0)
      ctx.lineTo(0, p.size * 0.72)
      ctx.lineTo(-p.size * 0.48, 0)
      ctx.closePath()
      ctx.fill()
    } else if (p.isAccent) {
      ctx.font = '700 10px "M PLUS Rounded 1c", sans-serif'
      ctx.fillStyle = 'rgba(225, 29, 72, 0.36)'
      ctx.fillText(p.label, 0, 0)
    } else {
      ctx.fillStyle = 'rgba(251, 113, 133, 0.4)'
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  for (let i = trailPoints.length - 1; i >= 0; i--) {
    const pt = trailPoints[i]
    if (!pt) continue
    pt.age -= 0.04
    if (pt.age <= 0) trailPoints.splice(i, 1)
  }

  if (trailPoints.length > 1) {
    ctx.lineCap = 'round'
    for (let i = 1; i < trailPoints.length; i++) {
      const p0 = trailPoints[i - 1]!
      const p1 = trailPoints[i]!
      const boundaryNorm = (geo.topX + (geo.bottomX - geo.topX) * p1.y) / 100
      const inRo = p1.x >= boundaryNorm

      ctx.strokeStyle = inRo
        ? `rgba(56, 189, 248, ${(p1.age * 0.45).toFixed(3)})`
        : `rgba(225, 29, 72, ${(p1.age * 0.36).toFixed(3)})`
      ctx.lineWidth = Math.max(1.2, p1.age * 6.5)
      ctx.beginPath()
      ctx.moveTo(p0.x * w, p0.y * h)
      ctx.lineTo(p1.x * w, p1.y * h)
      ctx.stroke()

      if (inRo && i % 4 === 0 && p1.age > 0.35) {
        ctx.save()
        ctx.translate(p1.x * w, p1.y * h)
        ctx.fillStyle = `rgba(255, 212, 81, ${(p1.age * 0.8).toFixed(3)})`
        drawFourPointStar(ctx, 4.5 * p1.age)
        ctx.fill()
        ctx.restore()
      }
    }
  }

  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i]
    if (!rp) continue
    rp.progress += 0.025
    if (rp.progress >= 1) {
      ripples.splice(i, 1)
      continue
    }
    const alpha = 1 - rp.progress
    const radius = 14 + rp.progress * 110
    ctx.save()
    ctx.translate(rp.x * w, rp.y * h)
    if (rp.side === 'tech') {
      ctx.strokeStyle = `rgba(225, 29, 72, ${(alpha * 0.45).toFixed(3)})`
      ctx.lineWidth = 2.2 * alpha
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      ctx.rotate(rp.progress * 1.4)
      ctx.strokeStyle = `rgba(56, 189, 248, ${(alpha * 0.5).toFixed(3)})`
      ctx.lineWidth = 1.8 * alpha
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = `rgba(255, 212, 81, ${(alpha * 0.65).toFixed(3)})`
      ctx.lineWidth = 1.4
      const sideLen = radius * 0.72
      ctx.strokeRect(-sideLen, -sideLen, sideLen * 2, sideLen * 2)
      ctx.rotate(Math.PI / 4)
      ctx.strokeRect(-sideLen, -sideLen, sideLen * 2, sideLen * 2)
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
    const px = (pointer.value.x - 0.5) * -1.8
    const py = (pointer.value.y - 0.5) * -1.2
    const dragCamX = isDragging.value ? (currentRatio.value - 0.5) * 4.2 : 0
    const dragScale = isDragging.value ? 1.03 + Math.abs(currentRatio.value - 0.5) * 0.06 : 1.02
    const lerp = 0.14
    camState.value = {
      scale: camState.value.scale + (dragScale - camState.value.scale) * lerp,
      x: camState.value.x + (dragCamX + px - camState.value.x) * lerp,
      y: camState.value.y + (py - camState.value.y) * lerp,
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

onMounted(() => {
  window.addEventListener('pointerup', onGlobalPointerUp)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  scheduleIdleBanter(6000)
  if (!isReducedMotion.value) {
    ensureLoopRunning()
  }
})

onBeforeUnmount(() => {
  audio.dispose()
  clearIdleBanterTimer()
  if (enterNavTimer !== null) {
    clearTimeout(enterNavTimer)
    enterNavTimer = null
  }
  if (rafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointerup', onGlobalPointerUp)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
})
</script>

<style scoped lang="scss">
.portal-stage {
  position: relative;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background: #fff8f2;
  color: #2b2528;
  user-select: none;
  font-family: 'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif;

  &.is-dragging {
    cursor: ew-resize;
  }
}

/* ===== 1. 全面2世界背景 ===== */
.hub-camera {
  position: absolute;
  inset: -2%;
  will-change: transform;
}

.world-layer {
  position: absolute;
  inset: 0;
  transition: filter 0.36s ease, transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);

  &.is-active {
    filter: brightness(1.03) saturate(1.05);
    transform: scale(1.022);
  }

  &.is-dimmed {
    filter: brightness(0.84) saturate(0.86);
  }
}

.world-visual {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;

  &--tech {
    object-position: 34% 24%;
  }

  &--ro {
    object-position: 74% 34%;
  }
}

.world-sayagata {
  position: absolute;
  inset: 0;
  opacity: 0.14;
  background-image:
    radial-gradient(rgba(225, 29, 72, 0.16) 1px, transparent 1px),
    radial-gradient(rgba(255, 212, 81, 0.18) 1px, transparent 1px);
  background-size: 26px 26px;
  background-position: 0 0, 13px 13px;
  pointer-events: none;
}

.world-wash {
  position: absolute;
  inset: 0;
  pointer-events: none;

  &--tech {
    background: linear-gradient(
      180deg,
      rgba(255, 248, 244, 0.14) 0%,
      rgba(255, 248, 244, 0.04) 55%,
      rgba(43, 24, 30, 0.32) 100%
    );
  }

  &--ro {
    background: linear-gradient(
      180deg,
      rgba(15, 23, 42, 0.16) 0%,
      rgba(15, 23, 42, 0.08) 55%,
      rgba(15, 23, 42, 0.44) 100%
    );
  }
}

.world-halo-ring {
  position: absolute;
  top: 50%;
  right: 6%;
  width: min(52vw, 540px);
  height: auto;
  color: rgba(56, 189, 248, 0.3);
  transform: translateY(-52%);
  pointer-events: none;
  animation: haloSpin 44s linear infinite;

  &__gold {
    color: rgba(255, 212, 81, 0.38);
  }
}

@keyframes haloSpin {
  from { transform: translateY(-52%) rotate(0deg); }
  to { transform: translateY(-52%) rotate(360deg); }
}

/* ===== 2. Canvas ===== */
.hub-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 4;
}

/* ===== 3. 斜めスラッシュ境界 & バトンハンドル ===== */
.hub-slash-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 6;
}

.hub-baton-handle {
  position: absolute;
  top: 46%;
  transform: translate(-50%, -50%);
  z-index: 12;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 9999px;
  border: 2px solid rgba(255, 255, 255, 0.96);
  background: linear-gradient(135deg, #e11d48, #f59e0b 50%, #0284c7);
  color: #fff;
  font-weight: 900;
  font-size: 0.96rem;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 26px rgba(43, 37, 40, 0.26);
  cursor: ew-resize;
  touch-action: none;
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.22s ease;

  &::after {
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
      0 0 0 10px rgba(255, 212, 81, 0.3),
      0 16px 36px rgba(43, 37, 40, 0.34);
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
  padding: 0.22rem 0.68rem;
  border-radius: 999px;
  background: rgba(24, 19, 26, 0.8);
  color: #fff8ee;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  pointer-events: none;
}

@keyframes batonPulseRing {
  0% { opacity: 0.78; transform: scale(0.92); }
  100% { opacity: 0; transform: scale(1.45); }
}

/* ===== 4. 上部ミニマルヘッダー ===== */
.portal-topbar {
  position: absolute;
  top: calc(0.85rem + env(safe-area-inset-top, 0px));
  left: clamp(0.85rem, 2.4vw, 1.65rem);
  right: clamp(0.85rem, 2.4vw, 1.65rem);
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  pointer-events: none;
}

.portal-logo {
  margin: 0;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  padding: 0.32rem 0.78rem;
  border-radius: 999px;
  background: rgba(255, 252, 249, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 22px rgba(43, 37, 40, 0.14);

  &__img {
    display: block;
    height: 26px;
    width: auto;
  }
}

.portal-controls {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  pointer-events: auto;
}

.portal-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  padding: 0.36rem 0.74rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  background: rgba(255, 252, 249, 0.86);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #3f3539;
  font-size: 0.72rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(43, 37, 40, 0.12);
  transition: transform 0.2s ease, background-color 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    background: rgba(255, 255, 255, 0.96);
  }

  &.is-on {
    background: rgba(225, 29, 72, 0.92);
    border-color: rgba(255, 241, 242, 0.9);
    color: #fff;
  }

  &:focus-visible {
    outline: 2.5px solid #ffd451;
    outline-offset: 2px;
  }
}

/* ===== 5. 前面レイヤー（背景本人からの直接吹き出し ＋ 1クリック入口） ===== */
.portal-foreground {
  position: absolute;
  inset: 0;
  z-index: 15;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: clamp(1rem, 2.6vh, 1.8rem);
  padding:
    calc(4.6rem + env(safe-area-inset-top, 0px))
    clamp(1rem, 3.6vw, 3.2rem)
    calc(1.6rem + env(safe-area-inset-bottom, 0px));
  pointer-events: none;
}

.speech-stage {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: clamp(1rem, 4vw, 4rem);
  width: min(100%, 72rem);
  pointer-events: none;
}

.direct-speech {
  position: relative;
  pointer-events: auto;
  width: min(22rem, 40vw);
  padding: 0.78rem 1.05rem 0.84rem;
  border-radius: 1.15rem;
  text-align: left;
  cursor: pointer;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  transition:
    transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.28s ease,
    opacity 0.25s ease;

  /* 背景の本人の顔の方へ向くコミックしっぽ */
  &::before {
    content: '';
    position: absolute;
    top: -10px;
    width: 18px;
    height: 18px;
    transform: rotate(45deg);
    border-radius: 3px 0 0 0;
  }

  &--mesa {
    background: rgba(255, 251, 247, 0.94);
    border: 1.5px solid rgba(225, 29, 72, 0.32);
    color: #2b2226;
    box-shadow: 0 14px 32px rgba(43, 24, 30, 0.18);

    &::before {
      left: 2.2rem;
      background: rgba(255, 251, 247, 0.96);
      border-top: 1.5px solid rgba(225, 29, 72, 0.32);
      border-left: 1.5px solid rgba(225, 29, 72, 0.32);
    }
  }

  &--cd {
    background: rgba(15, 23, 42, 0.84);
    border: 1.5px solid rgba(56, 189, 248, 0.42);
    color: #f8fafc;
    box-shadow: 0 14px 34px rgba(2, 6, 23, 0.36);

    &::before {
      right: 2.2rem;
      background: rgba(15, 23, 42, 0.88);
      border-top: 1.5px solid rgba(56, 189, 248, 0.42);
      border-left: 1.5px solid rgba(56, 189, 248, 0.42);
    }
  }

  &.is-lead {
    transform: translateY(-5px) scale(1.03);
  }

  &:hover {
    transform: translateY(-6px) scale(1.03);
  }

  &:focus-visible {
    outline: 2.5px solid #ffd451;
    outline-offset: 3px;
  }

  &__speaker {
    display: inline-block;
    margin-bottom: 0.22rem;
    font-size: 0.7rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    color: #be123c;

    &--cd {
      color: #7dd3fc;
    }
  }

  &__line {
    margin: 0;
    font-size: 0.86rem;
    font-weight: 700;
    line-height: 1.52;
    text-wrap: pretty;
    animation: speechLinePop 0.24s ease both;
  }

  &.is-reply &__line {
    animation-delay: 0.13s;
  }

  &__emote {
    position: absolute;
    top: -13px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 26px;
    height: 26px;
    padding: 0 6px;
    border-radius: 999px;
    color: #fff;
    font-size: 0.82rem;
    font-weight: 900;
    line-height: 1;
    animation: emoteBurst 0.48s cubic-bezier(0.34, 1.56, 0.64, 1) both;

    &--mesa {
      right: -10px;
      background: linear-gradient(135deg, #be123c, #f43f5e);
      box-shadow: 0 6px 14px rgba(225, 29, 72, 0.42);
    }

    &--cd {
      left: -10px;
      background: linear-gradient(135deg, #0284c7, #38bdf8);
      box-shadow: 0 6px 14px rgba(56, 189, 248, 0.46);
    }
  }

  &.is-motion-hop {
    animation: speechHop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  &.is-motion-bounce {
    animation: speechBounce 0.48s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  &.is-motion-shake {
    animation: speechShake 0.4s ease;
  }
}

@keyframes speechLinePop {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes emoteBurst {
  0% { opacity: 0; transform: scale(0.35) translateY(8px); }
  70% { opacity: 1; transform: scale(1.18) translateY(-2px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

@keyframes speechHop {
  0%, 100% { transform: translateY(0); }
  45% { transform: translateY(-9px); }
}

@keyframes speechBounce {
  0%, 100% { transform: scale(1); }
  40% { transform: translateY(-7px) scale(1.04); }
  75% { transform: translateY(1px) scale(0.99); }
}

@keyframes speechShake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  55% { transform: translateX(5px); }
  80% { transform: translateX(-3px); }
}

/* ===== 左右 1 クリック直通入口ボタン ===== */
.portal-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 22rem));
  justify-content: space-between;
  gap: clamp(1rem, 4vw, 4rem);
  width: min(100%, 72rem);
  pointer-events: none;
}

.portal-enter {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  padding: 0.95rem 1.2rem 0.95rem 1.35rem;
  border-radius: 1.25rem;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  color: #fff;
  text-decoration: none;
  box-shadow: 0 18px 40px rgba(24, 16, 22, 0.28);
  transition:
    transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.28s ease,
    filter 0.22s ease;

  &--tech {
    background: linear-gradient(135deg, rgba(159, 18, 57, 0.95) 0%, rgba(225, 29, 72, 0.94) 55%, rgba(244, 63, 94, 0.92) 100%);
    box-shadow: 0 18px 40px rgba(190, 18, 60, 0.36);
  }

  &--ro {
    background: linear-gradient(135deg, rgba(7, 89, 133, 0.95) 0%, rgba(2, 132, 199, 0.94) 55%, rgba(14, 165, 233, 0.92) 100%);
    box-shadow: 0 18px 40px rgba(2, 132, 199, 0.38);
  }

  &:hover,
  &.is-active {
    transform: translateY(-4px) scale(1.02);
    filter: brightness(1.06);

    .portal-enter__arrow {
      transform: translateX(4px);
    }
  }

  &:focus-visible {
    outline: 3px solid #ffd451;
    outline-offset: 3px;
  }

  &__copy {
    display: flex;
    flex-direction: column;
    gap: 0.14rem;
    min-width: 0;
  }

  &__kicker {
    font-size: 0.64rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    opacity: 0.88;
  }

  &__title {
    font-size: clamp(1.05rem, 1.6vw, 1.24rem);
    font-weight: 900;
    line-height: 1.2;
    letter-spacing: 0.02em;
  }

  &__sub {
    font-size: 0.74rem;
    font-weight: 600;
    opacity: 0.92;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__arrow {
    flex-shrink: 0;
    width: 2.35rem;
    height: 2.35rem;
    border-radius: 999px;
    display: grid;
    place-items: center;
    background: rgba(255, 255, 255, 0.2);
    transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
}

/* ===== モバイル最適化 ===== */
@media (max-width: 768px) {
  .portal-topbar {
    top: calc(0.65rem + env(safe-area-inset-top, 0px));
  }

  .portal-logo {
    padding: 0.26rem 0.62rem;

    &__img {
      height: 22px;
    }
  }

  .portal-pill {
    padding: 0.3rem 0.58rem;
    font-size: 0.66rem;
  }

  .hub-baton-handle {
    top: 34%;
    width: 2.3rem;
    height: 2.3rem;
    font-size: 0.85rem;
  }

  .portal-foreground {
    gap: 0.72rem;
    padding:
      calc(3.8rem + env(safe-area-inset-top, 0px))
      0.85rem
      calc(1rem + env(safe-area-inset-bottom, 0px));
  }

  .speech-stage {
    flex-direction: column;
    align-items: stretch;
    gap: 0.55rem;
  }

  .direct-speech {
    width: 100%;
    padding: 0.6rem 0.85rem 0.66rem;

    &__line {
      font-size: 0.78rem;
      line-height: 1.45;
    }
  }

  .portal-actions {
    grid-template-columns: 1fr;
    gap: 0.6rem;
  }

  .portal-enter {
    padding: 0.76rem 0.95rem 0.76rem 1.05rem;
    border-radius: 1rem;

    &__title {
      font-size: 1rem;
    }

    &__sub {
      font-size: 0.7rem;
    }

    &__arrow {
      width: 2rem;
      height: 2rem;
    }
  }
}

/* ===== 控えめ演出 ===== */
.portal-stage[data-reduced-motion='true'] {
  .world-halo-ring,
  .hub-baton-handle::after,
  .direct-speech,
  .direct-speech__line,
  .direct-speech__emote {
    animation: none;
  }
}
</style>
