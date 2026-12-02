// middleware/error.ts
export default defineNuxtRouteMiddleware((to) => {
    // URLのクエリパラメータでエラーを制御
    if (to.query.error) {
      const errorCode = parseInt(to.query.error as string);
      throw createError({
        statusCode: errorCode,
        statusMessage: `Forced error ${errorCode}`,
        fatal: true
      });
    }
  });