import { describe, expect, it, vi } from 'vitest'
import { createPortalAudioEngine, type MinimalAudioContext } from '../../app/utils/portalAudio'

function createMockAudioContext() {
  const createdOscillators: Array<{ frequency: { setValueAtTime: ReturnType<typeof vi.fn>; exponentialRampToValueAtTime: ReturnType<typeof vi.fn> }; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; connect: ReturnType<typeof vi.fn> }> = []
  const createdGains: Array<{ gain: { setValueAtTime: ReturnType<typeof vi.fn>; exponentialRampToValueAtTime: ReturnType<typeof vi.fn> }; connect: ReturnType<typeof vi.fn> }> = []
  const createdBuffers: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; connect: ReturnType<typeof vi.fn> }> = []

  const mockCtx: MinimalAudioContext & {
    close: ReturnType<typeof vi.fn>
    resume: ReturnType<typeof vi.fn>
  } = {
    state: 'running',
    currentTime: 0,
    sampleRate: 44100,
    destination: {} as AudioNode,
    resume: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockResolvedValue(undefined),
    createOscillator: vi.fn(() => {
      const osc = {
        type: 'sine' as OscillatorType,
        frequency: {
          setValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      }
      createdOscillators.push(osc)
      return osc
    }),
    createGain: vi.fn(() => {
      const gain = {
        gain: {
          setValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      }
      createdGains.push(gain)
      return gain
    }),
    createBiquadFilter: vi.fn(() => ({
      type: 'bandpass' as BiquadFilterType,
      frequency: { setValueAtTime: vi.fn() },
      Q: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
    })),
    createBuffer: vi.fn((_channels: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    })),
    createBufferSource: vi.fn(() => {
      const src = {
        buffer: null,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      }
      createdBuffers.push(src)
      return src
    }),
  }

  return { mockCtx, createdOscillators, createdGains, createdBuffers }
}

describe('portalAudio utilities', () => {
  it('starts muted by default and toggles enabled state safely even without AudioContext', () => {
    const engine = createPortalAudioEngine(() => null)
    expect(engine.isEnabled()).toBe(false)

    expect(engine.toggle()).toBe(true)
    expect(engine.isEnabled()).toBe(true)

    expect(() => engine.playPageFlip('tech')).not.toThrow()
    expect(() => engine.playPageFlip('ro')).not.toThrow()
    expect(() => engine.playRipple('tech')).not.toThrow()
    expect(() => engine.playTick()).not.toThrow()

    engine.setEnabled(false)
    expect(engine.isEnabled()).toBe(false)
    expect(() => engine.dispose()).not.toThrow()
  })

  it('synthesizes nodes only while enabled and closes AudioContext on dispose', () => {
    const { mockCtx, createdOscillators, createdBuffers } = createMockAudioContext()
    const factory = vi.fn(() => mockCtx)
    const engine = createPortalAudioEngine(factory)

    // ミュート時はノード生成しない
    engine.playPageFlip('tech')
    engine.playRipple('ro')
    expect(factory).not.toHaveBeenCalled()
    expect(createdOscillators).toHaveLength(0)

    // 有効化後はページめくり音・波紋音を生成する
    engine.setEnabled(true)
    engine.playPageFlip('tech')
    expect(createdBuffers.length).toBeGreaterThanOrEqual(1)
    expect(createdOscillators.length).toBeGreaterThanOrEqual(2)

    const beforeRo = createdOscillators.length
    engine.playPageFlip('ro')
    expect(createdOscillators.length).toBeGreaterThan(beforeRo)

    const beforeRipple = createdOscillators.length
    engine.playRipple('ro')
    expect(createdOscillators.length).toBeGreaterThan(beforeRipple)

    const beforeChime = createdOscillators.length
    engine.playVoiceChime('mesa', 'happy')
    expect(createdOscillators.length).toBeGreaterThan(beforeChime)

    const beforePanicChime = createdOscillators.length
    engine.playVoiceChime('cd', 'panic')
    expect(createdOscillators.length).toBeGreaterThan(beforePanicChime)

    engine.dispose()
    expect(mockCtx.close).toHaveBeenCalledTimes(1)
  })

  it('does not throw or synthesize voice chimes while muted or without AudioContext', () => {
    const { mockCtx, createdOscillators } = createMockAudioContext()
    const engine = createPortalAudioEngine(() => mockCtx)
    engine.playVoiceChime('mesa', 'excited')
    engine.playVoiceChime('yui', 'panic')
    expect(createdOscillators).toHaveLength(0)

    const nullEngine = createPortalAudioEngine(() => null)
    nullEngine.setEnabled(true)
    expect(() => nullEngine.playVoiceChime('cd', 'happy')).not.toThrow()
  })
})
