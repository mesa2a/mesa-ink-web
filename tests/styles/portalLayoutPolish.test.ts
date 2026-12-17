import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8')

describe('Portal layout polish and responsive stability (/)', () => {
  it('keeps minimal portal speech bubbles free of duplicate avatar icons and prevents mobile overflow', () => {
    const heroStage = read('app/components/PortalHeroStage.vue')

    expect(heroStage).toContain('data-portal-speech="mesa"')
    expect(heroStage).toContain('data-portal-speech="cd"')
    expect(heroStage).not.toContain('<PortalCharacterActor')
    expect(heroStage).not.toContain('class="grimoire-tome"')
    expect(heroStage).not.toContain('class="bookmark-dock"')
    expect(heroStage).toContain('env(safe-area-inset-top, 0px)')
    expect(heroStage).toContain('env(safe-area-inset-bottom, 0px)')
    expect(heroStage).toMatch(/@media \(max-width: 768px\)/)
  })

  it('guards portal layout structured data description by tool visibility', () => {
    const portalLayout = read('app/layouts/portal.vue')

    expect(portalLayout).toContain('~/data/tool-catalog.json')
    expect(portalLayout).toContain('hasPublicTools')
    expect(portalLayout).toContain('攻略メモ・プレイ日記')
  })
})
