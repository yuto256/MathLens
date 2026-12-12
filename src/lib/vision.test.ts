import { describe, expect, it, vi } from 'vitest'
import { RecognitionError, recognize } from './vision'

function respondWith(status: number, body: unknown): typeof fetch {
  return vi.fn(async () =>
    new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
  ) as unknown as typeof fetch
}

const candidate = (text: string) => ({
  candidates: [{ content: { parts: [{ text }] } }]
})

const base = { imageBase64: 'abc', apiKey: 'key-123' }

describe('recognize', () => {
  it('returns the expressions from a well-formed response', async () => {
    const expressions = ['x^2 + 1', '\\frac{a}{b}']
    const result = await recognize({
      ...base,
      fetchImpl: respondWith(200, candidate(JSON.stringify({ expressions })))
    })
    expect(result).toEqual(expressions)
  })

  it('posts the model, key, image and system prompt', async () => {
    const fetchImpl = respondWith(200, candidate(JSON.stringify({ expressions: ['a'] })))
    await recognize({ ...base, fetchImpl })

    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(url).toContain('gemini-3.5-flash-lite:generateContent')
    expect(url).toContain('key=key-123')
    const body = JSON.parse(init.body)
    expect(body.contents[0].parts[0].inlineData).toEqual({ mimeType: 'image/jpeg', data: 'abc' })
    expect(body.systemInstruction.parts[0].text.length).toBeGreaterThan(0)
    expect(body.generationConfig.responseMimeType).toBe('application/json')
    expect(body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'MINIMAL' })
    expect(body.generationConfig.maxOutputTokens).toBe(4096)
  })

  it('strips code fences the model may add', async () => {
    const text = JSON.stringify({ expressions: ['```latex\nx^2\n```', '\\sum_{i=0}^n i'] })
    const result = await recognize({ ...base, fetchImpl: respondWith(200, candidate(text)) })
    expect(result).toEqual(['x^2', '\\sum_{i=0}^n i'])
  })

  it('drops blank expressions but fails when nothing remains', async () => {
    const blank = await recognize({
      ...base,
      fetchImpl: respondWith(200, candidate(JSON.stringify({ expressions: ['  ', ''] })))
    }).catch((error: unknown) => error)
    expect(blank).toBeInstanceOf(RecognitionError)
    expect((blank as RecognitionError).kind).toBe('response')
  })

  it.each([400, 401, 403])('classifies HTTP %i as an API-key error', async (status) => {
    const error = await recognize({
      ...base,
      fetchImpl: respondWith(status, { error: { message: 'API key not valid' } })
    }).catch((reason: unknown) => reason)
    expect(error).toBeInstanceOf(RecognitionError)
    expect((error as RecognitionError).kind).toBe('auth')
  })

  it('classifies 429 and 5xx as retryable', async () => {
    const rate = await recognize({ ...base, fetchImpl: respondWith(429, {}) }).catch((e) => e)
    const server = await recognize({ ...base, fetchImpl: respondWith(503, {}) }).catch((e) => e)
    expect((rate as RecognitionError).kind).toBe('rateLimit')
    expect((server as RecognitionError).kind).toBe('server')
  })

  it('reports network failures, but lets aborts through untouched', async () => {
    const offline = await recognize({
      ...base,
      fetchImpl: vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }) as unknown as typeof fetch
    }).catch((e) => e)
    expect((offline as RecognitionError).kind).toBe('network')

    const controller = new AbortController()
    controller.abort()
    const abort = await recognize({
      ...base,
      signal: controller.signal,
      fetchImpl: vi.fn(async () => {
        throw new DOMException('aborted', 'AbortError')
      }) as unknown as typeof fetch
    }).catch((e) => e)
    expect(abort).toBeInstanceOf(DOMException)
  })

  it('rejects a response that is not JSON', async () => {
    const error = await recognize({ ...base, fetchImpl: respondWith(200, candidate('not json')) }).catch(
      (e) => e
    )
    expect((error as RecognitionError).kind).toBe('response')
  })
})
