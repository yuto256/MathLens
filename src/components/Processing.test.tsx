import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Processing } from './Processing'

// React 18 requires this flag for `act` outside react-dom/test-utils.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

const visibleLabel = () =>
  container.querySelector('.phase-line[data-state="in"]')?.textContent ?? null

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms)
  })

beforeEach(() => {
  vi.useFakeTimers()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.useRealTimers()
})

describe('Processing', () => {
  it('walks through the three phases at 0s, 4s and 11s', () => {
    act(() => {
      root.render(<Processing photo="abc" onCancel={() => {}} />)
    })
    expect(visibleLabel()).toBe('数式を検出しています')

    advance(3999)
    expect(visibleLabel()).toBe('数式を検出しています')

    advance(1)
    expect(visibleLabel()).toBe('LaTeX に変換しています')

    advance(6999)
    expect(visibleLabel()).toBe('LaTeX に変換しています')

    advance(1)
    expect(visibleLabel()).toBe('まもなく完了します')

    advance(60_000)
    expect(visibleLabel()).toBe('まもなく完了します')
  })

  it('shows only one phase at a time and marks the passed ones as finished', () => {
    act(() => {
      root.render(<Processing photo="abc" onCancel={() => {}} />)
    })
    advance(4000)
    const states = [...container.querySelectorAll('.phase-line')].map((line) =>
      line.getAttribute('data-state')
    )
    expect(states).toEqual(['finished', 'in', 'pending'])
    const progress = [...container.querySelectorAll('.phase-progress i')].map((segment) =>
      segment.getAttribute('data-state')
    )
    expect(progress).toEqual(['finished', 'in', 'pending'])
  })

  it('replaces the old scan animation with a plain photo backdrop', () => {
    act(() => {
      root.render(<Processing photo="abc" onCancel={() => {}} />)
    })
    expect(container.querySelector('.proc-scan')).toBeNull()
    expect(container.querySelector('.proc-symbol')).toBeNull()
    expect(container.querySelector('img')?.getAttribute('src')).toBe('data:image/jpeg;base64,abc')
  })

  it('cancels immediately when the cancel button is pressed', () => {
    const onCancel = vi.fn()
    act(() => {
      root.render(<Processing photo="abc" onCancel={onCancel} />)
    })
    advance(2500)
    act(() => {
      ;(container.querySelector('.processing-cancel') as HTMLButtonElement).click()
    })
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('stops updating once unmounted, so an early response interrupts the sequence', () => {
    act(() => {
      root.render(<Processing photo="abc" onCancel={() => {}} />)
    })
    advance(2100)
    act(() => root.render(<div />))
    expect(() => advance(10_000)).not.toThrow()
    expect(vi.getTimerCount()).toBe(0)
  })
})
