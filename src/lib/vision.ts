import modelConfig from '../config/model.txt?raw'
import systemPromptConfig from '../config/system-prompt.txt?raw'

/**
 * Recognition client: one photo in, a list of LaTeX expressions out.
 * Talks to the Gemini API (generateContent) with structured JSON output.
 */

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models'
// The model is config (src/config/model.txt). It defaults to the Flash-Lite
// tier: the previous 31B Gemma served requests far more slowly, while this
// transcription task needs perception, not deep reasoning. MINIMAL thinking
// below is the Flash-Lite default and is not supported by every model, so
// keep the pair in sync when swapping models.
const MODEL = modelConfig.trim()
const SYSTEM_PROMPT = systemPromptConfig.trim()

type ErrorKind = 'auth' | 'network' | 'rateLimit' | 'server' | 'response'

/** A failure the UI can show to the person holding the phone. */
export class RecognitionError extends Error {
  readonly kind: ErrorKind

  constructor(kind: ErrorKind, message: string) {
    super(message)
    this.name = 'RecognitionError'
    this.kind = kind
  }
}

type GenerateContentResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[]
  error?: { message?: string }
}

export type RecognizeOptions = {
  imageBase64: string
  apiKey: string
  signal?: AbortSignal
  /** Defaults to the global `fetch`; replaceable for tests. */
  fetchImpl?: typeof fetch
}

export async function recognize({
  imageBase64,
  apiKey,
  signal,
  fetchImpl = fetch
}: RecognizeOptions): Promise<string[]> {
  const response = await postGenerateContent({ imageBase64, apiKey, signal, fetchImpl })
  return parseExpressions(await readCandidateText(response))
}

function postGenerateContent({
  imageBase64,
  apiKey,
  signal,
  fetchImpl
}: Required<Pick<RecognizeOptions, 'imageBase64' | 'apiKey' | 'fetchImpl'>> &
  Pick<RecognizeOptions, 'signal'>): Promise<Response> {
  const url = `${API_ROOT}/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [
      {
        role: 'user',
        parts: [{ inlineData: { mimeType: 'image/jpeg', data: imageBase64 } }]
      }
    ],
    generationConfig: {
      temperature: 0,
      // Cap the answer well above anything one photo can contain, so a
      // runaway generation cannot burn the model's full output budget
      // (and the person's patience) token by token.
      maxOutputTokens: 4096,
      thinkingConfig: { thinkingLevel: 'MINIMAL' },
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: { expressions: { type: 'ARRAY', items: { type: 'STRING' } } },
        required: ['expressions']
      }
    }
  }

  return fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify(body)
  }).catch((error: unknown) => {
    if (signal?.aborted) throw error
    throw new RecognitionError('network', 'ネットワークに接続できません')
  })
}

async function readCandidateText(response: Response): Promise<string> {
  const data: GenerateContentResponse = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw classifyHttpError(response.status, data.error?.message)
  }

  return (
    data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? ''
  )
}

function classifyHttpError(status: number, apiMessage: string | undefined): RecognitionError {
  if (status === 400 || status === 401 || status === 403) {
    return new RecognitionError('auth', apiMessage || 'API キーが無効です')
  }
  if (status === 429) {
    return new RecognitionError('rateLimit', 'リクエストが集中しています。少し待ってから再試行してください')
  }
  if (status >= 500) {
    return new RecognitionError('server', 'サーバーが混み合っています。少し待ってから再試行してください')
  }
  return new RecognitionError('response', apiMessage || '読み取りに失敗しました')
}

function parseExpressions(text: string): string[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new RecognitionError('response', '読み取りに失敗しました')
  }

  const list = (parsed as { expressions?: unknown } | null)?.expressions
  if (!Array.isArray(list)) {
    throw new RecognitionError('response', '読み取りに失敗しました')
  }

  const expressions = list
    .filter((value): value is string => typeof value === 'string')
    .map((value) => stripCodeFences(value).trim())
    .filter((value) => value.length > 0)

  if (expressions.length === 0) {
    throw new RecognitionError('response', '数式が検出できませんでした')
  }
  return expressions
}

/** The model occasionally wraps output in ```latex fences despite the schema. */
function stripCodeFences(text: string): string {
  return text.replace(/```[a-zA-Z]*\s*/g, '').replace(/```/g, '')
}
