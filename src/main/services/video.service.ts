/**
 * video.service.ts
 * Assembles scene images + audio clips into a final 9:16 MP4 using FFmpeg.
 *
 * Pipeline per scene:
 *   [loop still image] + [TTS audio] → scene_N.mp4  (duration = audio length)
 *
 * Final step:
 *   concat(scene_0.mp4, scene_1.mp4, ...) → output.mp4
 */
import fs from 'fs'
import path from 'path'
import os from 'os'
import Ffmpeg from 'fluent-ffmpeg'
import ffmpegStatic from 'ffmpeg-static'

// Point fluent-ffmpeg at the bundled static binary
if (ffmpegStatic) {
  Ffmpeg.setFfmpegPath(ffmpegStatic)
}

export interface SceneAsset {
  imagePath: string    // JPEG file
  audioPath: string    // MP3 file
  overlayText?: string // text drawn on the frame
}

// Output resolution for 9:16 YouTube Shorts
const OUTPUT_WIDTH = 1080
const OUTPUT_HEIGHT = 1920

export async function assembleVideo(
  scenes: SceneAsset[],
  outputPath: string,
  onProgress?: (pct: number) => void,
): Promise<void> {
  const tmpDir = path.join(os.tmpdir(), 'vidshortforge', `job_${Date.now()}`)
  fs.mkdirSync(tmpDir, { recursive: true })

  try {
    const clipPaths: string[] = []

    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i]
      const clipPath = path.join(tmpDir, `clip_${i}.mp4`)

      await renderSceneClip(scene, clipPath)
      clipPaths.push(clipPath)

      onProgress?.((i + 1) / scenes.length * 90) // 90% = all clips done
    }

    await concatenateClips(clipPaths, outputPath, tmpDir)
    onProgress?.(100)
  } finally {
    // Clean up temp clips
    try { fs.rmSync(tmpDir, { recursive: true, force: true }) } catch { /* ignore */ }
  }
}

function renderSceneClip(scene: SceneAsset, clipPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const scaleFilter =
      `scale=${OUTPUT_WIDTH}:${OUTPUT_HEIGHT}:force_original_aspect_ratio=increase,` +
      `crop=${OUTPUT_WIDTH}:${OUTPUT_HEIGHT},` +
      `setsar=1`

    const overlayFilter = scene.overlayText
      ? `,drawtext=text='${escapeDrawtext(scene.overlayText)}':` +
        `fontcolor=white:fontsize=52:` +
        `box=1:boxcolor=black@0.55:boxborderw=14:` +
        `x=(w-text_w)/2:y=h-250:` +
        `line_spacing=8:borderw=2:bordercolor=black@0.8`
      : ''

    Ffmpeg()
      .input(scene.imagePath)
      .inputOptions(['-loop', '1'])
      .input(scene.audioPath)
      .videoFilter(scaleFilter + overlayFilter)
      .outputOptions([
        '-c:v libx264',
        '-preset fast',
        '-crf 22',
        '-c:a aac',
        '-b:a 128k',
        '-shortest',
        '-pix_fmt yuv420p',
        '-movflags +faststart',
        '-tune stillimage',  // optimised for still images
      ])
      .output(clipPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(new Error(`FFmpeg scene error: ${err.message}`)))
      .run()
  })
}

function concatenateClips(
  clipPaths: string[],
  outputPath: string,
  tmpDir: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const fileListPath = path.join(tmpDir, 'filelist.txt')
    const fileListContent = clipPaths
      .map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`)
      .join('\n')
    fs.writeFileSync(fileListPath, fileListContent)

    Ffmpeg()
      .input(fileListPath)
      .inputOptions(['-f', 'concat', '-safe', '0'])
      .outputOptions(['-c copy', '-movflags +faststart'])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(new Error(`FFmpeg concat error: ${err.message}`)))
      .run()
  })
}

/** Escape text for FFmpeg drawtext filter */
function escapeDrawtext(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/:/g, '\\:')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\n/g, ' ')
    .slice(0, 80)  // cap length to avoid overflow
}
