import { afterEach, expect, it, vi } from 'vitest'
import { useRoEnhancedToc } from '~/composables/useRoEnhancedToc'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})

it('ROのもくじは移動方向によらず固定ヘッダー直下の見出しを示す', async () => {
  vi.useFakeTimers()
  document.body.innerHTML = `
    <div class="game-wrapper"><div class="head"></div>
      <article id="content_doc"><h2 id="rate">色分け</h2><h3 id="data">照合</h3></article>
    </div>`
  vi.stubGlobal('scrollY', 0)
  document.querySelector('.head')!.getBoundingClientRect = () => new DOMRect(0, 0, 1120, 62)
  const headings = [1000, 1546].map((top, index) => {
    const measure = vi.fn(() => new DOMRect(0, top - window.scrollY, 250, 40))
    document.querySelectorAll('#content_doc > *')[index]!.getBoundingClientRect = measure
    return measure
  })
  const toc = useRoEnhancedToc()
  const scroll = (top: number) => {
    vi.stubGlobal('scrollY', top)
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersToNextFrame()
    return toc.activeHeading.value
  }
  try {
    await toc.initialize()
    expect(scroll(1464)).toBe('data')
    // 上に戻ったとき次の見出しも画面下部に見えている。
    expect(scroll(917.8)).toBe('rate')
    expect(scroll(0)).toBe('')
    for (const measure of headings) expect(measure).toHaveBeenCalledTimes(1)
  } finally {
    toc.cleanup()
  }
})
