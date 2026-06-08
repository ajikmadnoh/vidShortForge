/**
 * subtitle.service.ts
 *
 * Generates SRT subtitle files from VideoScene narration + audio durations.
 * Optionally burns subtitles into the video via FFmpeg.
 */
import fs from 'fs'
import path from 'path'
import Ffmpeg from 'fluent-ffmpeg'
import type { VideoScene } from '../../shared/ipc-types'

// ── Get audio duration via ffprobe ────────────────────────────────────────────

export function getAudioDuration(audioPath: string): Promise<number> {
  return new Promise((resolve) => {
    Ffmpeg.ffprobe(audioPath, (err, metadata) => {
      if (err || !metadata?.format?.duration) {
        resolve(5) // safe fallback
        return
      }
      resolve(metadata.format.duration)
    })
  })
}

// ── Format SRT timestamp ──────────────────────────────────────────────────────

function toSRTTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const ms = Math.round((seconds % 1) * 1000)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`
}

// ── Word-wrap long lines ──────────────────────────────────────────────────────

function wrapLine(text: string, maxChars = 42): string {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current.length > 0) {
      lines.push(current.trim())
      current = word
    } else {
      current = (current + ' ' + word).trim()
    }
  }
  if (current) lines.push(current)
  return lines.slice(0, 2).join('\n') // max 2 lines per subtitle entry
}

// ── Build SRT content ─────────────────────────────────────────────────────────

export function buildSRT(scenes: VideoScene[], audioDurations: number[]): string {
  let srt = ''
  let t = 0

  scenes.forEach((scene, i) => {
    const duration = audioDurations[i] ?? 5
    const startTime = t
    const endTime = t + duration - 0.1 // small gap between entries
    t += duration

    const text = wrapLine(scene.narration)
    srt += `${i + 1}\n`
    srt += `${toSRTTime(startTime)} --> ${toSRTTime(endTime)}\n`
    srt += `${text}\n\n`
  })

  return srt.trim()
}

// ── Write SRT sidecar file ────────────────────────────────────────────────────

export function writeSRTFile(
  srtContent: string,
  videoPath: string,
  encoding: 'utf-8' | 'utf-8-bom' = 'utf-8',
): string {
  const srtPath = videoPath.replace(/\.mp4$/i, '.srt')
  const content =
    encoding === 'utf-8-bom' ? '﻿' + srtContent : srtContent
  fs.writeFileSync(srtPath, content, 'utf-8')
  return srtPath
}

// ── ASS subtitle style (for burned-in) ───────────────────────────────────────

function buildASSHeader(): string {
  return `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
Collisions: Normal

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,52,&H00FFFFFF,&H000000FF,&H00000000,&HAA000000,-1,0,0,0,100,100,0,0,1,3,1,2,30,30,160,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`
}

function toASSTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const cs = Math.round((seconds % 1) * 100)
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`
}

function buildASSFile(scenes: VideoScene[], audioDurations: number[], tmpDir: string): string {
  let ass = buildASSHeader()
  let t = 0

  scenes.forEach((scene, i) => {
    const duration = audioDurations[i] ?? 5
    const start = t
    const end = t + duration - 0.1
    t += duration

    // Escape ASS special chars, collapse to one line
    const text = scene.narration
      .replace(/\{/g, '\\{').replace(/\}/g, '\\}')
      .replace(/\n/g, '\\N')

    ass += `Dialogue: 0,${toASSTime(start)},${toASSTime(end)},Default,,0,0,0,,${text}\n`
  })

  const assPath = path.join(tmpDir, 'subtitles.ass')
  fs.writeFileSync(assPath, ass, 'utf-8')
  return assPath
}

// ── Burn subtitles into existing video ───────────────────────────────────────

export async function burnSubtitles(
  inputVideoPath: string,
  outputVideoPath: string,
  scenes: VideoScene[],
  audioDurations: number[],
  tmpDir: string,
): Promise<void> {
  const assPath = buildASSFile(scenes, audioDurations, tmpDir)

  // Escape the path for FFmpeg's subtitles filter (Windows backslashes → forward slashes)
  const escapedPath = assPath.replace(/\\/g, '/').replace(/:/g, '\\:')

  return new Promise((resolve, reject) => {
    Ffmpeg(inputVideoPath)
      .videoFilters(`ass='${escapedPath}'`)
      .outputOptions(['-c:a copy'])
      .output(outputVideoPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(new Error(`Subtitle burn failed: ${err.message}`)))
      .run()
  })
}
