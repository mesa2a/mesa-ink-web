<template>
  <Teleport to="body">
    <!-- モバイル用オーバーレイ -->
    <div v-if="monster" class="mm-floating-overlay" aria-hidden="true" @click="closePanel" />
    <div
      v-if="monster"
      ref="panelRef"
      class="mm-floating"
      role="dialog"
      :aria-modal="isMobile ? 'true' : undefined"
      :aria-labelledby="titleId"
      tabindex="-1"
      :style="{ left: `${pos.x}px`, top: `${pos.y}px`, width: `${size.w}px`, height: `${size.h}px` }"
      @keydown.esc.prevent.stop="closePanel"
      @keydown.tab="trapPanelFocus"
    >
      <!-- ドラッグハンドル + 閉じるボタン -->
      <div
        class="mm-floating-header"
        @mousedown="startDrag"
        @touchstart.passive="startDrag"
      >
        <span :id="titleId" class="mm-floating-handle">{{ monster.jname }}</span>
        <button
          type="button"
          class="mm-floating-close"
          aria-label="閉じる"
          @click="closePanel"
        >
          &times;
        </button>
      </div>
      <div class="mm-floating-body">
        <MonsterMapCard :monster="monster" :is-fav="isFav" :hit-rate="hitRate" :flee-rate="fleeRate" :max-mobs95="maxMobs95" @toggle-favorite="$emit('toggleFavorite', $event)" @filter-by-map="$emit('filterByMap', $event)" />
      </div>
      <!-- フッター: リサイズハンドル -->
      <div class="mm-floating-footer">
        <div
          class="mm-floating-resize"
          @mousedown.stop="startResize"
          @touchstart.stop.passive="startResize"
        />
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, reactive, ref, useId, watch } from 'vue'
import type { MonsterEntry } from '~/data/monster-map/types'

const props = defineProps<{
  monster: MonsterEntry | null
  isFav?: boolean
  hitRate?: number
  fleeRate?: number
  maxMobs95?: number
}>()

const emit = defineEmits<{
  close: []
  toggleFavorite: [name: string]
  filterByMap: [mapName: string]
}>()

const panelRef = ref<HTMLElement | null>(null)
const titleId = useId()
const isMobile = ref(false)
let mobileMedia: MediaQueryList | null = null
let syncMobile: (() => void) | null = null
let returnFocusEl: HTMLElement | null = null
let previousBodyOverflow: string | null = null

// 位置
const pos = reactive({ x: 100, y: 100 })
const dragging = ref(false)
const dragOffset = reactive({ x: 0, y: 0 })

// サイズ
const DEFAULT_W = 480
const DEFAULT_H = 600
const INITIAL_RIGHT_GAP = 40
const size = reactive({ w: DEFAULT_W, h: DEFAULT_H })
const resizing = ref(false)
const resizeStart = reactive({ x: 0, y: 0, w: 0, h: 0 })
let interactionFrame = 0
let pendingPointer: { mode: 'drag' | 'resize'; clientX: number; clientY: number } | null = null

const MIN_W = 280
const MIN_H = 200
const VIEWPORT_GAP = 12

onMounted(() => {
  if (typeof window !== 'undefined') {
    pos.x = Math.max(window.innerWidth - size.w - INITIAL_RIGHT_GAP, 20)
    pos.y = 100
    mobileMedia = window.matchMedia('(max-width: 768px)')
    syncMobile = () => {
      isMobile.value = mobileMedia?.matches ?? false
      if (!isMobile.value) clampPanelToViewport()
    }
    syncMobile()
    mobileMedia.addEventListener('change', syncMobile)
    window.addEventListener('resize', clampPanelToViewport)
    window.addEventListener('keydown', onWindowKeydown)
    clampPanelToViewport()
  }
})

watch(() => props.monster, async (monster, previousMonster) => {
  if (!import.meta.client) return
  if (monster) {
    if (!previousMonster) returnFocusEl = document.activeElement as HTMLElement | null
    await nextTick()
    if (!previousMonster) panelRef.value?.focus({ preventScroll: true })
  } else if (previousMonster) {
    returnFocusEl?.focus?.({ preventScroll: true })
    returnFocusEl = null
  }
}, { immediate: true })

watch([() => props.monster, isMobile], syncBodyScroll, { immediate: true })

function closePanel() {
  emit('close')
}

function onWindowKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.monster) closePanel()
}

function trapPanelFocus(event: KeyboardEvent) {
  if (!isMobile.value || !panelRef.value) return
  const focusable = panelRef.value.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )
  if (focusable.length === 0) {
    event.preventDefault()
    panelRef.value.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first && last) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last && first) {
    event.preventDefault()
    first.focus()
  }
}

function syncBodyScroll() {
  if (!import.meta.client) return
  const shouldLock = Boolean(props.monster && isMobile.value)

  if (shouldLock && previousBodyOverflow === null) {
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  } else if (!shouldLock && previousBodyOverflow !== null) {
    document.body.style.overflow = previousBodyOverflow
    previousBodyOverflow = null
  }
}

function clampPanelToViewport() {
  if (!import.meta.client || isMobile.value) return

  size.w = Math.min(size.w, Math.max(MIN_W, window.innerWidth - VIEWPORT_GAP * 2))
  size.h = Math.min(size.h, Math.max(MIN_H, window.innerHeight - VIEWPORT_GAP * 2))
  pos.x = Math.min(
    Math.max(VIEWPORT_GAP, pos.x),
    Math.max(VIEWPORT_GAP, window.innerWidth - size.w - VIEWPORT_GAP)
  )
  pos.y = Math.min(
    Math.max(VIEWPORT_GAP, pos.y),
    Math.max(VIEWPORT_GAP, window.innerHeight - size.h - VIEWPORT_GAP)
  )
}

// --- ドラッグ ---
function startDrag(e: MouseEvent | TouchEvent) {
  if (isMobile.value) return
  dragging.value = true
  const { clientX, clientY } = getXY(e)
  dragOffset.x = clientX - pos.x
  dragOffset.y = clientY - pos.y
  addListeners(onDrag, stopDrag)
}

function onDrag(e: MouseEvent | TouchEvent) {
  if (!dragging.value) return
  preventDefault(e)
  const { clientX, clientY } = getXY(e)
  schedulePointerUpdate('drag', clientX, clientY)
}

function stopDrag() {
  flushPointerUpdate()
  dragging.value = false
  removeListeners(onDrag, stopDrag)
}

// --- リサイズ ---
function startResize(e: MouseEvent | TouchEvent) {
  if (isMobile.value) return
  resizing.value = true
  const { clientX, clientY } = getXY(e)
  resizeStart.x = clientX
  resizeStart.y = clientY
  resizeStart.w = size.w
  resizeStart.h = size.h
  addListeners(onResize, stopResize)
}

function onResize(e: MouseEvent | TouchEvent) {
  if (!resizing.value) return
  preventDefault(e)
  const { clientX, clientY } = getXY(e)
  schedulePointerUpdate('resize', clientX, clientY)
}

function stopResize() {
  flushPointerUpdate()
  resizing.value = false
  removeListeners(onResize, stopResize)
}

function schedulePointerUpdate(mode: 'drag' | 'resize', clientX: number, clientY: number) {
  pendingPointer = { mode, clientX, clientY }
  if (interactionFrame) return
  interactionFrame = requestAnimationFrame(() => {
    interactionFrame = 0
    flushPointerUpdate()
  })
}

function flushPointerUpdate() {
  const pointer = pendingPointer
  pendingPointer = null
  if (!pointer) return

  if (pointer.mode === 'drag' && dragging.value) {
    pos.x = Math.min(
      Math.max(VIEWPORT_GAP, pointer.clientX - dragOffset.x),
      Math.max(VIEWPORT_GAP, window.innerWidth - size.w - VIEWPORT_GAP)
    )
    pos.y = Math.min(
      Math.max(VIEWPORT_GAP, pointer.clientY - dragOffset.y),
      Math.max(VIEWPORT_GAP, window.innerHeight - size.h - VIEWPORT_GAP)
    )
    return
  }

  if (pointer.mode === 'resize' && resizing.value) {
    const maxWidth = Math.max(MIN_W, window.innerWidth - pos.x - VIEWPORT_GAP)
    const maxHeight = Math.max(MIN_H, window.innerHeight - pos.y - VIEWPORT_GAP)
    size.w = Math.min(maxWidth, Math.max(MIN_W, resizeStart.w + (pointer.clientX - resizeStart.x)))
    size.h = Math.min(maxHeight, Math.max(MIN_H, resizeStart.h + (pointer.clientY - resizeStart.y)))
  }
}

// --- ユーティリティ ---
function getXY(e: MouseEvent | TouchEvent) {
  if ('touches' in e) {
    const touch = e.touches[0] ?? e.changedTouches[0]
    return { clientX: touch?.clientX ?? 0, clientY: touch?.clientY ?? 0 }
  }
  return { clientX: e.clientX, clientY: e.clientY }
}

function preventDefault(e: MouseEvent | TouchEvent) {
  if ('touches' in e) e.preventDefault()
}

function addListeners(move: (e: any) => void, up: () => void) {
  document.addEventListener('mousemove', move)
  document.addEventListener('mouseup', up)
  document.addEventListener('touchmove', move, { passive: false })
  document.addEventListener('touchend', up)
}

function removeListeners(move: (e: any) => void, up: () => void) {
  document.removeEventListener('mousemove', move)
  document.removeEventListener('mouseup', up)
  document.removeEventListener('touchmove', move)
  document.removeEventListener('touchend', up)
}

onUnmounted(() => {
  stopDrag()
  stopResize()
  if (interactionFrame) cancelAnimationFrame(interactionFrame)
  interactionFrame = 0
  pendingPointer = null
  if (mobileMedia && syncMobile) mobileMedia.removeEventListener('change', syncMobile)
  if (import.meta.client) {
    window.removeEventListener('resize', clampPanelToViewport)
    window.removeEventListener('keydown', onWindowKeydown)
  }
  mobileMedia = null
  syncMobile = null
  if (previousBodyOverflow !== null) {
    document.body.style.overflow = previousBodyOverflow
    previousBodyOverflow = null
  }
  returnFocusEl?.focus?.()
})
</script>
