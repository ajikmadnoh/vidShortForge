/**
 * run-once.ts — headless one-shot video generation (no Electron GUI).
 * Replicates generate.ipc.ts using the same services + stored settings.
 */
import fs from 'fs'
import path from 'path'
import os from 'os'

import { getTemplateById } from '../src/shared/templates'
import { buildLanguageInstruction, getLanguage } from '../src/shared/languages'
import type { VideoScript } from '../src/shared/ipc-types'

import { generateScript } from '../src/main/services/script.service'
import { synthesizeSpeech } from '../src/main/services/tts.service'
import { generateImage } from '../src/main/services/image.service'
import { assembleVideo, SceneAsset } from '../src/main/services/video.service'
import { buildSRT, writeSRTFile, getAudioDuration } from '../src/main/services/subtitle.service'

// ── Stored settings (from %APPDATA%/vidshortforge/config.json) ────────────────
const cfgPath = path.join(process.env.APPDATA || '', 'vidshortforge', 'config.json')
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as Record<string, string>
const providerKeys = JSON.parse(cfg.providerApiKeys || '{}') as Record<string, string>

const llmProvider = cfg.selectedProvider || 'groq'
const llmModel = cfg.selectedModel || 'llama-3.3-70b-versatile'
const llmApiKey = providerKeys[llmProvider] || ''
const imageProvider = cfg.imageProvider || 'pollinations'
const ttsProvider = cfg.ttsProvider || 'edge-tts'
const ttsVoice = cfg.ttsVoice || 'ms-MY-OsmanNeural'
const language = cfg.language || 'ms-MY'

// ── Form data → Problem→Solution template ─────────────────────────────────────
const templateId = 'problem-solution'
const formData: Record<string, string> = {
  problem:
    'Cara tukar kerja dari Technician ke Consultant Cybersecurity. ' +
    'Buat kerja technical IT configuration & cybersecurity solution sampai dah expert, ' +
    'tapi position masih Technician dengan gaji kecik RM2,500 walaupun dah kerja bertahun.',
  solution:
    'Ambil professional certificate / training dari industry experts, dan belajar ' +
    'keyword industri yang lebih tinggi. Kerja yang sama — config firewall rules, MFA, ' +
    'account AAA — sebenarnya ada term lebih tinggi macam Zero Trust dan SASE. ' +
    'Bila kita guna bahasa industri yang tinggi, orang nampak nilai kita pun tinggi, ' +
    'dan boleh tukar position title.',
  outcome: 'Gaji naik dari RM2,500 ke RM5,000 dan tukar title jadi Cybersecurity Consultant.',
  productOrTool: 'Professional certificate / training dari industry experts',
  ctaMessage: 'Follow for Cybersecurity tips',
}

// ── Live timer helpers ────────────────────────────────────────────────────────
function elapsed(startMs: number): string {
  const s = Math.floor((Date.now() - startMs) / 1000)
  const m = Math.floor(s / 60)
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`
}
function stepLog(startMs: number, msg: string) {
  console.log(`[${elapsed(startMs)}] ${msg}`)
}

async function main() {
  const startMs = Date.now()
  console.log('='.repeat(60))
  console.log('  VidShortForge — Video Generator')
  console.log('='.repeat(60))
  console.log(`  LLM      : ${llmProvider} / ${llmModel}`)
  console.log(`  Images   : ${imageProvider}`)
  console.log(`  Voice    : ${ttsProvider} / ${ttsVoice}`)
  console.log(`  Language : ${language}`)
  console.log(`  Started  : ${new Date().toLocaleTimeString()}`)
  console.log('-'.repeat(60))

  const outputDir = (cfg.outputDirectory || '').trim() ||
    path.join(os.homedir(), 'Videos', 'VidShortForge')
  fs.mkdirSync(outputDir, { recursive: true })
  const jobDir = path.join(os.tmpdir(), 'vidshortforge', `job_${Date.now()}`)
  fs.mkdirSync(jobDir, { recursive: true })

  const template = getTemplateById(templateId)!
  const fullPrompt = `${buildLanguageInstruction(language)}\n\n${template.buildScriptPrompt(formData)}`

  // 1. Script
  stepLog(startMs, '[1/5] Generating script...')
  const script: VideoScript = await generateScript(fullPrompt, llmProvider, llmApiKey, llmModel)
  stepLog(startMs, `[1/5] ✅ Script ready: "${script.title}" (${script.scenes.length} scenes)`)
  console.log()
  script.scenes.forEach((s, i) => {
    console.log(`       Scene ${i + 1}: ${s.narration.slice(0, 70)}${s.narration.length > 70 ? '...' : ''}`)
  })
  console.log()

  // 2. Images
  stepLog(startMs, `[2/5] Generating ${script.scenes.length} images (${imageProvider})...`)
  if (imageProvider === 'pollinations') {
    console.log('       NOTE: Pollinations free tier = 1 request at a time. Each image may take 30-90s.')
    console.log('       Tip : Upgrade to fal.ai in Settings for faster generation ($0.003/image).')
    console.log()
  }
  const imagePaths: string[] = []
  const imageDelay = imageProvider === 'pollinations' ? 12000 : 0
  for (let i = 0; i < script.scenes.length; i++) {
    if (imageDelay && i > 0) {
      process.stdout.write(`[${elapsed(startMs)}]        Waiting 12s before next image to avoid rate limit...`)
      await new Promise((r) => setTimeout(r, imageDelay))
      process.stdout.write('\r' + ' '.repeat(70) + '\r')
    }
    const p = path.join(jobDir, `scene_${i}.jpg`)
    process.stdout.write(`[${elapsed(startMs)}]        Requesting image ${i + 1}/${script.scenes.length}...`)
    await generateImage(script.scenes[i].imagePrompt, p, imageProvider, '', '', '', '')
    const sizeKb = Math.round(fs.statSync(p).size / 1024)
    process.stdout.write('\r' + ' '.repeat(70) + '\r')
    stepLog(startMs, `[2/5] ✅ Image ${i + 1}/${script.scenes.length} ready (${sizeKb} KB)`)
  }
  console.log()

  // 3. TTS
  stepLog(startMs, `[3/5] Generating ${script.scenes.length} voiceover clips (${ttsProvider})...`)
  const audioPaths: string[] = []
  const audioDurations: number[] = []
  for (let i = 0; i < script.scenes.length; i++) {
    const p = path.join(jobDir, `scene_${i}.mp3`)
    await synthesizeSpeech(script.scenes[i].narration, p, ttsProvider, ttsVoice, '')
    const dur = await getAudioDuration(p)
    audioDurations.push(dur)
    audioPaths.push(p)
    stepLog(startMs, `[3/5] ✅ Audio ${i + 1}/${script.scenes.length} ready (${dur.toFixed(1)}s)`)
  }
  const totalAudio = audioDurations.reduce((a, b) => a + b, 0)
  console.log(`\n       Total video length: ~${totalAudio.toFixed(1)}s\n`)

  // 4. Assemble
  stepLog(startMs, '[4/5] Assembling video with FFmpeg...')
  const safeTitle = (script.title || 'video')
    .replace(/[^a-zA-Z0-9 \-_]/g, '').replace(/\s+/g, '_').slice(0, 60) || 'video'
  const timestamp = new Date().toISOString().slice(0, 10)
  const outputPath = path.join(outputDir, `${safeTitle}_${language}_${timestamp}.mp4`)
  const assets: SceneAsset[] = script.scenes.map((s, i) => ({
    imagePath: imagePaths[i], audioPath: audioPaths[i], overlayText: s.overlayText || undefined,
  }))
  await assembleVideo(assets, outputPath, (pct) => {
    process.stdout.write(`\r[${elapsed(startMs)}]        FFmpeg progress: ${Math.round(pct)}%   `)
  })
  process.stdout.write('\n')
  const videoSizeMb = (fs.statSync(outputPath).size / (1024 * 1024)).toFixed(1)
  stepLog(startMs, `[4/5] ✅ Video assembled (${videoSizeMb} MB)`)
  console.log()

  // 5. SRT
  stepLog(startMs, '[5/5] Writing subtitles (.srt)...')
  const srtPath = writeSRTFile(buildSRT(script.scenes, audioDurations), outputPath, getLanguage(language).srtEncoding)
  stepLog(startMs, '[5/5] ✅ Subtitles written')

  try { fs.rmSync(jobDir, { recursive: true, force: true }) } catch { /* ignore */ }

  // Summary
  const totalTime = elapsed(startMs)
  console.log()
  console.log('='.repeat(60))
  console.log('  ✅ VIDEO GENERATION COMPLETE')
  console.log('='.repeat(60))
  console.log(`  Title       : ${script.title}`)
  console.log(`  Scenes      : ${script.scenes.length}`)
  console.log(`  Duration    : ~${totalAudio.toFixed(1)}s`)
  console.log(`  File size   : ${videoSizeMb} MB`)
  console.log(`  Total time  : ${totalTime}`)
  console.log(`  Finished at : ${new Date().toLocaleTimeString()}`)
  console.log('-'.repeat(60))
  console.log(`  VIDEO : ${outputPath}`)
  console.log(`  SRT   : ${srtPath}`)
  console.log('='.repeat(60))
  console.log()
  console.log('  Open the video file above to review your Short.')
  console.log('  Ready to upload to YouTube / TikTok / Instagram Reels.')
  console.log()
}

main().catch((e) => { console.error('\n❌ FAILED:', e.message || e); process.exit(1) })
