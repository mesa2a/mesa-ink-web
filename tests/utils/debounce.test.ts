import { afterEach, describe, expect, it, vi } from 'vitest'
import { debounce } from '~/utils/debounce'

describe('debounce', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('coalesces repeated calls into the latest call', () => {
    vi.useFakeTimers()
    const callback = vi.fn()
    const debounced = debounce(callback, 100)

    debounced('first')
    debounced('last')
    vi.advanceTimersByTime(100)

    expect(callback).toHaveBeenCalledOnce()
    expect(callback).toHaveBeenCalledWith('last')
  })

  it('cancels pending work', () => {
    vi.useFakeTimers()
    const callback = vi.fn()
    const debounced = debounce(callback, 100)

    debounced()
    debounced.cancel()
    vi.advanceTimersByTime(100)

    expect(callback).not.toHaveBeenCalled()
  })
})
