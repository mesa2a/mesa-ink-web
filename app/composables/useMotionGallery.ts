import { useHead } from '#imports'

// motiongraf のデモが前提にしている変数（色・フォント・速度）を .mg-root の下だけに定義する。
// 値は motiongraf/css/style.css の :root から。ブログ全体のトークンとは混ぜない。
export const MOTION_THEME_CSS = `
.mg-root {
  --bg: #fcfbf9; --paper: #ffffff;
  --ink: #6b6b86; --ink-dark: #5e5d78; --ink-soft: #70708a; --line: #e9e7ee;
  --pink: #f3aabb; --pink-soft: #f8d2db; --pink-pale: #fbf0f2;
  --blue: #bccbee; --blue-pale: #eff2fa;
  --lavender: #d9c6f0; --lavender-pale: #f6eeff;
  --yellow: #f5d98c; --yellow-pale: #fbf7ee;
  --orange: #f4b38d; --mint: #b5e4d1; --mint-pale: #eefbf6; --lime: #d4f00f; --gray-pale: #f6f5f3;
  --sky: var(--blue); --peach: #f6cdb6; --lemon: var(--yellow);
  --dark: #171a2b; --neon-cyan: #3ef2ff; --neon-pink: #ff4fa3; --neon-yellow: #ffe14d;
  --font-en: "Arvo", "Georgia", serif;
  --font-display: "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif;
  --font-body: "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", Consolas, "Courier New", monospace;
  --font-cool: "Dela Gothic One", "Hiragino Sans", sans-serif;
  --font-cool-en: "Bebas Neue", Impact, sans-serif;
  --global-speed: 1;
  /* ギャラリー自身の配色（ブログのトークンに寄せる） */
  --mg-ink: var(--color-text, #2b2528);
  --mg-ink-soft: var(--color-text-light, #655f63);
  --mg-line: #ece7ea;
  --mg-paper: #ffffff;
  --mg-pink: var(--pink); --mg-blue: var(--blue); --mg-sky: var(--blue); --mg-lavender: var(--lavender);
  --mg-mint: var(--mint); --mg-yellow: var(--yellow); --mg-lemon: var(--yellow); --mg-orange: var(--orange); --mg-peach: var(--peach);
}
/* app.vue は reduce 時に全アニメーションを止める。デモは「もういちど」を押した時だけ動かしたいので、
   .play が付いた stage の中だけ元の長さに戻す */
@media (prefers-reduced-motion: reduce) {
  .mg-root .stage.play *, .mg-root .stage.play *::before, .mg-root .stage.play *::after {
    animation-duration: revert !important;
    animation-iteration-count: revert !important;
    transition-duration: revert !important;
  }
}
`

export const MOTION_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Arvo:wght@400;700&family=Dela+Gothic+One&family=Bebas+Neue&family=JetBrains+Mono:wght@400;700&display=swap'

/**
 * ギャラリーページ共通の <head>: デモ用フォントと、ページに載せるデモの CSS。
 * @param css  共通パーツ（common）+ このページに載せるカードの CSS をつないだ文字列
 */
export function useMotionGallery(css: string) {
  useHead({
    link: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
      { rel: 'stylesheet', href: MOTION_FONTS_URL },
    ],
    style: [
      { key: 'motion-theme', innerHTML: MOTION_THEME_CSS },
      { key: 'motion-demos', innerHTML: css },
    ],
  })
}

/** index / section の JSON から、そのページに必要な CSS を 1 本につなぐ */
export function joinMotionCss(common: string, cards: Array<{ id: string; css: string }>) {
  return [`/* @@ _common */\n${common}`, ...cards.map((c) => `/* @@ ${c.id} */\n${c.css}`)].join('\n\n')
}
