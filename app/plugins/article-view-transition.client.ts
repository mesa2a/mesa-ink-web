export default defineNuxtPlugin((nuxtApp) => {
  // View Transition が使えるブラウザでは、開いた記事を覚えたままにする。
  // 一覧へ戻るとき、記事の画像とタイトルが元のカードへ縮んで戻れるように。
  if ('startViewTransition' in document) return

  // 使えないブラウザでは JS の重ね絵で画像を運ぶ。置き去りになった重ね絵を片付ける
  const { clearArticleTransition } = useArticleViewTransition()

  nuxtApp.hook('page:finish', () => {
    window.setTimeout(clearArticleTransition, 2500)
  })
})
