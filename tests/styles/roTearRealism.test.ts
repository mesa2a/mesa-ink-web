import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8')

describe('涙の跡の物理的リアリズム（無色透明の波打ち・立体陰影・非反復有機形状）', () => {
  it('青い絵の具のような水彩カラーを廃し、紙の明暗と暖色グレーの乾き際で表現する', () => {
    const stains = read('app/assets/css/ro-tear-stains.svg')
    const ring = read('app/assets/css/ro-tear-ring.svg')
    const combined = stains + ring

    for (const bluePaint of ['#576e98', '#669bc4', '#84b7d3', '#bdd3e4', '#6b98b8']) {
      expect(combined).not.toContain(bluePaint)
    }
  })

  it('ro-tear-stains.svg は同一スタンプのコピペではなく、固有の有機形状・放射状波打ち・紙繊維歪みを持つ', () => {
    const stains = read('app/assets/css/ro-tear-stains.svg')

    expect(stains).not.toContain('<use')
    expect(stains).toContain('feDisplacementMap')
    expect(stains).toContain('cockle')
    expect(stains).toContain('tide')
  })

  it('ro-tear-ring.svg は立体的な紙の凹凸（明暗リム・波打ち）と紙繊維歪みを持つ', () => {
    const ring = read('app/assets/css/ro-tear-ring.svg')

    expect(ring).toContain('feDisplacementMap')
    expect(ring).toContain('cockle')
    expect(ring).toContain('tide')
  })

  it('新品（fresh）ルーズリーフは黄ばみ・手垢・古紙繊維を外し、パリッとした高白色とピンと立った角を持つ', () => {
    const roPaper = read('app/assets/css/_ro-paper.scss')

    expect(roPaper).toMatch(/\.article-notebook\[data-paper="fresh"\]\s*\{[\s\S]*?border-radius:\s*1px;/)
    expect(roPaper).toMatch(/\.article-notebook\[data-paper="fresh"\]::before\s*\{[\s\S]*?--paper-aging:\s*none;[\s\S]*?--paper-grain-layer:\s*none;[\s\S]*?#ffffff/)
  })
})
