import { forwardRef } from 'react'
import { IconShutter } from './Icons'

type Props = {
  onCapture: () => void
  ready: boolean
}

export const Shutter = forwardRef<HTMLButtonElement, Props>(function Shutter({ onCapture, ready }, ref) {
  return (
    <button
      ref={ref}
      className="shutter"
      onClick={onCapture}
      aria-label={ready ? '撮影' : '戻る'}
      data-dw-skip
    >
      <IconShutter />
    </button>
  )
})
