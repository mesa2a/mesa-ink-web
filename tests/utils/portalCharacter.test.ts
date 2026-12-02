import { describe, expect, it } from 'vitest'
import {
  getCardHoverReaction,
  getDefaultReaction,
  getPointerFocusReaction,
  getPokeReaction,
  getStageEventReaction,
  resolvePortalCharacterAsset,
  type PortalCharacterId,
} from '../../app/utils/portalCharacter'

describe('portalCharacter utilities', () => {
  it('resolves valid character image paths and falls back safely for unsupported emotions', () => {
    expect(resolvePortalCharacterAsset('mesa', 'happy')).toBe('/character-icons/mesa_happy.png')
    expect(resolvePortalCharacterAsset('mesa', 'excited')).toBe('/character-icons/mesa_excited.png')
    expect(resolvePortalCharacterAsset('yui', 'panic')).toBe('/character-icons/yui2_panic.png')
    expect(resolvePortalCharacterAsset('cd', 'happy')).toBe('/chara-icon/sticker-bust-display/cd_happy.png')
    // カーディナルは excited / surprised の専用画像を持たないため、近い既存表情へフォールバックする
    expect(resolvePortalCharacterAsset('cd', 'excited')).toBe('/chara-icon/sticker-bust-display/cd_happy.png')
    expect(resolvePortalCharacterAsset('cd', 'surprised')).toBe('/chara-icon/sticker-bust-display/cd_panic.png')
  })

  it('returns scene-appropriate default reactions with consistent character voice', () => {
    const portal = getDefaultReaction('portal')
    const tech = getDefaultReaction('tech')
    const ro = getDefaultReaction('ro')
    const about = getDefaultReaction('about')

    expect(portal.character).toBe('mesa')
    expect(tech.character).toBe('mesa')
    expect(ro.character).toBe('cd')
    expect(about.character).toBe('mesa')

    expect(tech.line.length).toBeGreaterThan(5)
    expect(ro.line.length).toBeGreaterThan(5)
    // メサニアは古語否定「ぬ」を使わないルール
    expect(tech.line).not.toMatch(/ぬ[。！]?$/)
  })

  it('returns pointer-focus reactions for tech and ro sides', () => {
    const techFocus = getPointerFocusReaction('tech')
    const roFocus = getPointerFocusReaction('ro')

    expect(techFocus.character).toBe('mesa')
    expect(techFocus.emotion).toBe('happy')
    expect(roFocus.character).toBe('cd')
    expect(roFocus.emotion).toBe('happy')
  })

  it('returns rich hover reactions for tech cards, Yui cameo on security, and dynamic titles', () => {
    const itTerm = getCardHoverReaction('it-term')
    expect(itTerm.character).toBe('mesa')
    expect(itTerm.emotion).toBe('happy')

    const origin = getCardHoverReaction('name-origin')
    expect(origin.character).toBe('mesa')
    expect(origin.emotion).toBe('excited')

    // セキュリティ事件簿ではIT初心者のユイが慌てて反応する
    const security = getCardHoverReaction('security-incident')
    expect(security.character).toBe('yui')
    expect(security.emotion).toBe('panic')
    expect(security.motion).toBe('shake')

    const motion = getCardHoverReaction('motion')
    expect(motion.character).toBe('mesa')
    expect(motion.emotion).toBe('excited')
    expect(motion.motion).toBe('bounce')

    const techArticle = getCardHoverReaction('tech-article', { title: 'DNSとは？' })
    expect(techArticle.character).toBe('mesa')
    expect(techArticle.line).toContain('DNSとは？')

    const roTool = getCardHoverReaction('ro-tool', { title: 'エンチャント支援' })
    expect(roTool.character).toBe('cd')
    expect(roTool.emotion).toBe('happy')
    expect(roTool.line).toContain('エンチャント支援')

    const roArticle = getCardHoverReaction('ro-article', { title: 'RO攻略メモ' })
    expect(roArticle.character).toBe('cd')
    expect(roArticle.line).toContain('RO攻略メモ')
  })

  it('escalates poke reactions across consecutive taps for each character', () => {
    const characters: PortalCharacterId[] = ['mesa', 'yui', 'cd']

    for (const character of characters) {
      const first = getPokeReaction(character, 1)
      const second = getPokeReaction(character, 2)
      const third = getPokeReaction(character, 3)

      expect(first.character).toBe(character)
      expect(first.emotion).toBe('happy')
      expect(first.motion).toBe('hop')

      expect(second.character).toBe(character)
      expect(second.motion).toBe('bounce')

      expect(third.character).toBe(character)
      expect(third.emotion).toBe('panic')
      expect(third.motion).toBe('shake')
      expect(new Set([first.line, second.line, third.line]).size).toBe(3)
    }
  })

  it('produces stage event reactions for ripples, fast drag, sound toggle, and baton swap', () => {
    const techRipple = getStageEventReaction({ type: 'ripple', side: 'tech' })
    expect(techRipple.character).toBe('mesa')
    expect(techRipple.motion).toBe('hop')

    const roRipple = getStageEventReaction({ type: 'ripple', side: 'ro' })
    expect(roRipple.character).toBe('cd')
    expect(roRipple.motion).toBe('hop')

    const drag = getStageEventReaction({ type: 'fast-drag', side: 'tech' })
    expect(drag.character).toBe('mesa')
    expect(drag.emotion).toBe('surprised')
    expect(drag.motion).toBe('shake')

    const soundOn = getStageEventReaction({ type: 'sound-toggle', enabled: true, scene: 'ro' })
    expect(soundOn.character).toBe('cd')
    expect(soundOn.emotion).toBe('happy')

    const soundOff = getStageEventReaction({ type: 'sound-toggle', enabled: false, scene: 'tech' })
    expect(soundOff.character).toBe('mesa')
    expect(soundOff.emotion).toBe('normal')

    const batonToRo = getStageEventReaction({ type: 'baton-swap', nextScene: 'ro' })
    expect(batonToRo.character).toBe('cd')
    expect(batonToRo.motion).toBe('bounce')

    const batonToTech = getStageEventReaction({ type: 'baton-swap', nextScene: 'tech' })
    expect(batonToTech.character).toBe('mesa')
    expect(batonToTech.motion).toBe('bounce')
  })
})
