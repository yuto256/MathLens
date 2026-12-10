const MAX_DIMENSION = 1600
const JPEG_QUALITY = 0.85

export function captureFrame(video: HTMLVideoElement | null): string | null {
  const w = video?.videoWidth ?? 0
  const h = video?.videoHeight ?? 0
  if (!w || !h) return null

  const scale = Math.min(1, MAX_DIMENSION / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  canvas.getContext('2d')!.drawImage(video!, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY).split(',')[1]
}
