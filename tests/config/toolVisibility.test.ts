import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import toolCatalog from '../../data/tool-catalog.json'
import { resolveToolRouting } from '../../app/utils/toolVisibility'
import GameHeader from '../../app/components/GameHeader.vue'
import RoMobileFixedMenu from '../../app/components/ro/RoMobileFixedMenu.vue'
import PortalHeroStage from '../../app/components/PortalHeroStage.vue'

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8')

const NuxtLinkStub = {
  template: '<a :href="to"><slot /></a>',
  props: ['to'],
}

describe('RO tools unpublished state (production hidden, local dev accessible)', () => {
  it('marks all tools in data/tool-catalog.json as non-public', () => {
    const publicTools = toolCatalog.filter(tool => tool.public)
    expect(publicTools).toHaveLength(0)
  })

  it('excludes all tool routes from prerender and redirects them to /ro in production', () => {
    const routing = resolveToolRouting(toolCatalog, { isDev: false })

    expect(routing.hasPublicTools).toBe(false)
    expect(routing.prerenderRoutes).toEqual([])
    expect(routing.prerenderIgnore).toContain('/ro/tool')
    expect(routing.prerenderIgnore).toContain('/ro/tool/updates')
    expect(routing.prerenderIgnore).toContain('/ro/tool/**')
    expect(routing.prerenderIgnore).toContain('/ro/tool/enchant')
    expect(routing.prerenderIgnore).toContain('/ro/tool/monster-map')
    expect(routing.prerenderIgnore).toContain('/ro/tool/equip-builder')

    expect(routing.routeRules['/ro/tool']).toEqual({ redirect: { to: '/ro', statusCode: 302 } })
    expect(routing.routeRules['/ro/tool/updates']).toEqual({ redirect: { to: '/ro', statusCode: 302 } })
    expect(routing.routeRules['/ro/tool/**']).toEqual({ redirect: { to: '/ro', statusCode: 302 } })
    expect(routing.routeRules['/ro/tool/enchant']).toEqual({ redirect: { to: '/ro', statusCode: 302 } })
    expect(routing.routeRules['/ro/tool/monster-map']).toEqual({ redirect: { to: '/ro', statusCode: 302 } })
    expect(routing.routeRules['/ro/tool/equip-builder']).toEqual({ redirect: { to: '/ro', statusCode: 302 } })
  })

  it('keeps tool routes accessible without redirects during local development', () => {
    const routing = resolveToolRouting(toolCatalog, { isDev: true })

    expect(routing.routeRules['/ro/tool']).toBeUndefined()
    expect(routing.routeRules['/ro/tool/**']).toBeUndefined()
    expect(routing.routeRules['/ro/tool/enchant']).toBeUndefined()
    expect(routing.routeRules['/ro/tool/article-writer']).toBeUndefined()
  })

  it('wires resolveToolRouting into nuxt.config.ts and guards tool URLs in sitemap.xml.ts', () => {
    const nuxtConfig = read('nuxt.config.ts')
    const sitemap = read('server/routes/sitemap.xml.ts')

    expect(nuxtConfig).toContain('resolveToolRouting')
    expect(nuxtConfig).not.toMatch(/prerender:\s*\{[\s\S]*?routes:\s*\[[\s\S]*?'\/ro\/tool'/)

    expect(sitemap).toContain('publicTools.length > 0')
  })

  it('hides tool navigation links from GameHeader and replaces tool slice in RoMobileFixedMenu', () => {
    const headerWrapper = mount(GameHeader, {
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
          'nuxt-link': NuxtLinkStub,
        },
      },
    })
    const headerHrefs = headerWrapper.findAll('a').map(a => a.attributes('href'))
    expect(headerHrefs).not.toContain('/ro/tool')
    expect(headerHrefs).toContain('/ro#article-index')
    expect(headerHrefs).toContain('/tech')

    const mobileWrapper = mount(RoMobileFixedMenu, {
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })
    const mobileHrefs = mobileWrapper.findAll('a').map(a => a.attributes('href'))
    expect(mobileHrefs).not.toContain('/ro/tool')
    expect(mobileHrefs).toContain('/tech')
    expect(mobileWrapper.findAll('li.slice')).toHaveLength(5)
  })

  it('hides tool cards, tool list link, and tool copy in PortalHeroStage when publicTools is empty', async () => {
    const wrapper = mount(PortalHeroStage, {
      props: {
        latestTechArticles: [{ path: '/article/it-term/dns', title: 'DNSとは？', created_at: '2026-11-28' }],
        latestRoArticles: [{ path: '/ro/blog/2026-06-08', title: 'RO記事テスト', created_at: '2026-06-08' }],
        publicTools: [],
      },
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    const links = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(links).not.toContain('/ro/tool')
    expect(wrapper.text()).not.toContain('自作ツール')
    expect(wrapper.text()).not.toContain('公開ツール')
    expect(wrapper.text()).not.toContain('エンチャント支援')

    await wrapper.find('[data-portal-enter="ro"]').trigger('pointerenter')
    expect(wrapper.find('[data-portal-speech="cd"]').text()).not.toContain('ツール')
    wrapper.unmount()
  })

  it('guards the RO homepage tools section and shortcut by featuredTools availability', () => {
    const roHome = read('app/pages/ro/index.vue')
    expect(roHome).toContain('v-if="featuredTools.length > 0"')
    expect(roHome).toMatch(/<section[^>]*v-if="featuredTools\.length > 0"[^>]*id="home-tools"|<section[^>]*id="home-tools"[^>]*v-if="featuredTools\.length > 0"/)
  })
})
