import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const read = (path: string) => readFileSync(path, 'utf8')

describe('search page tone alignment', () => {
  it('uses the shared section heading instead of star emoji decoration', () => {
    const search = read('app/pages/search/index.vue')

    expect(search).toContain('<AboutSectionHeading')
    expect(search).toContain('jaTitle="記事検索"')
    expect(search).not.toContain('fi_17943877')
  })

  it('greets the empty state with Yui', () => {
    const search = read('app/pages/search/index.vue')

    expect(search).toContain('/character-icons/yui2_normal.png')
    expect(search).toContain('search-empty-guide')
  })
})

