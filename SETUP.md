# VidShortForge — Setup Guide

AI-powered short-form video generator for Shopee affiliate reviews and IT/cybersecurity educational content.

## Quick Start

```bash
# 1. Move this folder to D:\Project\vidShortForge
# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
```

## What This App Does

1. You fill a template form (product details or IT concept)
2. Your LLM writes the video script (scene-by-scene narration + image prompts)
3. Image AI generates a visual for each scene
4. TTS converts the narration to audio
5. FFmpeg stitches images + audio into a 9:16 MP4 ready for YouTube Shorts

## Settings — What Keys You Need

### Minimum (one key, all three steps):
- **OpenAI API key** → powers script generation (GPT-4o), image generation (DALL-E 3), and voiceover (TTS)
- Set provider = OpenAI, image = DALL-E 3, TTS = OpenAI TTS

### Budget alternative (script + TTS with OpenAI, images with Flux):
- **OpenAI key** for script + TTS
- **fal.ai key** (~$0.003/image) for Flux Schnell — 10× cheaper images

### Best quality:
- **Anthropic/Claude** for scripts (best at structured JSON output)
- **fal.ai Flux Pro** for images
- **ElevenLabs** for voiceover

## AI Provider Recommendations (2026)

| Task | Best Quality | Best Value | Free Option |
|------|-------------|-----------|-------------|
| Script | Claude Sonnet 4.6 | GPT-4o-mini | OpenRouter free models |
| Images | DALL-E 3 / Flux Pro | Flux Schnell ($0.003) | N/A |
| TTS | ElevenLabs | OpenAI TTS ($0.015/1k chars) | N/A |
| Video assembly | FFmpeg (local) | FFmpeg (local) | FFmpeg (local) |

## Architecture

```
src/
  shared/
    ipc-types.ts        — VideoScript, GenerationStep, SettingKey types
    provider-config.ts  — LLM, image, TTS provider lists
    templates.ts        — Template definitions with LLM prompts
  main/
    ipc/
      settings.ipc.ts   — electron-store persistence
      generate.ipc.ts   — pipeline orchestration
    services/
      script.service.ts — LLM → VideoScript JSON
      tts.service.ts    — OpenAI TTS or ElevenLabs → MP3
      image.service.ts  — DALL-E 3 or fal.ai Flux → JPEG
      video.service.ts  — FFmpeg: images + audio → MP4
  preload/index.ts      — contextBridge (window.api)
  renderer/src/
    pages/
      Home.tsx          — template gallery
      Generate.tsx      — form + progress + result
      Settings.tsx      — all provider config
```

## Adding a New Template

Edit `src/shared/templates.ts` — add one object to the `TEMPLATES` array:

```ts
{
  id: 'my-template',
  name: 'My Template',
  description: '...',
  category: 'general',
  emoji: '🎯',
  aspectRatio: '9:16',
  targetDurationSec: 50,
  fields: [
    { key: 'topic', label: 'Topic', type: 'text', required: true },
  ],
  buildScriptPrompt: (f) => `
    Write a YouTube Shorts script about: ${f.topic}
    Return JSON matching the VideoScript schema...
  `,
}
```

No other files need changing — the form renders automatically from `fields[]`.

## Build for Distribution

```bash
npm run dist
# Output: dist/VidShortForge Setup x.x.x.exe (Windows)
```

FFmpeg is bundled via `ffmpeg-static` — no separate install needed.
