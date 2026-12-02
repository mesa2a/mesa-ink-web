/** Keep the heading below the fixed header, including its safe-area inset. */
export const getArticleScrollOffset = () => {
  const header = document.querySelector('.game-wrapper .head')
  return Math.max(80, (header?.getBoundingClientRect().bottom ?? 60) + 20)
}
