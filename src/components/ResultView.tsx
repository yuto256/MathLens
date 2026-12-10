import { useEffect, useMemo, useState } from 'react'
import katex from 'katex'
import { IconCheck, IconCopy } from './Icons'

type Props = {
  latex: string | null
  error: string | null
}

export function ResultView({ latex, error }: Props) {
  const [copied, setCopied] = useState(false)

  useEffect(() => setCopied(false), [latex])

  const rendered = useMemo(() => {
    if (!latex) return null
    try {
      return katex.renderToString(latex, { displayMode: true, throwOnError: false, output: 'html' })
    } catch {
      return null
    }
  }, [latex])

  const copy = async () => {
    if (!latex) return
    try {
      await navigator.clipboard.writeText(latex)
      setCopied(true)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="result">
      <div className="result-preview">
        {error ? (
          <p className="result-error">{error}</p>
        ) : latex && rendered ? (
          <div className="result-math" dangerouslySetInnerHTML={{ __html: rendered }} />
        ) : (
          <div className="result-dots" aria-hidden="true"><i /><i /><i /></div>
        )}
      </div>
      {latex && (
        <div className="result-code">
          <code>{latex}</code>
          <button className="copy-button" onClick={copy} aria-label="コピー">
            {copied ? <IconCheck /> : <IconCopy />}
          </button>
        </div>
      )}
    </div>
  )
}
