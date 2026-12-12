import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ApiKeySheet } from './ApiKeySheet'

// React 18 requires this flag for `act` outside react-dom/test-utils.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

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

const renderSheet = (initialKey?: string) =>
  act(() => {
    root.render(
      <ApiKeySheet
        mode={initialKey ? 'change' : 'first'}
        initialKey={initialKey}
        onSave={() => {}}
        onClose={() => {}}
      />
    )
  })

const input = () => container.querySelector('.key-field input') as HTMLInputElement

describe('ApiKeySheet', () => {
  it('prefills the stored key as a masked value', () => {
    renderSheet('AIza-test-key')
    expect(input().type).toBe('password')
    expect(input().value).toBe('AIza-test-key')
  })

  it('selects the whole prefilled key when the field is focused', () => {
    renderSheet('AIza-test-key')
    act(() => input().focus())
    expect(input().selectionStart).toBe(0)
    expect(input().selectionEnd).toBe('AIza-test-key'.length)
  })

  it('uses "API Key" as the placeholder', () => {
    renderSheet()
    expect(input().placeholder).toBe('API Key')
    expect(input().value).toBe('')
  })
})
