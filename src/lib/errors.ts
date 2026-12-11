import { RecognitionError } from './vision'

/** A failure raised by our own code that already carries a Japanese message. */
export class AppError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AppError'
  }
}

/** Maps any thrown value to a short, user-facing message. */
export function describeError(error: unknown): string {
  if (error instanceof RecognitionError || error instanceof AppError) return error.message
  if (error instanceof DOMException && error.name === 'NotAllowedError') {
    return 'カメラの使用が許可されていません'
  }
  return '予期しないエラーが発生しました'
}
