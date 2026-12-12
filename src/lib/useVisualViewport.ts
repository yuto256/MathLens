import { useEffect, useState } from 'react'

type ViewportBox = {
  /** Offset of the visible area from the top of the layout viewport. */
  top: number
  /** Height of the visible area, excluding the on-screen keyboard. */
  height: number
}

function readViewport(): ViewportBox {
  const viewport = window.visualViewport
  return {
    top: viewport?.offsetTop ?? 0,
    height: viewport?.height ?? window.innerHeight
  }
}

/**
 * Tracks the visual viewport so overlays can stay inside the area that is
 * actually visible. On phones the layout viewport keeps its full height when
 * the keyboard opens, which used to leave fixed dialogs behind the keyboard.
 */
export function useVisualViewport(): ViewportBox {
  const [box, setBox] = useState(readViewport)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) {
      const update = () => setBox(readViewport())
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }

    const update = () => setBox({ top: viewport.offsetTop, height: viewport.height })
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  return box
}
