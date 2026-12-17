export interface ToolCatalogEntry {
  title?: string
  description?: string
  featuredDescription?: string
  path: string
  priority?: number
  public?: boolean
  developmentOnly?: boolean
  featured?: boolean
}

export interface ToolRedirectRule {
  redirect: {
    to: string
    statusCode: 301 | 302
  }
}

export interface ResolvedToolRouting {
  hasPublicTools: boolean
  publicToolRoutes: string[]
  prerenderRoutes: string[]
  prerenderIgnore: string[]
  routeRules: Record<string, ToolRedirectRule>
}

export const RETIRED_TOOL_ROUTES = ['/ro/tool/equip-builder'] as const

export function hasPublicToolsInCatalog(catalog: readonly ToolCatalogEntry[]): boolean {
  return catalog.some(tool => Boolean(tool.public))
}

export function resolveToolRouting(
  catalog: readonly ToolCatalogEntry[],
  options: { isDev: boolean }
): ResolvedToolRouting {
  const publicToolRoutes = catalog.filter(tool => tool.public).map(tool => tool.path)
  const hasPublicTools = publicToolRoutes.length > 0

  if (options.isDev) {
    return {
      hasPublicTools,
      publicToolRoutes,
      prerenderRoutes: hasPublicTools ? ['/ro/tool', '/ro/tool/updates', ...publicToolRoutes] : [],
      prerenderIgnore: [...RETIRED_TOOL_ROUTES],
      routeRules: {},
    }
  }

  if (!hasPublicTools) {
    const allToolPaths = catalog.map(tool => tool.path)
    const hiddenRoutes = Array.from(new Set([
      '/ro/tool',
      '/ro/tool/updates',
      '/ro/tool/**',
      ...allToolPaths,
      ...RETIRED_TOOL_ROUTES,
    ]))

    return {
      hasPublicTools: false,
      publicToolRoutes: [],
      prerenderRoutes: [],
      prerenderIgnore: hiddenRoutes,
      routeRules: Object.fromEntries(
        hiddenRoutes.map(path => [path, { redirect: { to: '/ro', statusCode: 302 } }])
      ),
    }
  }

  const hiddenToolRoutes = catalog
    .filter(tool => !tool.public)
    .map(tool => tool.path)

  return {
    hasPublicTools: true,
    publicToolRoutes,
    prerenderRoutes: ['/ro/tool', '/ro/tool/updates', ...publicToolRoutes],
    prerenderIgnore: [...hiddenToolRoutes, ...RETIRED_TOOL_ROUTES],
    routeRules: {
      ...Object.fromEntries(
        hiddenToolRoutes.map(path => [path, { redirect: { to: '/ro/tool', statusCode: 302 } }])
      ),
      ...Object.fromEntries(
        RETIRED_TOOL_ROUTES.map(path => [path, { redirect: { to: '/ro/tool/enchant', statusCode: 301 } }])
      ),
    },
  }
}
