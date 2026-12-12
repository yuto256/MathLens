import { useEffect, useMemo, useState } from 'react'
import katex from 'katex'
import { IconCheck, IconCopy } from './Icons'

const COPIED_FEEDBACK_MS = 1600

function renderLatex(latex: string): string | null {
  try {
    return katex.renderToString(latex, { displayMode: true, throwOnError: false, output: 'html' })
  } catch {
    return null
  }
}

/** Renders LaTeX with KaTeX; taps copy the raw LaTeX source. */
export function Formula({ latex, className }: { latex: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  const html = useMemo(() => renderLatex(latex), [latex])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(latex)
      setCopied(true)
    } catch {
      /* clipboard unavailable (insecure context): leave the tap a no-op */
    }
  }

  return (
    <button
      type="button"
      className={className ? `formula ${className}` : 'formula'}
      data-copied={copied}
      onClick={copy}
      aria-label={copied ? 'コピーしました' : 'LaTeX をコピー'}
    >
      {html ? (
        <div className="formula-math" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <code className="formula-source">{latex}</code>
      )}
      <span className="formula-action" aria-hidden="true">
        {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
        <span>{copied ? 'コピー済み' : 'コピー'}</span>
      </span>
    </button>
  )
}
