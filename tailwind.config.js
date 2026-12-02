/** @type {import('tailwindcss').Config} */
module.exports = {
  // 本サイトはライトテーマ（白×ピンク）のみをサポートする
  content: [
    "./app/components/**/*.{js,vue,ts}",
    "./app/layouts/**/*.vue",
    "./app/pages/**/*.vue",
    "./app/plugins/**/*.{js,ts}",
    "./app/app.vue",
    "./app/error.vue",
    "./nuxt.config.{js,ts}",
    // 最適化: contentフォルダを除外
    "!./content/**/*",
  ],
  theme: {
    extend: {
      colors:{
        // app.vue の CSS変数（デザイントークン）と同期したブランドカラー
        primary: 'var(--color-primary)',
        secondary: 'var(--color-secondary)',
        accent: 'var(--color-accent)',
        surface: 'var(--color-surface)',
        ink: 'var(--color-text)',
        dark:{
          50: '#282830',
          100: '#3D3D45',
        },
        rose:{
          600: '#cb312f',
        }
      },
      textColor: {
        dark:{
          50: '#E8EAED',
        },

      }
    },
  },
  plugins: [],
}
