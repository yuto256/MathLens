import model from '../config/model.txt?raw'
import systemPrompt from '../config/system-prompt.txt?raw'

const MODEL = model.trim()
const SYSTEM_PROMPT = systemPrompt.trim()

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models'

export class ApiKeyError extends Error {}

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[]
  error?: { message?: string }
}

export async function recognize(imageBase64: string, apiKey: string): Promise<string> {
  let res: Response
  try {
    res = await fetch(`${ENDPOINT}/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: 'user',
            parts: [{ inlineData: { mimeType: 'image/jpeg', data: imageBase64 } }]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: { latex: { type: 'STRING' } },
            required: ['latex']
          }
        }
      })
    })
  } catch {
    throw new Error('ネットワークに接続できません')
  }

  const data: GeminiResponse = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      throw new ApiKeyError(data.error?.message ?? 'API キーが無効です')
    }
    throw new Error(data.error?.message ?? '読み取りに失敗しました')
  }

  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? ''
  try {
    const latex = JSON.parse(text).latex
    if (typeof latex !== 'string' || !latex.trim()) throw new Error()
    return stripFences(latex.trim())
  } catch {
    throw new Error('読み取りに失敗しました')
  }
}

function stripFences(s: string): string {
  return s.replace(/^```(?:latex)?\s*/i, '').replace(/\s*```$/, '')
}
