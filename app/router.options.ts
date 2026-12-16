import type { RouterConfig } from '@nuxt/schema'
import { getArticleScrollOffset } from './utils/articleScroll'

const isRoHome = (path: string) => path === '/ro' || path === '/ro/'

function articleIndexPosition() {
  if (!document.getElementById('article-index')) return false
  return { el: '#article-index', top: getArticleScrollOffset(), behavior: 'instant' as const }
}

// https://router.vuejs.org/api/interfaces/RouterOptions.html#scrollBehavior
export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    // ブラウザの戻る/進むボタンで保存された位置に戻る
    if (savedPosition) {
      return savedPosition
    }

    // アンカーリンク（#付き）はその要素へ移動
    if (to.hash) {
      if (isRoHome(to.path) && to.hash === '#article-index') {
        const position = articleIndexPosition()
        if (position || isRoHome(from.path)) return position

        // 別ページからは一覧の取得・描画を待ち、その間に移動していたらスクロールしない。
        const nuxtApp = useNuxtApp()
        const router = useRouter()
        return new Promise<ReturnType<typeof articleIndexPosition>>((resolve) => {
          nuxtApp.hooks.hookOnce('page:loading:end', () => {
            resolve(router.currentRoute.value.fullPath === to.fullPath && articleIndexPosition())
          })
        })
      }
      if (to.path.startsWith('/ro/blog/')) {
        return { el: to.hash, top: getArticleScrollOffset(), behavior: 'instant' }
      }
      return {
        el: to.hash,
        behavior: 'instant' // 即座にスクロール（アニメーションなし）
      }
    }

    // 絞り込みや選択内容をクエリへ反映するだけなら、閲覧位置を維持する
    if (to.path === from.path) {
      return false
    }

    // 通常のページ遷移ではトップにスクロール（即座に、アニメーションなし）
    return {
      top: 0,
      left: 0,
      behavior: 'instant'
    }
  }
}
