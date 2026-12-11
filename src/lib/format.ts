const FORMATTER = new Intl.DateTimeFormat('ja-JP', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})

export function formatTimestamp(epochMs: number): string {
  return FORMATTER.format(new Date(epochMs))
}
