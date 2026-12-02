// クライアント側Vite用の `#app-manifest` スタブ。
// `#app-manifest` はNitro(サーバー)ビルドにのみ登録される仮想モジュールで、
// nuxt/dist/app/composables/manifest.js では import.meta.server 分岐内でのみ使われる。
// クライアントには到達しないが、dev時のVite import-analysisが解決できず警告を出すため、
// クライアント環境ではこの空モジュールへエイリアスして警告を抑止する（実行されることはない）。
export default {}
