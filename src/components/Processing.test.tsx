import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Processing } from './Processing'

// React 18 requires this flag for `act` outside react-dom/test-utils.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

const render = (props: { onCancel?: () => void; leaving?: boolean } = {}) => {
  act(() => {
    root.render(<Processing photo="abc" onCancel={props.onCancel ?? (() => {})} leaving={props.leaving} />)
  })
}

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
  it('shows the centre sweep bar with a reading label, no phase steps', () => {
    render()
    expect(container.querySelector('.processing-bar')).not.toBeNull()
    expect(container.querySelector('.processing-sweep')).not.toBeNull()
    expect(container.querySelector('.processing-label')?.textContent).toBe('数式を読み取り中')
    expect(container.querySelector('.phase-line')).toBeNull()
    expect(container.querySelector('.phase-progress')).toBeNull()
  })

  it('needs no timers: advancing time changes nothing and registers none', () => {
    render()
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    // The sweep is pure CSS; the component must not schedule JS work.
    expect(vi.getTimerCount()).toBe(0)
    expect(container.querySelector('.processing-sweep')).not.toBeNull()
  })

  it('shows the captured photo as the backdrop', () => {
    render()
    expect(container.querySelector('.proc-scan')).toBeNull()
    expect(container.querySelector('.proc-symbol')).toBeNull()
    expect(container.querySelector('img')?.getAttribute('src')).toBe('data:image/jpeg;base64,abc')
  })

  it('cancels immediately when the cancel button is pressed', () => {
    const onCancel = vi.fn()
    render({ onCancel })
    act(() => {
      ;(container.querySelector('.processing-cancel') as HTMLButtonElement).click()
    })
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('disables cancel while leaving, once the request has settled', () => {
    const onCancel = vi.fn()
    render({ onCancel, leaving: true })
    const button = container.querySelector<HTMLButtonElement>('.processing-cancel')
    expect(button?.disabled).toBe(true)
    act(() => {
      button?.click()
    })
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('unmounts cleanly with no timers left behind', () => {
    render()
    act(() => root.render(<div />))
    expect(() => {
      act(() => {
        vi.advanceTimersByTime(10_000)
      })
    }).not.toThrow()
    expect(vi.getTimerCount()).toBe(0)
  })
})
