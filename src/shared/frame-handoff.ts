/**
 * frame-handoff.ts
 *
 * Defines the .vsf (VidShortForge) project file format — a JSON handoff that
 * Frame (the AI video editor at github.com/ajikmadnoh/frame) can read to
 * import a VidShortForge generation as an editable timeline project.
 *
 * ── Handoff flow ──────────────────────────────────────────────────────────────
 *
 *  VidShortForge generates → writes output/project.vsf → launches Frame
 *                                                              ↓
 *                                              Frame reads project.vsf
 *                                              Imports: video, SRT, scenes,
 *                                              scene images, audio per scene
 *                                              → populates timeline
 *
 * ── What Frame needs to implement ────────────────────────────────────────────
 *
 *  1. File association: register .vsf MIME type / file handler
 *  2. CLI / URL: `frame open /path/to/project.vsf`
 *               or `http://localhost:PORT/import?vsf=/path/to/project.vsf`
 *  3. Import logic:
 *     a. Load the assembled MP4 as the base track
 *     b. Parse scenes[] → create timeline clips with in/out points from
 *        cumulativeStartSec / (cumulativeStartSec + audioDurationSec)
 *     c. Load srtPath → attach as subtitle track
 *     d. Optionally load sceneImagePath, sceneAudioPath for re-editing layers
 *     e. Populate the Frame Video Agent context with script.title,
 *        language, and per-scene narration text for AI editing suggestions
 *
 * ── Schema version ────────────────────────────────────────────────────────────
 *  Increment schema.version when making breaking changes.
 *  Frame should warn if schema.version > what it supports.
 */

export interface VSFScene {
  id: string
  order: number
  narration: string          // spoken text (source for AI re-dub / subtitle edits)
  overlayText?: string       // original overlay text
  imagePrompt: string        // original AI image prompt (Frame can regenerate)

  // Resolved file paths — absolute on the host machine
  sceneImagePath?: string    // JPEG used as scene visual
  sceneAudioPath?: string    // MP3 TTS audio for this scene

  // Timeline position derived from audio durations
  cumulativeStartSec: number // where this scene begins in the final video
  audioDurationSec: number   // how long this scene's audio lasts
}

export interface VSFProject {
  schema: {
    version: '1.0'
    generator: 'VidShortForge'
    generatedAt: string      // ISO 8601
  }

  meta: {
    title: string
    language: string         // BCP-47: 'en' | 'ms-MY' | 'id-ID' | 'zh-CN' | 'ta-IN'
    templateId: string
    templateName: string
    aspectRatio: '9:16'
    totalDurationSec: number
  }

  assets: {
    videoPath: string        // absolute path to the assembled MP4
    srtPath?: string         // absolute path to the .srt subtitle file
    outputDirectory: string  // directory containing all assets
  }

  scenes: VSFScene[]

  /** Arbitrary key-value metadata Frame can use for AI suggestions */
  agentContext: {
    scriptTitle: string
    language: string
    totalScenes: number
    ttsProvider: string
    imageProvider: string
    formData: Record<string, string>  // original form inputs (product name, topic, etc.)
  }
}

/** Filename written next to the output video */
export const VSF_FILENAME = 'project.vsf'

/** Local port Frame is expected to listen on when running in dev / local mode */
export const FRAME_LOCAL_PORT = 3847

/** URL Frame uses to accept a VSF import */
export function buildFrameImportUrl(vsfPath: string): string {
  const encoded = encodeURIComponent(vsfPath)
  return `http://localhost:${FRAME_LOCAL_PORT}/import?vsf=${encoded}`
}

/** Frame web production URL for hosted mode */
export const FRAME_WEB_URL = 'https://cursorfor.video'
