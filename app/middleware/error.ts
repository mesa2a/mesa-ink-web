// middleware/error.ts
export default defineNuxtRouteMiddleware((to) => {
  // 開発環境でのみURLのクエリパラメータでエラー画面表示を検証可能にする
  if (!import.meta.dev) return
  if (to.query.error) {
    const errorCode = parseInt(String(to.query.error), 10)
    if (!Number.isNaN(errorCode) && errorCode >= 400 && errorCode < 600) {
      throw createError({
        statusCode: errorCode,
        statusMessage: `Forced error ${errorCode}`,
        fatal: true,
      })
    }
  }
})
