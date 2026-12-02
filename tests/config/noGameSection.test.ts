import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('removed /game section (now integrated under /ro)', () => {
  it('does not expose legacy /game routes or GameHeroSection', () => {
    expect(existsSync('app/pages/game')).toBe(false)
    expect(existsSync('app/components/GameHeroSection.vue')).toBe(false)
  })

  it('does not keep /game references in global config or IT mobile navigation', () => {
    expect(read('nuxt.config.ts')).not.toContain('/game')
    expect(read('content.config.ts')).not.toContain('game:')
    expect(read('app/components/MobileFixedMenu.vue')).not.toContain('/game')
    expect(read('app/components/MobileFixedMenu.vue')).not.toContain('gameMode')
  })
})
