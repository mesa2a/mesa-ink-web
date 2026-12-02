import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useEnhancedToc } from '~/composables/useEnhancedToc'

describe('useEnhancedToc active heading timing', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('uses the latest heading above the reading line', () => {
    const mockHeadings = [
      { id: 'first', getBoundingClientRect: () => ({ top: -80 }), tagName: 'H2', textContent: 'First' },
      { id: 'second', getBoundingClientRect: () => ({ top: 80 }), tagName: 'H2', textContent: 'Second' },
      { id: 'third', getBoundingClientRect: () => ({ top: 180 }), tagName: 'H2', textContent: 'Third' }
    ]
    vi.spyOn(document, 'querySelectorAll').mockReturnValue(mockHeadings as any)

    const { activeHeading, updateActiveHeadingFromScroll } = useEnhancedToc()

    updateActiveHeadingFromScroll()

    expect(activeHeading.value).toBe('second')
  })

  it('retries heading tracking when article headings render after the TOC mounts', async () => {
    const observe = vi.fn()
    const disconnect = vi.fn()
    const intersectionObserver = vi.fn(() => ({ observe, disconnect }))
    vi.stubGlobal('IntersectionObserver', intersectionObserver)
    vi.spyOn(window, 'addEventListener').mockImplementation(() => {})
    vi.spyOn(document, 'addEventListener').mockImplementation(() => {})

    const { activeHeading, initialize, cleanup } = useEnhancedToc()

    await initialize()
    expect(intersectionObserver).not.toHaveBeenCalled()

    document.body.innerHTML = `
      <main>
        <article id="content_doc">
          <h2 id="late-heading">Late heading</h2>
        </article>
      </main>
    `
    vi.spyOn(document.getElementById('late-heading')!, 'getBoundingClientRect')
      .mockReturnValue({ top: 80 } as DOMRect)

    await vi.advanceTimersByTimeAsync(120)

    expect(intersectionObserver).toHaveBeenCalled()
    expect(observe).toHaveBeenCalledWith(document.getElementById('late-heading'))
    expect(activeHeading.value).toBe('late-heading')

    cleanup()
  })
})
