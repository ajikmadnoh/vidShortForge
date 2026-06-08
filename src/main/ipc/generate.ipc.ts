/**
 * generate.ipc.ts
 *
 * Full video generation pipeline:
 *   Script (LLM) → Images (AI) → Audio (TTS) → Subtitles (SRT/burn) → Video (FFmpeg)
 *
 * Language awareness: every step respects the user's selected language.
 * Subtitle modes: none | srt (sidecar) | burned (baked into MP4)
 */
import { ipcMain, shell, BrowserWindow, app } from 'electron'
import fs from 'fs'
import path from 'path'
import os from 'os'

import { getTemplateById } from '../../shared/templates'
import { buildPromptFromCustomTemplate } from '../../shared/custom-template'
import { buildLanguageInstruction, getLanguage } from '../../shared/languages'
import type {
  GenerateRequest,
  GenerateResult,
  GenerationStep,
  VideoScript,
} from '../../shared/ipc-types'

import { generateScript }    from '../services/script.service'
import { buildVSFProject, writeVSFFile, launchFrame } from '../services/frame.service'
import { synthesizeSpeech } from '../services/tts.service'
import { generateImage }    from '../services/image.service'
import { assembleVideo, SceneAsset } from '../services/video.service'
import {
  buildSRT,
  writeSRTFile,
  burnSubtitles,
  getAudioDuration,
} from '../services/subtitle.service'
import {
  getStoredSetting,
  getProviderApiKey,
  getSelectedProvider,
  getSelectedModel,
  getImageProvider,
  getTtsProvider,
  getTtsVoice,
} from './settings.ipc'

// ── Load custom template from userData ───────────────────────────────────────

function getCustomTemplate(id: string) {
  try {
    const p = path.join(app.getPath('userData'), 'custom-templates.json')
    if (!fs.existsSync(p)) return null
    const all = JSON.parse(fs.readFileSync(p, 'utf-8')) as { id: string; [k: string]: unknown }[]
    return all.find((t) => t.id === id) ?? null
  } catch { return null }
}

// ── Emit step helper ──────────────────────────────────────────────────────────

function emitStep(win: BrowserWindow | null, step: GenerationStep): void {
  win?.webContents.send('generate:step', step)
}

// ── Main handler ──────────────────────────────────────────────────────────────

export function registerGenerateIpc(): void {
  ipcMain.handle('generate:video', async (event, req: GenerateRequest): Promise<GenerateResult> => {
    const win = BrowserWindow.fromWebContents(event.sender)

    const step = (
      id: GenerationStep['id'],
      status: GenerationStep['status'],
      label: string,
      detail?: string,
      error?: string,
    ) => emitStep(win, { id, status, label, detail, error })

    try {
      // ── Settings ────────────────────────────────────────────────────────────
      const llmProvider   = getSelectedProvider()
      const llmModel      = getSelectedModel()
      const llmApiKey     = getProviderApiKey(llmProvider) ?? ''
      const cloudflareId  = getStoredSetting('cloudflareAccountId') ?? undefined

      const imageProvider = getImageProvider()
      // openAiKey is ONLY for OpenAI services — never fall back to a different provider's key
      const openAiKey  = getProviderApiKey('openai') ?? ''
      const falApiKey  = getStoredSetting('falApiKey') ?? ''
      const cfImageKey = getStoredSetting('cloudflareImageApiKey') ?? ''

      const ttsProvider = getTtsProvider()
      const ttsVoice    = getTtsVoice()
      const ttsKey =
        ttsProvider === 'elevenlabs' ? (getStoredSetting('elevenLabsApiKey') ?? '')
        : ttsProvider === 'openai-tts' ? openAiKey
        : ''  // edge-tts needs no key

      const language     = getStoredSetting('language') ?? 'en'
      const subtitleMode = getStoredSetting('subtitleMode') ?? 'srt'

      const outputDir = getStoredSetting('outputDirectory')?.trim()
        || path.join(app.getPath('videos'), 'VidShortForge')
      fs.mkdirSync(outputDir, { recursive: true })

      const jobDir = path.join(os.tmpdir(), 'vidshortforge', `job_${Date.now()}`)
      fs.mkdirSync(jobDir, { recursive: true })

      // ── Pre-flight validation ────────────────────────────────────────────────

      // LLM key (skip for no-key providers)
      const noKeyProviders = ['ovhcloud', 'llm7', 'ollama-local', 'lmstudio']
      if (!noKeyProviders.includes(llmProvider) && !llmApiKey) {
        return { success: false, error: 'No LLM API key configured. Open Settings → LLM → enter your API key.' }
      }

      // Image key
      if (imageProvider === 'openai-dalle3' && !openAiKey) {
        return { success: false, error: 'DALL-E 3 requires an OpenAI API key. Go to Settings → Image Generation → enter your OpenAI key, or switch to Pollinations (free, no key).' }
      }
      if ((imageProvider === 'fal-flux-schnell' || imageProvider === 'fal-flux-pro') && !falApiKey) {
        return { success: false, error: 'fal.ai Flux requires a fal.ai API key. Go to Settings → Image Generation → enter your fal.ai key, or switch to Pollinations (free, no key).' }
      }
      if (imageProvider === 'cloudflare-ai' && (!cfImageKey || !cloudflareId)) {
        return { success: false, error: 'Cloudflare AI Images requires a Cloudflare API token and Account ID. Go to Settings → Image Generation, or switch to Pollinations (free, no key).' }
      }

      // TTS key
      if (ttsProvider === 'openai-tts' && !openAiKey) {
        return { success: false, error: 'OpenAI TTS requires an OpenAI API key. Go to Settings → TTS, or switch to Edge-TTS (free, no key).' }
      }
      if (ttsProvider === 'elevenlabs' && !ttsKey) {
        return { success: false, error: 'ElevenLabs requires an API key. Go to Settings → TTS → enter your ElevenLabs key, or switch to Edge-TTS (free).' }
      }

      // Resolve template
      const builtIn = getTemplateById(req.templateId)
      const custom  = builtIn ? null : getCustomTemplate(req.templateId)
      if (!builtIn && !custom) {
        return { success: false, error: `Unknown template: "${req.templateId}"` }
      }
      const template = builtIn ?? {
        buildScriptPrompt: (formData: Record<string, string>) =>
          buildPromptFromCustomTemplate(
            custom as Parameters<typeof buildPromptFromCustomTemplate>[0],
            formData,
          ),
      }

      // ── Step 1: Script ──────────────────────────────────────────────────────
      step('script', 'active', 'Generating script…', language !== 'en' ? `Language: ${getLanguage(language).nativeName}` : undefined)

      // Inject language instruction into the prompt
      const basePrompt     = template.buildScriptPrompt(req.formData)
      const languageBlock  = buildLanguageInstruction(language)
      const fullPrompt     = `${languageBlock}\n\n${basePrompt}`

      let script: VideoScript
      try {
        script = await generateScript(fullPrompt, llmProvider, llmApiKey, llmModel, cloudflareId)
      } catch (err) {
        step('script', 'error', 'Script generation failed', undefined, String(err))
        return { success: false, error: `Script failed: ${err}` }
      }
      step('script', 'done', 'Script ready', `${script.scenes.length} scenes · ${getLanguage(language).name}`)

      // ── Step 2: Images ──────────────────────────────────────────────────────
      step('images', 'active', 'Generating scene images…', `0 / ${script.scenes.length}`)

      // Pollinations free tier: 1 concurrent request per IP.
      // Wait between scenes so we never hit the queue-full 402.
      const imageDelay = imageProvider === 'pollinations' ? 3000 : 0

      const imagePaths: string[] = []
      for (let i = 0; i < script.scenes.length; i++) {
        if (imageDelay > 0 && i > 0) await new Promise((r) => setTimeout(r, imageDelay))
        step('images', 'active', 'Generating scene images…', `${i + 1} / ${script.scenes.length}`)
        const imgPath = path.join(jobDir, `scene_${i}.jpg`)
        try {
          await generateImage(
            script.scenes[i].imagePrompt, imgPath, imageProvider,
            openAiKey, falApiKey, cfImageKey, cloudflareId,
          )
          imagePaths.push(imgPath)
        } catch (err) {
          step('images', 'error', 'Image generation failed', `Scene ${i + 1}`, String(err))
          return { success: false, error: `Image failed at scene ${i + 1}: ${err}` }
        }
      }
      step('images', 'done', 'Images ready', `${script.scenes.length} scenes`)

      // ── Step 3: TTS ─────────────────────────────────────────────────────────
      step('audio', 'active', 'Generating voiceover…', `0 / ${script.scenes.length}`)

      const audioPaths:    string[] = []
      const audioDurations: number[] = []

      const effectiveVoice =
        ttsProvider === 'elevenlabs'
          ? (getStoredSetting('elevenLabsVoiceId') ?? ttsVoice)
          : ttsVoice

      for (let i = 0; i < script.scenes.length; i++) {
        step('audio', 'active', 'Generating voiceover…', `${i + 1} / ${script.scenes.length}`)
        const audioPath = path.join(jobDir, `scene_${i}.mp3`)
        try {
          await synthesizeSpeech(
            script.scenes[i].narration,
            audioPath,
            ttsProvider,
            effectiveVoice,
            ttsKey,
          )
          const dur = await getAudioDuration(audioPath)
          audioDurations.push(dur)
          audioPaths.push(audioPath)
        } catch (err) {
          step('audio', 'error', 'TTS failed', `Scene ${i + 1}`, String(err))
          return { success: false, error: `TTS failed at scene ${i + 1}: ${err}` }
        }
      }
      step('audio', 'done', 'Voiceover ready', `${script.scenes.length} clips`)

      // ── Step 4: Subtitles ───────────────────────────────────────────────────
      let srtPath: string | undefined

      if (subtitleMode === 'none') {
        step('subtitles', 'skipped', 'Subtitles skipped')
      } else {
        step('subtitles', 'active', 'Generating subtitles…')
        try {
          const langObj = getLanguage(language)
          const srtContent = buildSRT(script.scenes, audioDurations)
          const tmpVideoPath = path.join(jobDir, 'raw.mp4')

          const safeTitle = (script.title || 'video')
            .replace(/[^a-zA-Z0-9 \-_一-鿿؀-ۿ஀-௿]/g, '')
            .replace(/\s+/g, '_').slice(0, 60)
          const timestamp   = new Date().toISOString().slice(0, 10)
          const outputFile  = `${safeTitle}_${language}_${timestamp}.mp4`
          const outputPath  = path.join(outputDir, outputFile)

          // Assemble raw video first (needed for burned subtitles)
          step('assembly', 'active', 'Assembling video…')
          const sceneAssets: SceneAsset[] = script.scenes.map((s, i) => ({
            imagePath: imagePaths[i],
            audioPath: audioPaths[i],
            overlayText: s.overlayText || undefined,
          }))
          await assembleVideo(sceneAssets, tmpVideoPath)
          step('assembly', 'done', 'Base video assembled')

          if (subtitleMode === 'srt') {
            // Sidecar SRT + copy raw video as final output
            srtPath = writeSRTFile(srtContent, outputPath, langObj.srtEncoding)
            fs.copyFileSync(tmpVideoPath, outputPath)
            step('subtitles', 'done', 'SRT subtitle file saved', path.basename(srtPath))
          } else if (subtitleMode === 'burned') {
            // Burn subtitles into the video
            await burnSubtitles(tmpVideoPath, outputPath, script.scenes, audioDurations, jobDir)
            // Also write sidecar SRT for accessibility
            srtPath = writeSRTFile(srtContent, outputPath, langObj.srtEncoding)
            step('subtitles', 'done', 'Subtitles burned into video')
          }

          // Write .vsf Frame project file
          const vsfProject = buildVSFProject({
            script, videoPath: outputPath, srtPath, language,
            templateId: req.templateId, templateName: req.templateId,
            ttsProvider, imageProvider,
            formData: req.formData,
            sceneImagePaths: imagePaths,
            sceneAudioPaths: audioPaths,
            audioDurations,
          })
          const vsfPath = writeVSFFile(vsfProject)

          step('complete', 'done', 'Done!', outputPath)
          try { fs.rmSync(jobDir, { recursive: true, force: true }) } catch { /* ignore */ }
          return { success: true, videoPath: outputPath, srtPath, vsfPath, script }
        } catch (err) {
          step('subtitles', 'error', 'Subtitle step failed', undefined, String(err))
          return { success: false, error: `Subtitle failed: ${err}` }
        }
      }

      // ── Step 5: Assembly (subtitle=none path) ───────────────────────────────
      step('assembly', 'active', 'Assembling video…')

      const safeTitle = (script.title || 'video')
        .replace(/[^a-zA-Z0-9 \-_一-鿿]/g, '')
        .replace(/\s+/g, '_').slice(0, 60)
      const timestamp  = new Date().toISOString().slice(0, 10)
      const outputPath = path.join(outputDir, `${safeTitle}_${language}_${timestamp}.mp4`)

      const sceneAssets: SceneAsset[] = script.scenes.map((s, i) => ({
        imagePath: imagePaths[i],
        audioPath: audioPaths[i],
        overlayText: s.overlayText || undefined,
      }))

      try {
        await assembleVideo(sceneAssets, outputPath, (pct) => {
          step('assembly', 'active', 'Assembling video…', `${Math.round(pct)}%`)
        })
      } catch (err) {
        step('assembly', 'error', 'Assembly failed', undefined, String(err))
        return { success: false, error: `Assembly failed: ${err}` }
      }

      step('assembly', 'done', 'Video ready!')

      // Write .vsf Frame project file
      const vsfProject2 = buildVSFProject({
        script, videoPath: outputPath, srtPath: undefined, language,
        templateId: req.templateId, templateName: req.templateId,
        ttsProvider, imageProvider,
        formData: req.formData,
        sceneImagePaths: imagePaths,
        sceneAudioPaths: audioPaths,
        audioDurations,
      })
      const vsfPath2 = writeVSFFile(vsfProject2)

      step('complete', 'done', 'Done!', outputPath)
      try { fs.rmSync(jobDir, { recursive: true, force: true }) } catch { /* ignore */ }
      return { success: true, videoPath: outputPath, vsfPath: vsfPath2, script }

    } catch (err) {
      return { success: false, error: `Unexpected error: ${err}` }
    }
  })

  ipcMain.handle('generate:openVideo',  async (_event, p: string) => shell.openPath(p))
  ipcMain.handle('generate:revealFile', async (_event, p: string) => shell.showItemInFolder(p))

  // Frame integration
  ipcMain.handle('frame:open', async (_event, vsfPath: string) => launchFrame(vsfPath))
}
