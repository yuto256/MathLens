import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HistoryList } from './HistoryList'
import type { HistoryEntry } from '../lib/history'

// React 18 requires this flag for `act` outside react-dom/test-utils.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const entries: HistoryEntry[] = [
  { id: 'newest', createdAt: 1_700_000_100_000, expressions: ['x^2+1'] },
  { id: 'older', createdAt: 1_700_000_000_000, expressions: ['y^2+2', 'z^2+3'] }
]

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('HistoryList', () => {
  it('removes the entry whose trash button was pressed', () => {
    const onRemove = vi.fn()
    act(() => {
      root.render(<HistoryList entries={entries} onRemove={onRemove} />)
    })

    const buttons = container.querySelectorAll<HTMLButtonElement>('.history-item-remove')
    expect(buttons).toHaveLength(2)
    act(() => {
      buttons[1].click()
    })
    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(onRemove).toHaveBeenCalledWith('older')
  })

  it('does not remove anything when a formula (copy row) is tapped', async () => {
    const onRemove = vi.fn()
    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true
    })
    act(() => {
      root.render(<HistoryList entries={entries} onRemove={onRemove} />)
    })

    // The copy row and the trash button sit in the same item on mobile;
    // a tap on the formula must copy, never delete.
    const formula = container.querySelector<HTMLButtonElement>('.history-item .formula')
    expect(formula).not.toBeNull()
    await act(async () => {
      formula?.click()
    })
    expect(writeText).toHaveBeenCalledWith('x^2+1')
    expect(onRemove).not.toHaveBeenCalled()
  })

  it('renders the empty state without any remove buttons', () => {
    act(() => {
      root.render(<HistoryList entries={[]} onRemove={vi.fn()} />)
    })
    expect(container.querySelector('.history-item-remove')).toBeNull()
    expect(container.textContent).toContain('まだ履歴はありません')
  })
})
