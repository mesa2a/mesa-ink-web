import type { PortalSceneId } from './portalStage'

export interface MinimalAudioContext {
  state?: AudioContextState | string
  currentTime: number
  sampleRate: number
  destination: AudioNode
  resume?: () => Promise<void>
  close?: () => Promise<void>
  createOscillator: () => {
    type: OscillatorType
    frequency: {
      setValueAtTime: (value: number, startTime: number) => void
      exponentialRampToValueAtTime: (value: number, endTime: number) => void
    }
    connect: (destination: any) => void
    start: (when?: number) => void
    stop: (when?: number) => void
  }
  createGain: () => {
    gain: {
      setValueAtTime: (value: number, startTime: number) => void
      exponentialRampToValueAtTime: (value: number, endTime: number) => void
    }
    connect: (destination: any) => void
  }
  createBiquadFilter: () => {
    type: BiquadFilterType
    frequency: { setValueAtTime: (value: number, startTime: number) => void }
    Q: { setValueAtTime: (value: number, startTime: number) => void }
    connect: (destination: any) => void
  }
  createBuffer: (channels: number, length: number, sampleRate: number) => {
    getChannelData: (channel: number) => Float32Array
  }
  createBufferSource: () => {
    buffer: any
    connect: (destination: any) => void
    start: (when?: number) => void
    stop: (when?: number) => void
  }
}

export interface PortalAudioEngine {
  isEnabled: () => boolean
  setEnabled: (next: boolean) => void
  toggle: () => boolean
  playPageFlip: (target: PortalSceneId) => void
  playRipple: (side: 'tech' | 'ro') => void
  playTick: () => void
  playVoiceChime: (character: 'mesa' | 'yui' | 'cd', emotion: string) => void
  dispose: () => void
}

function defaultAudioContextFactory(): MinimalAudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (typeof Ctor !== 'function') return null
  try {
    return new Ctor() as unknown as MinimalAudioContext
  } catch {
    return null
  }
}

/**
 * 外部音声アセット不要の Web Audio 手続き効果音エンジンを生成する。
 * デフォルトは無効（ブラウザ自動再生ポリシー準拠）で、トグル操作後に和紙の紙めくり音や星鈴音を鳴らす。
 */
export function createPortalAudioEngine(
  audioCtxFactory: () => MinimalAudioContext | null = defaultAudioContextFactory
): PortalAudioEngine {
  let enabled = false
  let ctx: MinimalAudioContext | null = null

  function ensureContext(): MinimalAudioContext | null {
    if (!enabled) return null
    if (!ctx) {
      ctx = audioCtxFactory()
    }
    if (!ctx) return null
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(() => {})
    }
    return ctx
  }

  function playTone(
    audio: MinimalAudioContext,
    freq: number,
    delaySec: number,
    durationSec: number,
    type: OscillatorType,
    peakGain: number
  ) {
    const start = audio.currentTime + delaySec
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, start)
    osc.frequency.exponentialRampToValueAtTime(freq * 1.015, start + durationSec)

    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec)

    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(start)
    osc.stop(start + durationSec + 0.02)
  }

  function playPaperRustle(audio: MinimalAudioContext, centerFreq: number) {
    const duration = 0.11
    const length = Math.max(256, Math.floor(audio.sampleRate * duration))
    const buffer = audio.createBuffer(1, length, audio.sampleRate)
    const channel = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      const env = Math.sin((Math.PI * i) / length)
      channel[i] = (Math.random() * 2 - 1) * env * 0.45
    }

    const src = audio.createBufferSource()
    src.buffer = buffer
    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(centerFreq, audio.currentTime)
    filter.Q.setValueAtTime(1.4, audio.currentTime)

    const gain = audio.createGain()
    gain.gain.setValueAtTime(0.045, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration)

    src.connect(filter)
    filter.connect(gain)
    gain.connect(audio.destination)
    src.start(audio.currentTime)
    src.stop(audio.currentTime + duration + 0.01)
  }

  function playPageFlip(target: PortalSceneId) {
    try {
      const audio = ensureContext()
      if (!audio) return
      const rustleFreq = target === 'tech' ? 1450 : target === 'ro' ? 2150 : 1750
      playPaperRustle(audio, rustleFreq)

      if (target === 'tech') {
        playTone(audio, 587.33, 0.01, 0.22, 'triangle', 0.055)
        playTone(audio, 880.0, 0.06, 0.26, 'sine', 0.04)
      } else if (target === 'ro') {
        playTone(audio, 783.99, 0.01, 0.24, 'sine', 0.045)
        playTone(audio, 987.77, 0.055, 0.24, 'sine', 0.04)
        playTone(audio, 1174.66, 0.1, 0.3, 'sine', 0.035)
      } else {
        playTone(audio, 659.25, 0.01, 0.2, 'triangle', 0.04)
        playTone(audio, 987.77, 0.06, 0.24, 'sine', 0.035)
      }
    } catch {
      // AudioContext 非対応・制限環境では無音で継続
    }
  }

  function playRipple(side: 'tech' | 'ro') {
    try {
      const audio = ensureContext()
      if (!audio) return
      if (side === 'tech') {
        playTone(audio, 880.0, 0, 0.18, 'sine', 0.035)
        playTone(audio, 1318.51, 0.04, 0.22, 'sine', 0.025)
      } else {
        playTone(audio, 987.77, 0, 0.18, 'sine', 0.035)
        playTone(audio, 1479.98, 0.045, 0.24, 'sine', 0.028)
      }
    } catch {
      // 無視
    }
  }

  function playTick() {
    try {
      const audio = ensureContext()
      if (!audio) return
      playTone(audio, 840, 0, 0.04, 'triangle', 0.022)
    } catch {
      // 無視
    }
  }

  function playVoiceChime(character: 'mesa' | 'yui' | 'cd', emotion: string) {
    try {
      const audio = ensureContext()
      if (!audio) return
      const isAlert = emotion === 'panic' || emotion === 'surprised' || emotion === 'angry'
      if (character === 'cd') {
        if (isAlert) {
          playTone(audio, 740, 0, 0.09, 'triangle', 0.032)
          playTone(audio, 987.77, 0.055, 0.12, 'sine', 0.03)
        } else {
          playTone(audio, 783.99, 0, 0.12, 'sine', 0.03)
          playTone(audio, 1174.66, 0.06, 0.18, 'sine', 0.026)
        }
      } else if (character === 'yui') {
        if (isAlert) {
          playTone(audio, 659.25, 0, 0.08, 'triangle', 0.032)
          playTone(audio, 523.25, 0.05, 0.08, 'triangle', 0.028)
          playTone(audio, 783.99, 0.1, 0.12, 'sine', 0.026)
        } else {
          playTone(audio, 659.25, 0, 0.11, 'triangle', 0.03)
          playTone(audio, 880, 0.05, 0.15, 'sine', 0.026)
        }
      } else {
        // mesa: 澄んだ和風ペンタトニックの鈴音
        if (isAlert) {
          playTone(audio, 587.33, 0, 0.08, 'triangle', 0.035)
          playTone(audio, 880, 0.055, 0.1, 'triangle', 0.03)
        } else {
          playTone(audio, 587.33, 0, 0.12, 'triangle', 0.032)
          playTone(audio, 880, 0.055, 0.18, 'sine', 0.028)
        }
      }
    } catch {
      // AudioContext 非対応環境では無音で継続
    }
  }

  function setEnabled(next: boolean) {
    enabled = Boolean(next)
    if (enabled) {
      ensureContext()
    }
  }

  function toggle(): boolean {
    setEnabled(!enabled)
    return enabled
  }

  function dispose() {
    if (ctx && typeof ctx.close === 'function') {
      ctx.close().catch(() => {})
    }
    ctx = null
  }

  return {
    isEnabled: () => enabled,
    setEnabled,
    toggle,
    playPageFlip,
    playRipple,
    playTick,
    playVoiceChime,
    dispose,
  }
}
