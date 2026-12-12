import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  /** Optional content state used by the panel styles (e.g. centred short lists). */
  dataState?: 'filled' | 'empty' | 'error'
}

/**
 * Scrolls its content and marks whether there is more above or below, so the
 * panel can fade the cut edge instead of simply stopping mid-formula.
 */
export function ScrollArea({ children, className, dataState }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [fadeTop, setFadeTop] = useState(false)
  const [fadeBottom, setFadeBottom] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const update = () => {
      if (!element.isConnected) return
      setFadeTop(element.scrollTop > 2)
      setFadeBottom(element.scrollTop + element.clientHeight < element.scrollHeight - 2)
    }

    update()
    element.addEventListener('scroll', update, { passive: true })
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(element)
    const content = element.firstElementChild
    if (content) observer?.observe(content)
    // KaTeX changes row heights once its web fonts arrive.
    document.fonts?.ready.then(update).catch(() => {})

    return () => {
      element.removeEventListener('scroll', update)
      observer?.disconnect()
    }
  })

  return (
    <div
      ref={ref}
      className={className ? `scroll-area ${className}` : 'scroll-area'}
      data-fade-top={fadeTop || undefined}
      data-fade-bottom={fadeBottom || undefined}
      data-state={dataState}
    >
      {children}
    </div>
  )
}
