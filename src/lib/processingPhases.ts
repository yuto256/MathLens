/**
 * The loading screen walks through three fixed phases in order:
 *
 *   0 s –  2 s  「数式を検出しています」
 *   2 s –  7 s  「LaTeXのコードを生成中です」
 *   7 s –  ∞    「もう少しで完了します」
 *
 * The screen is unmounted as soon as the response arrives (or the person
 * cancels), so no phase ever needs to be cut short by the timer itself.
 */

export const PHASES = ['数式を検出しています', 'LaTeXのコードを生成中です', 'もう少しで完了します'] as const

export type Phase = (typeof PHASES)[number]

export const PHASE_SCHEDULE_MS = [2000, 5000] as const

/** The final phase stays until the request settles. */
export const LAST_PHASE_INDEX = PHASES.length - 1

/** Index of the phase showing `elapsedMs` after the request started. */
export function phaseIndexAt(elapsedMs: number): number {
  let boundary = 0
  for (const [index, durationMs] of PHASE_SCHEDULE_MS.entries()) {
    boundary += durationMs
    if (elapsedMs < boundary) return index
  }
  return LAST_PHASE_INDEX
}
