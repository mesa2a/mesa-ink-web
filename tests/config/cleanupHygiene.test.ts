import { describe, it, expect } from 'vitest'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT_DIR = resolve(process.cwd())

function collectFiles(dir: string, extension: string): string[] {
  if (!existsSync(dir)) return []
  const results: string[] = []
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      results.push(...collectFiles(fullPath, extension))
    } else if (fullPath.endsWith(extension)) {
      results.push(fullPath)
    }
  }
  return results
}

function hasUtf8Bom(filePath: string): boolean {
  const buf = readFileSync(filePath)
  return buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf
}

describe('repository cleanup hygiene', () => {
  it('has no UTF-8 BOM in content markdown files', () => {
    const mdFiles = collectFiles(join(ROOT_DIR, 'content'), '.md')
    expect(mdFiles.length).toBeGreaterThan(0)
    const bomFiles = mdFiles.filter(hasUtf8Bom).map(f => f.replace(ROOT_DIR, ''))
    expect(bomFiles).toEqual([])
  })

  it('has no UTF-8 BOM in RO tool Vue pages', () => {
    const vueFiles = collectFiles(join(ROOT_DIR, 'app', 'pages', 'ro', 'tool'), '.vue')
    expect(vueFiles.length).toBeGreaterThan(0)
    const bomFiles = vueFiles.filter(hasUtf8Bom).map(f => f.replace(ROOT_DIR, ''))
    expect(bomFiles).toEqual([])
  })

  it('exports debounce only from app/utils/debounce.ts and not from app/utils/searchUtils.ts', () => {
    const debounceSrc = readFileSync(join(ROOT_DIR, 'app', 'utils', 'debounce.ts'), 'utf8')
    const searchUtilsSrc = readFileSync(join(ROOT_DIR, 'app', 'utils', 'searchUtils.ts'), 'utf8')
    expect(debounceSrc).toMatch(/export\s+function\s+debounce\b/)
    expect(searchUtilsSrc).not.toMatch(/export\s+(?:const|function)\s+debounce\b/)
  })

  it('has no Vue-scoped :deep() selectors inside global app/assets/css/enchant-tool.scss', () => {
    const scss = readFileSync(join(ROOT_DIR, 'app', 'assets', 'css', 'enchant-tool.scss'), 'utf8')
    expect(scss).not.toContain(':deep(')
  })

  it('keeps AGENTS.md and CLAUDE.md aligned with the Nuxt 4 merged repository structure', () => {
    for (const docName of ['AGENTS.md', 'CLAUDE.md']) {
      const content = readFileSync(join(ROOT_DIR, docName), 'utf8')
      expect(content).toContain('Nuxt 4')
      expect(content).toContain('app/')
      expect(content).toContain('/tech')
      expect(content).toContain('/ro')
      expect(content).not.toMatch(/Nuxt\s*3/)
    }
  })

  it('removes empty dotfiles, archived planning docs, and legacy tools directory', () => {
    for (const obsoletePath of ['.gitmodules', '.npmrc', 'docs/archive', 'tools']) {
      expect(existsSync(join(ROOT_DIR, obsoletePath))).toBe(false)
    }
  })
})
