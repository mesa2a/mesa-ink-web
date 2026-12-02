import { vi } from 'vitest'

export const navigateTo = vi.fn((to: string) => Promise.resolve())
export const useRouter = vi.fn(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
}))
export const useRoute = vi.fn(() => ({
  path: '/',
  params: {},
  query: {},
}))
export const useRuntimeConfig = vi.fn(() => ({
  public: {
    siteName: 'Test Site',
    isDev: false,
  },
}))
export const useHead = vi.fn()