/**
 * image.service.ts
 *
 * Image generation backends:
 *   1. pollinations  — FREE, no API key (pollinations.ai)
 *   2. openai-dalle3 — Paid, DALL-E 3
 *   3. fal-flux-schnell / fal-flux-pro — Paid, fal.ai
 *   4. cloudflare-ai — FREE tier (10K neurons/day)
 */
import fs from 'fs'
import axios, { AxiosError, AxiosRequestConfig } from 'axios'
import OpenAI from 'openai'
import { logError, info, warn } from './logger.service'

const TAG = 'image'

function wrapPrompt(p: string): string {
  return `${p}. Vertical portrait orientation 9:16 for phone screens and YouTube Shorts, vibrant engaging visuals, high contrast, no watermarks.`
}

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)) }

// ── Axios error extractor ─────────────────────────────────────────────────────

function extractAxiosError(err: unknown, provider: string, url: string): Error {
  if ((err as AxiosError).isAxiosError) {
    const ae     = err as AxiosError
    const status = ae.response?.status
    let body = ''
    try {
      const data = ae.response?.data
      if (Buffer.isBuffer(data)) body = data.toString('utf-8').slice(0, 600)
      else if (typeof data === 'string') body = data.slice(0, 600)
      else body = JSON.stringify(data).slice(0, 600)
    } catch { /* ignore */ }

    // Parse queue-full from x402 Pollinations response
    const isPollinationsQueueFull =
      provider === 'pollinations' &&
      status === 402 &&
      body.includes('Queue full')

    let hint = ''
    if (isPollinationsQueueFull) {
      hint = ' → Pollinations queue full (free tier: 1 concurrent request per IP). The app will retry automatically.'
    } else if (status === 402) {
      hint = ' → Payment required: check API credits.'
    } else if (status === 401) {
      hint = ' → Invalid or missing API key.'
    } else if (status === 429) {
      hint = ' → Rate limited. Wait a moment.'
    } else if (status === 403) {
      hint = ' → API key lacks permission for this endpoint.'
    }

    return new Error(
      `[${provider}] HTTP ${status} from ${url}${hint}` +
      (body ? `\nAPI response: ${body}` : ''),
    )
  }
  return err instanceof Error ? err : new Error(String(err))
}

// ── 1. Pollinations.ai — FREE ─────────────────────────────────────────────────
// Free tier allows 1 concurrent request per IP.
// We retry up to MAX_RETRIES times with exponential backoff on queue-full (402).

const POLLINATIONS_MAX_RETRIES = 20
const POLLINATIONS_BASE_DELAY  = 8000   // 8s first wait, doubles each retry

async function generatePollinations(prompt: string, outputPath: string): Promise<void> {
  const seed    = Math.floor(Math.random() * 99999)
  const encoded = encodeURIComponent(prompt)
  const baseUrl = `https://image.pollinations.ai/prompt/${encoded}`
  const params  = new URLSearchParams({
    width:   '608',
    height:  '1080',
    nologo:  'true',
    enhance: 'true',
    seed:    String(seed),
    model:   'flux',
  })
  const fullUrl = `${baseUrl}?${params}`

  for (let attempt = 1; attempt <= POLLINATIONS_MAX_RETRIES; attempt++) {
    info(TAG, `Pollinations attempt ${attempt}/${POLLINATIONS_MAX_RETRIES}`, { url: fullUrl.slice(0, 120) })

    try {
      const response = await axios.get(fullUrl, {
        responseType: 'arraybuffer',
        timeout: 120_000,
        headers: {
          'User-Agent': 'VidShortForge/1.0',
          'Accept': 'image/jpeg,image/png,image/*',
        },
        // Treat 402 as a response (not an error) so we can inspect the body
        validateStatus: (s) => (s >= 200 && s < 300) || s === 402,
      })

      if (response.status === 402) {
        // Queue full — extract message and retry after backoff
        const rawBody = Buffer.from(response.data as ArrayBuffer).toString('utf-8')
        let bodyMsg = rawBody.slice(0, 200)
        try { bodyMsg = (JSON.parse(rawBody) as { error: string }).error ?? bodyMsg } catch { /* ignore */ }

        warn(TAG, `Pollinations queue full (attempt ${attempt}): ${bodyMsg}`)

        if (attempt === POLLINATIONS_MAX_RETRIES) {
          throw new Error(
            `[pollinations] Queue full after ${POLLINATIONS_MAX_RETRIES} retries.\n` +
            `${bodyMsg}\n` +
            `Tip: wait a few seconds between generating scenes, or use fal.ai Flux Schnell ($0.003/img).`,
          )
        }

        const delay = POLLINATIONS_BASE_DELAY * Math.pow(1.8, attempt - 1)
        warn(TAG, `Retrying in ${Math.round(delay / 1000)}s…`)
        await sleep(delay)
        continue
      }

      // Success
      fs.writeFileSync(outputPath, Buffer.from(response.data as ArrayBuffer))
      info(TAG, `Pollinations OK (attempt ${attempt}) — ${(response.data as Buffer).length} bytes`)
      return

    } catch (err) {
      // Network error or non-402 HTTP error
      if ((err as Error).message?.includes('Queue full')) throw err  // already formatted above
      logError(TAG, `Pollinations network error (attempt ${attempt})`, err)
      if (attempt === POLLINATIONS_MAX_RETRIES) {
        throw extractAxiosError(err, 'pollinations', baseUrl)
      }
      await sleep(POLLINATIONS_BASE_DELAY)
    }
  }
}

// ── 2. OpenAI DALL-E 3 ────────────────────────────────────────────────────────

async function generateDalle3(prompt: string, outputPath: string, apiKey: string): Promise<void> {
  if (!apiKey) throw new Error('[openai-dalle3] No OpenAI API key. Settings → Image Generation.')
  info(TAG, 'DALL-E 3 request')
  try {
    const client   = new OpenAI({ apiKey })
    const response = await client.images.generate({
      model: 'dall-e-3', prompt, n: 1,
      size: '1024x1792', quality: 'standard', response_format: 'url',
    })
    const imageUrl = response.data[0]?.url
    if (!imageUrl) throw new Error('DALL-E 3 returned no image URL')
    const img = await axios.get(imageUrl, { responseType: 'arraybuffer', timeout: 60_000 })
    fs.writeFileSync(outputPath, Buffer.from(img.data as ArrayBuffer))
    info(TAG, 'DALL-E 3 OK')
  } catch (err) {
    logError(TAG, 'DALL-E 3 failed', err)
    if ((err as AxiosError).isAxiosError) throw extractAxiosError(err, 'openai-dalle3', 'https://api.openai.com/v1/images/generations')
    throw err
  }
}

// ── 3. fal.ai Flux ────────────────────────────────────────────────────────────

async function generateFalFlux(
  prompt: string, outputPath: string, apiKey: string, modelPath: string,
): Promise<void> {
  if (!apiKey) throw new Error(`[fal.ai] No fal.ai API key. Settings → Image Generation.`)
  info(TAG, `fal.ai ${modelPath} request`)
  const queueUrl = `https://queue.fal.run/${modelPath}`

  try {
    const submit = await axios.post(
      queueUrl,
      { prompt, image_size: { width: 608, height: 1080 }, num_inference_steps: modelPath.includes('schnell') ? 4 : 28, num_images: 1, enable_safety_checker: true },
      { headers: { Authorization: `Key ${apiKey}`, 'Content-Type': 'application/json' } },
    )
    const requestId  = submit.data.request_id as string
    const statusBase = `https://queue.fal.run/${modelPath}/requests/${requestId}`

    for (let i = 0; i < 60; i++) {
      await sleep(2000)
      const s = await axios.get(`${statusBase}/status`, { headers: { Authorization: `Key ${apiKey}` } })
      if (s.data.status === 'COMPLETED') break
      if (s.data.status === 'FAILED') throw new Error(`fal.ai job failed: ${JSON.stringify(s.data)}`)
    }

    const result   = await axios.get(statusBase, { headers: { Authorization: `Key ${apiKey}` } })
    const imageUrl = result.data.images?.[0]?.url as string
    if (!imageUrl) throw new Error('fal.ai returned no image URL')
    const img = await axios.get(imageUrl, { responseType: 'arraybuffer', timeout: 60_000 })
    fs.writeFileSync(outputPath, Buffer.from(img.data as ArrayBuffer))
    info(TAG, 'fal.ai OK')
  } catch (err) {
    logError(TAG, `fal.ai ${modelPath} failed`, err, { modelPath })
    throw extractAxiosError(err, `fal.ai/${modelPath}`, queueUrl)
  }
}

// ── 4. Cloudflare Workers AI ──────────────────────────────────────────────────

async function generateCloudflare(
  prompt: string, outputPath: string, apiKey: string, accountId: string,
): Promise<void> {
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`
  info(TAG, 'Cloudflare AI request')
  try {
    const response = await axios.post(
      url,
      { prompt, num_steps: 4 },
      { headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, responseType: 'arraybuffer' } as AxiosRequestConfig,
    )
    fs.writeFileSync(outputPath, Buffer.from(response.data as ArrayBuffer))
    info(TAG, 'Cloudflare AI OK')
  } catch (err) {
    logError(TAG, 'Cloudflare AI failed', err)
    throw extractAxiosError(err, 'cloudflare-ai', url)
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function generateImage(
  imagePrompt: string,
  outputPath: string,
  provider: string,
  openAiKey: string,
  falApiKey: string,
  cloudflareApiKey?: string,
  cloudflareAccountId?: string,
): Promise<void> {
  const prompt = wrapPrompt(imagePrompt)
  info(TAG, `generateImage — provider: ${provider}`, { promptLen: imagePrompt.length })

  switch (provider) {
    case 'pollinations':
      await generatePollinations(prompt, outputPath); break
    case 'openai-dalle3':
      await generateDalle3(prompt, outputPath, openAiKey); break
    case 'fal-flux-schnell':
      await generateFalFlux(prompt, outputPath, falApiKey, 'fal-ai/flux/schnell'); break
    case 'fal-flux-pro':
      await generateFalFlux(prompt, outputPath, falApiKey, 'fal-ai/flux-pro/v1.1'); break
    case 'cloudflare-ai':
      if (!cloudflareApiKey || !cloudflareAccountId)
        throw new Error('Cloudflare AI requires an API token and Account ID in Settings.')
      await generateCloudflare(prompt, outputPath, cloudflareApiKey, cloudflareAccountId); break
    default:
      throw new Error(`Unknown image provider: "${provider}"`)
  }
}
