import { describe, expect, it } from 'vitest'
import { LAST_PHASE_INDEX, PHASES, phaseIndexAt } from './processingPhases'

describe('phaseIndexAt', () => {
  it('shows 数式を検出しています for the first 2 seconds', () => {
    expect(phaseIndexAt(0)).toBe(0)
    expect(phaseIndexAt(1)).toBe(0)
    expect(phaseIndexAt(1999)).toBe(0)
  })

  it('switches to LaTeXのコードを生成中です at 2s and holds it for 5 seconds', () => {
    expect(phaseIndexAt(2000)).toBe(1)
    expect(phaseIndexAt(4_000)).toBe(1)
    expect(phaseIndexAt(6_999)).toBe(1)
  })

  it('shows もう少しで完了します from 7s on, indefinitely', () => {
    expect(phaseIndexAt(7_000)).toBe(2)
    expect(phaseIndexAt(60_000)).toBe(2)
    expect(phaseIndexAt(Number.POSITIVE_INFINITY)).toBe(2)
  })

  it('never returns an index outside the phase list or the last phase early', () => {
    for (const elapsed of [0, 1_000, 2_000, 3_000, 5_000, 7_000, 9_000, 1e9]) {
      const index = phaseIndexAt(elapsed)
      expect(index).toBeGreaterThanOrEqual(0)
      expect(index).toBeLessThanOrEqual(LAST_PHASE_INDEX)
      if (elapsed < 7_000) expect(index).toBeLessThan(LAST_PHASE_INDEX)
    }
  })

  it('keeps the three phase labels in order', () => {
    expect(PHASES).toEqual(['数式を検出しています', 'LaTeXのコードを生成中です', 'もう少しで完了します'])
  })
})
