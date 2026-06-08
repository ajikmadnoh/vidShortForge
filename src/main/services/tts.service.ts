/**
 * tts.service.ts
 *
 * Text-to-speech with three backends:
 *   1. edge-tts   — FREE, no API key, Microsoft Edge voices (Malay, Indonesian, Mandarin, Tamil, English++)
 *   2. openai-tts — Paid, simple integration, English-centric
 *   3. elevenlabs — Paid, highest quality, multilingual
 */
import fs from 'fs'
import path from 'path'
import { execFile } from 'child_process'
import OpenAI from 'openai'
import axios from 'axios'

// ── Edge-TTS (FREE) ───────────────────────────────────────────────────────────
// Uses the msedge-tts npm package — wraps Microsoft Edge's online TTS service.
// No API key, no account, completely free. Supports all 5 app languages.

async function synthesizeEdgeTTS(
  text: string,
  outputPath: string,
  voice: string,
): Promise<void> {
  try {
    // Dynamic import since msedge-tts uses ESM or may not be available
    const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts')
    const tts = new MsEdgeTTS()
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)

    // Write to file
    const readable = tts.toStream(text)
    const chunks: Buffer[] = []
    await new Promise<void>((resolve, reject) => {
      readable.on('data', (chunk: Buffer) => chunks.push(chunk))
      readable.on('end', () => {
        fs.writeFileSync(outputPath, Buffer.concat(chunks))
        resolve()
      })
      readable.on('error', reject)
    })
  } catch (importErr) {
    // Fallback: try calling edge-tts Python CLI if msedge-tts not installed
    await synthesizeEdgeTTSPython(text, outputPath, voice)
  }
}

async function synthesizeEdgeTTSPython(
  text: string,
  outputPath: string,
  voice: string,
): Promise<void> {
  // Write text to a temp file to avoid shell escaping issues with special chars
  const tmpTxt = outputPath + '.tmp.txt'
  fs.writeFileSync(tmpTxt, text, 'utf-8')

  await new Promise<void>((resolve, reject) => {
    execFile(
      'python3',
      ['-m', 'edge_tts', '--voice', voice, '--file', tmpTxt, '--write-media', outputPath],
      { timeout: 30000 },
      (err) => {
        try { fs.unlinkSync(tmpTxt) } catch { /* ignore */ }
        if (err) reject(new Error(`edge-tts Python fallback failed: ${err.message}\nInstall: pip install edge-tts OR npm install msedge-tts`))
        else resolve()
      },
    )
  })
}

// ── OpenAI TTS ────────────────────────────────────────────────────────────────

async function synthesizeOpenAI(
  text: string,
  outputPath: string,
  voice: string,
  apiKey: string,
): Promise<void> {
  const client = new OpenAI({ apiKey })
  const validVoices = ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'] as const
  type V = typeof validVoices[number]
  const safeVoice = (validVoices.includes(voice as V) ? voice : 'nova') as V

  const response = await client.audio.speech.create({
    model: 'tts-1',
    voice: safeVoice,
    input: text,
    response_format: 'mp3',
    speed: 1.05,
  })
  fs.writeFileSync(outputPath, Buffer.from(await response.arrayBuffer()))
}

// ── ElevenLabs ────────────────────────────────────────────────────────────────

async function synthesizeElevenLabs(
  text: string,
  outputPath: string,
  voiceId: string,
  apiKey: string,
): Promise<void> {
  const response = await axios.post(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      text,
      model_id: 'eleven_turbo_v2_5',
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true },
    },
    {
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      responseType: 'arraybuffer',
    },
  )
  fs.writeFileSync(outputPath, Buffer.from(response.data as ArrayBuffer))
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function synthesizeSpeech(
  text: string,
  outputPath: string,
  provider: string,
  voice: string,
  apiKey: string,
): Promise<void> {
  if (!text.trim()) {
    // Write 0.5s silence as fallback for empty narration
    await writeSilence(outputPath)
    return
  }

  switch (provider) {
    case 'edge-tts':
      await synthesizeEdgeTTS(text, outputPath, voice)
      break
    case 'openai-tts':
      await synthesizeOpenAI(text, outputPath, voice, apiKey)
      break
    case 'elevenlabs':
      await synthesizeElevenLabs(text, outputPath, voice, apiKey)
      break
    default:
      throw new Error(`Unknown TTS provider: "${provider}". Supported: edge-tts, openai-tts, elevenlabs`)
  }
}

// ── Silence fallback ──────────────────────────────────────────────────────────
// Minimal valid MP3 (44 bytes) representing 0.5s silence — avoids crashes
// when a scene has empty narration.

async function writeSilence(outputPath: string): Promise<void> {
  // 44-byte ID3v2 + 1 empty MPEG frame
  const silence = Buffer.from(
    'FFFBE400000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    'hex',
  )
  fs.writeFileSync(outputPath, silence)
}
