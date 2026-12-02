import { defineConfig } from 'vitest/config'
import { resolve } from 'path'
import vue from '@vitejs/plugin-vue'

// Nuxtのimport.meta.client/serverをテスト環境で置換するプラグイン
const nuxtMetaPlugin = {
  name: 'nuxt-meta-stub',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (id.includes('node_modules') || id.includes('tests/')) return null
    if (!code.includes('import.meta.client') && !code.includes('import.meta.server')) return null
    return {
      code: code
        .replace(/import\.meta\.client/g, '(true)')
        .replace(/import\.meta\.server/g, '(false)'),
      map: null
    }
  }
}

export default defineConfig({
  plugins: [vue(), nuxtMetaPlugin],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    // サブエージェント用の git worktree（.claude/worktrees/）を拾わない
    exclude: ['**/node_modules/**', '**/dist/**', '.claude/**', '.output/**', '.nuxt/**']
  },
  resolve: {
    alias: [
      { find: '~/data', replacement: resolve(__dirname, './data') },
      { find: '~/types', replacement: resolve(__dirname, './types') },
      { find: '~~', replacement: resolve(__dirname, './') },
      { find: '@@', replacement: resolve(__dirname, './') },
      { find: '~', replacement: resolve(__dirname, './app') },
      { find: '@', replacement: resolve(__dirname, './app') },
      { find: '#app', replacement: resolve(__dirname, './tests/mocks/nuxt-app.ts') }
    ]
  }
})
