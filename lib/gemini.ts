export interface GeneratedContent {
  description: string
  seo_title: string
  bullet_points: string[]
  tags: string[]
}

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'
const MODEL = 'liquid/lfm-2.5-1.2b-instruct:free'

function buildPrompt(fabricName: string, features: string): string {
  return `You are a product copywriter. Generate a fabric product listing.

Fabric: ${fabricName}
Features: ${features}

Output a JSON object with these 4 keys:
- "description": 2-3 sentences, persuasive, benefit-driven, sensory language, premium US ecommerce tone
- "seo_title": keyword-rich SEO title under 70 characters
- "bullet_points": array of 5 strings, each a specific customer benefit
- "tags": array of 6 strings, real keywords like material type, color, usage, style

Return ONLY the JSON object. No explanation, no markdown.`
}

function extractJSON(text: string): string {
  // Strip markdown code blocks
  let cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/, '')
    .replace(/\s*```$/, '')
    .trim()

  // Extract JSON object if there's surrounding text
  const match = cleaned.match(/\{[\s\S]*\}/)
  if (match) return match[0]

  return cleaned
}

export async function generateFabricDescription(
  fabricName: string,
  features: string
): Promise<GeneratedContent> {
  const prompt = buildPrompt(fabricName, features)
  let lastError: Error | null = null

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://fabric-ai.app',
          'X-Title': 'Fabric AI',
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: 'system',
              content: 'You are a JSON API. You ONLY output valid JSON objects. Never output plain text, markdown, or explanations. Every response must start with { and end with }.',
            },
            { role: 'user', content: prompt },
          ],
          temperature: 0.8,
          max_tokens: 800,
        }),
      })

      if (!res.ok) {
        const errBody = await res.text()
        throw new Error(`OpenRouter error ${res.status}: ${errBody}`)
      }

      const data = await res.json()
      const rawText: string = data?.choices?.[0]?.message?.content

      if (!rawText) {
        throw new Error('Empty response from OpenRouter')
      }

      console.log(`[attempt ${attempt + 1}] raw response:`, rawText.slice(0, 500))

      const cleaned = extractJSON(rawText)
      let parsed: unknown
      try {
        parsed = JSON.parse(cleaned)
      } catch {
        throw new Error(`JSON parse failed. Raw: ${rawText.slice(0, 300)}`)
      }

      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof (parsed as Record<string, unknown>).description !== 'string' ||
        typeof (parsed as Record<string, unknown>).seo_title !== 'string' ||
        !Array.isArray((parsed as Record<string, unknown>).bullet_points) ||
        !Array.isArray((parsed as Record<string, unknown>).tags)
      ) {
        throw new Error(`Invalid JSON structure. Keys found: ${Object.keys(parsed as object).join(', ')}`)
      }

      return parsed as GeneratedContent
    } catch (err) {
      lastError = err as Error
      console.error(`OpenRouter attempt ${attempt + 1} failed:`, lastError.message)
      if (attempt < 2) await new Promise(r => setTimeout(r, 1500))
    }
  }

  throw new Error(`Failed to generate valid content after 3 attempts: ${lastError?.message}`)
}
