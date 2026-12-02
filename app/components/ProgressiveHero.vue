<template>
  <div ref="hero" class="progressive-hero">
    <img ref="poster" src="/top-hero-desk-poster.webp" alt="" width="1600" height="686"
      loading="eager" fetchpriority="high" decoding="async" @load="scheduleVideo" />
    <video v-if="source" ref="video" :src="source" class="hero-video" :class="{ visible: playingFrame }"
      muted loop playsinline preload="auto" aria-hidden="true" @canplay="startPlayback"
      @playing="onPlaying" @pause="paused = true" @error="onError" />
    <button v-if="!failed" type="button" class="hero-playback" @click="togglePlayback"
      :aria-label="paused ? '背景動画を再生' : '背景動画を一時停止'"
      :title="paused ? '背景動画を再生' : '背景動画を一時停止'">
      <Play v-if="paused" :size="16" aria-hidden="true" />
      <Pause v-else :size="16" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Play, Pause } from 'lucide-vue-next'
const poster = ref(null)
const hero = ref(null)
const video = ref(null)
const source = ref('')
const playingFrame = ref(false)
const paused = ref(true)
const failed = ref(false)
let mounted = false
let timer
let motion
let visibilityObserver
let inView = true
let wantsPlayback = false
const canPlay = () => mounted && inView && !document.hidden && wantsPlayback
const loadVideo = () => { source.value = '/top-hero-desk.mp4' }
const scheduleVideo = () => {
  if (!mounted || source.value || timer || motion.matches || navigator.connection?.saveData) return
  // Give the priority image a chance to paint before requesting the video.
  timer = window.setTimeout(() => { timer = undefined; wantsPlayback = true; loadVideo() }, 200)
}
const startPlayback = async () => {
  if (!canPlay() || !video.value) return
  video.value.muted = true
  try { await video.value.play() } catch (error) {
    // A visibility pause can interrupt a pending play request without cancelling user intent.
    if (canPlay() && error?.name !== 'AbortError') {
      paused.value = true
      wantsPlayback = false
    }
  }
}
const onPlaying = () => {
  if (!canPlay()) { video.value?.pause(); return }
  playingFrame.value = true
  paused.value = false
}
const syncVisibility = () => {
  if (canPlay()) startPlayback()
  else video.value?.pause()
}
const togglePlayback = () => {
  window.clearTimeout(timer)
  timer = undefined
  if (!paused.value) {
    wantsPlayback = false
    video.value?.pause()
  } else {
    wantsPlayback = true
    if (!source.value) loadVideo()
    else startPlayback()
  }
}
const onError = () => { failed.value = true; playingFrame.value = false; wantsPlayback = false; source.value = '' }
const onMotionChange = () => {
  if (motion.matches) {
    window.clearTimeout(timer)
    timer = undefined
    wantsPlayback = false
    video.value?.pause()
  } else scheduleVideo()
}
onMounted(() => {
  mounted = true
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', onMotionChange)
  visibilityObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    syncVisibility()
  }, { threshold: 0 })
  visibilityObserver.observe(hero.value)
  document.addEventListener('visibilitychange', syncVisibility)
  if (poster.value?.complete) scheduleVideo()
})
onBeforeUnmount(() => {
  mounted = false
  window.clearTimeout(timer)
  motion?.removeEventListener('change', onMotionChange)
  visibilityObserver?.disconnect()
  document.removeEventListener('visibilitychange', syncVisibility)
  video.value?.pause()
})
</script>

<style scoped>
.progressive-hero { isolation: isolate; }
img { display: block; width: 100%; height: 100%; object-fit: cover; }
.hero-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 350ms ease; pointer-events: none; }
.hero-video.visible { opacity: 1; }
.hero-playback { position: absolute; right: .5rem; bottom: .5rem; z-index: 2; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: #6b4549; cursor: pointer; }
.hero-playback::before { content: ''; position: absolute; inset: 7px; z-index: -1; border-radius: 50%; background: #fff8eed9; }
.hero-playback:hover::before { background: #fff8ee; }
.hero-playback:focus-visible { outline: 2px solid #9f4560; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .hero-video { transition: none; } }
</style>
