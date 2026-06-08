/**
 * script.service.ts
 * Uses the configured LLM provider to generate a VideoScript JSON from a template prompt.
 */
import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { getProviderById } from '../../shared/provider-config'
import type { VideoScript } from '../../shared/ipc-types'

export async function generateScript(
  promptText: string,
  providerId: string,
  apiKey: string,
  modelName: string,
  cloudflareAccountId?: string,
): Promise<VideoScript> {
  const provider = getProviderById(providerId)
  if (!provider) throw new Error(`Unknown LLM provider: "${providerId}". Check Settings.`)

  const systemPrompt = `You are a professional short-form video scriptwriter.
You always respond with ONLY valid JSON — no markdown code blocks, no explanation text, just the raw JSON object.
The JSON must exactly match the VideoScript schema provided in the user message.`

  let rawJson = ''

  if (providerId === 'anthropic') {
    const client = new Anthropic({ apiKey })
    const msg = await client.messages.create({
      model: modelName,
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: 'user', content: promptText }],
    })
    rawJson = (msg.content[0] as { type: 'text'; text: string }).text
  } else {
    let baseURL = provider.baseUrl
    if (provider.requiresAccountId) {
      if (!cloudflareAccountId) throw new Error('Cloudflare Account ID required. Check Settings.')
      baseURL = baseURL.replace('{account_id}', cloudflareAccountId)
    }

    const client = new OpenAI({ apiKey, baseURL })
    const completion = await client.chat.completions.create({
      model: modelName,
      max_tokens: 2048,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: promptText },
      ],
      response_format: { type: 'json_object' },
    })
    rawJson = completion.choices[0]?.message?.content ?? ''
  }

  // Strip markdown code fences if the model added them anyway
  const cleaned = rawJson.replace(/^```(?:json)?\n?/m, '').replace(/```\s*$/m, '').trim()

  let parsed: VideoScript
  try {
    parsed = JSON.parse(cleaned) as VideoScript
  } catch (err) {
    throw new Error(`LLM returned invalid JSON. Raw output:\n${rawJson.slice(0, 500)}`)
  }

  if (!parsed.scenes || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
    throw new Error('LLM returned a script with no scenes.')
  }

  return parsed
}
