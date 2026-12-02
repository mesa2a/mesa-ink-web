import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(path, 'utf8')

describe('Nuxt 4 migration configuration', () => {
  it('targets Nuxt 4 in package.json without legacy @nuxtjs/robots', () => {
    const pkg = JSON.parse(read('package.json'))

    expect(pkg.devDependencies.nuxt).toMatch(/^\^4\./)
    expect(pkg.devDependencies['@nuxt/kit']).toMatch(/^\^4\./)
    expect(pkg.devDependencies['@nuxt/image']).toMatch(/^\^2\./)
    expect(pkg.dependencies['@nuxtjs/robots']).toBeUndefined()
    expect(pkg.devDependencies['@nuxtjs/robots']).toBeUndefined()
  })

  it('uses Nuxt 4 project references in tsconfig.json', () => {
    const tsconfig = JSON.parse(read('tsconfig.json'))

    expect(tsconfig.extends).toBeUndefined()
    expect(tsconfig.files).toEqual([])
    expect(tsconfig.references).toEqual([
      { path: './.nuxt/tsconfig.app.json' },
      { path: './.nuxt/tsconfig.server.json' },
      { path: './.nuxt/tsconfig.shared.json' },
      { path: './.nuxt/tsconfig.node.json' },
    ])
  })

  it('uses standard app/ directory structure and static public/robots.txt', () => {
    expect(existsSync('app/app.vue')).toBe(true)
    expect(existsSync('app/error.vue')).toBe(true)
    expect(existsSync('app/pages/index.vue')).toBe(true)
    expect(existsSync('app/pages/tech/index.vue')).toBe(true)
    expect(existsSync('app/pages/ro/index.vue')).toBe(true)
    expect(existsSync('app/layouts/portal.vue')).toBe(true)
    expect(existsSync('app/layouts/default.vue')).toBe(true)
    expect(existsSync('app/layouts/game.vue')).toBe(true)
    expect(existsSync('public/robots.txt')).toBe(true)
  })

  it('configures nuxt.config.ts and tailwind.config.js for Nuxt 4 without compatibilityVersion: 3', () => {
    const nuxtConfig = read('nuxt.config.ts')
    const tailwindConfig = read('tailwind.config.js')

    expect(nuxtConfig).not.toContain('compatibilityVersion: 3')
    expect(nuxtConfig).not.toContain('@nuxtjs/robots')
    expect(nuxtConfig).toContain("'~/data': resolve('./data')")
    expect(nuxtConfig).toContain("'~/types': resolve('./types')")
    expect(tailwindConfig).toContain('./app/components/**/*.{js,vue,ts}')
    expect(tailwindConfig).toContain('./app/pages/**/*.vue')
  })
})
