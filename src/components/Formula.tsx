import { useEffect, useMemo, useState } from 'react'
import katex from 'katex'
import { IconCheck, IconCopy } from './Icons'

const REVERT_MS = 1500

export function FormulaChip({ latex }: { latex: string }) {
  const [copied, setCopied] = useState(false)

  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, { displayMode: true, throwOnError: false, output: 'html' })
    } catch {
      return null
    }
  }, [latex])

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), REVERT_MS)
    return () => clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(latex)
      setCopied(true)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="chip" onClick={copy}>
      <div className="chip-scroll">
        {html ? (
          <div className="chip-math" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code className="chip-fallback">{latex}</code>
        )}
      </div>
      <span className={`chip-icon${copied ? ' is-copied' : ''}`} aria-hidden="true">
        {copied ? <IconCheck /> : <IconCopy />}
      </span>
    </div>
  )
}
