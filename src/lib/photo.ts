/**
 * Longest side of the JPEG sent to the model, in pixels.
 * 1600px uploaded noticeably more data than the model can use: the API
 * caps an image at roughly 1120 tokens regardless, and on a phone uplink
 * the extra bytes are pure waiting time. 1280px keeps handwriting legible.
 */
const MAX_DIMENSION = 1280
const JPEG_QUALITY = 0.8

/**
 * Grabs the current video frame as a base64 JPEG (no data-URL prefix).
 * Returns null while the video has no frame yet.
 */
export function captureFrame(video: HTMLVideoElement | null): string | null {
  const width = video?.videoWidth ?? 0
  const height = video?.videoHeight ?? 0
  if (!video || !width || !height) return null

  const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)

  const context = canvas.getContext('2d')
  if (!context) return null
  context.drawImage(video, 0, 0, canvas.width, canvas.height)

  const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY)
  return dataUrl.slice(dataUrl.indexOf(',') + 1)
}

/** Builds a displayable URL for a base64 JPEG. */
export function toJpegDataUrl(base64: string): string {
  return `data:image/jpeg;base64,${base64}`
}
