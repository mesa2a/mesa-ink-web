import { describe, expect, it } from 'vitest'
import {
  PORTAL_SCENES,
  clampSplitRatio,
  computeSlashGeometry,
  getNextBatonScene,
  getPortalScene,
  resolvePortalFocus,
  resolveSceneTransition,
  stepSpring,
} from '../../app/utils/portalStage'

describe('portalStage utilities', () => {
  describe('clampSplitRatio', () => {
    it('clamps out-of-range values to [0, 1] and defaults non-finite values to 0.5', () => {
      expect(clampSplitRatio(0)).toBe(0)
      expect(clampSplitRatio(0.5)).toBe(0.5)
      expect(clampSplitRatio(1)).toBe(1)
      expect(clampSplitRatio(-0.4)).toBe(0)
      expect(clampSplitRatio(1.8)).toBe(1)
      expect(clampSplitRatio(Number.NaN)).toBe(0.5)
      expect(clampSplitRatio(Number.POSITIVE_INFINITY)).toBe(0.5)
    })
  })

  describe('computeSlashGeometry', () => {
    it('computes right-edge polygon when ratio is 0 (IT full open)', () => {
      const geo = computeSlashGeometry(0, 7)
      expect(geo.topX).toBe(100)
      expect(geo.bottomX).toBe(100)
      expect(geo.midX).toBe(100)
      expect(geo.clipPath).toBe('polygon(100.00% 0%, 100% 0%, 100% 100%, 100.00% 100%)')
    })

    it('computes balanced diagonal slash polygon when ratio is 0.5', () => {
      const geo = computeSlashGeometry(0.5, 7)
      expect(geo.topX).toBe(57)
      expect(geo.bottomX).toBe(43)
      expect(geo.midX).toBe(50)
      expect(geo.clipPath).toBe('polygon(57.00% 0%, 100% 0%, 100% 100%, 43.00% 100%)')
    })

    it('computes full-screen polygon when ratio is 1 (RO full open)', () => {
      const geo = computeSlashGeometry(1, 7)
      expect(geo.topX).toBe(0)
      expect(geo.bottomX).toBe(0)
      expect(geo.midX).toBe(0)
      expect(geo.clipPath).toBe('polygon(0.00% 0%, 100% 0%, 100% 100%, 0.00% 100%)')
    })
  })

  describe('resolvePortalFocus', () => {
    it('returns tech, split, or ro based on ratio thresholds', () => {
      expect(resolvePortalFocus(0)).toBe('tech')
      expect(resolvePortalFocus(0.32)).toBe('tech')
      expect(resolvePortalFocus(0.33)).toBe('split')
      expect(resolvePortalFocus(0.5)).toBe('split')
      expect(resolvePortalFocus(0.67)).toBe('split')
      expect(resolvePortalFocus(0.68)).toBe('ro')
      expect(resolvePortalFocus(1)).toBe('ro')
    })
  })

  describe('PORTAL_SCENES, getPortalScene, and getNextBatonScene', () => {
    it('defines original Japanese bookmark labels and accents without numbered index prefixes', () => {
      expect(PORTAL_SCENES.map(s => `${s.id}:${s.label}:${s.accent}`)).toEqual([
        'portal:玄関:rose',
        'tech:IT解説:rose',
        'motion:動き図鑑:honey',
        'ro:らぐなろく:ice',
        'about:案内:rose',
      ])
      expect(getPortalScene('tech')).toMatchObject({ id: 'tech', label: 'IT解説', ratio: 0, accent: 'rose' })
      expect(getPortalScene('ro')).toMatchObject({ id: 'ro', label: 'らぐなろく', ratio: 1, accent: 'ice' })
      expect(getNextBatonScene('tech')).toBe('ro')
      expect(getNextBatonScene('split')).toBe('ro')
      expect(getNextBatonScene('ro')).toBe('tech')
    })
  })

  describe('stepSpring', () => {
    it('advances toward target and settles cleanly', () => {
      let current = 0
      let velocity = 0
      let settled = false

      for (let i = 0; i < 120; i++) {
        const next = stepSpring(current, 1, velocity)
        current = next.value
        velocity = next.velocity
        settled = next.settled
        if (settled) break
      }

      expect(settled).toBe(true)
      expect(current).toBe(1)
      expect(velocity).toBe(0)
    })
  })

  describe('resolveSceneTransition', () => {
    it('resolves directional, bloom, and instant transition names based on target and reducedMotion', () => {
      expect(resolveSceneTransition('portal', 'tech')).toBe('from-right')
      expect(resolveSceneTransition('tech', 'ro')).toBe('from-left')
      expect(resolveSceneTransition('ro', 'tech')).toBe('from-right')
      expect(resolveSceneTransition('tech', 'portal')).toBe('bloom')
      expect(resolveSceneTransition('portal', 'motion')).toBe('bloom')
      expect(resolveSceneTransition('motion', 'about')).toBe('bloom')
      expect(resolveSceneTransition('tech', 'tech')).toBe('instant')
      expect(resolveSceneTransition('portal', 'tech', true)).toBe('instant')
    })
  })
})
