import type { RouterConfig } from '@nuxt/schema'
import { getArticleScrollOffset } from './utils/articleScroll'

// https://router.vuejs.org/api/interfaces/RouterOptions.html#scrollBehavior
export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    // ブラウザの戻る/進むボタンで保存された位置に戻る
    if (savedPosition) {
      return savedPosition
    }

    // アンカーリンク（#付き）はその要素へ移動
    if (to.hash) {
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
