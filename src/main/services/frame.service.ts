/**
 * frame.service.ts
 *
 * Writes a .vsf project file and attempts to launch Frame.
 *
 * Launch strategy (tried in order):
 *   1. Frame local dev server  (http://localhost:3847)
 *   2. Frame production web    (https://cursorfor.video)
 *   3. Fallback                reveal output folder in Explorer/Finder
 *
 * When Frame matures and ships as a desktop app, add:
 *   shell.openPath('path/to/frame.exe') with a --project flag
 */
import fs from 'fs'
import path from 'path'
import { shell } from 'electron'
import axios from 'axios'

import type { VSFProject } from '../../shared/frame-handoff'
import { VSF_FILENAME, FRAME_LOCAL_PORT, buildFrameImportUrl, FRAME_WEB_URL } from '../../shared/frame-handoff'
import type { VideoScript, FrameLaunchResult } from '../../shared/ipc-types'

export type { FrameLaunchResult }

// ── Build VSF project ─────────────────────────────────────────────────────────

export function buildVSFProject(params: {
  script: VideoScript
  videoPath: string
  srtPath?: string
  language: string
  templateId: string
  templateName: string
  ttsProvider: string
  imageProvider: string
  formData: Record<string, string>
  sceneImagePaths: string[]
  sceneAudioPaths: string[]
  audioDurations: number[]
}): VSFProject {
  const outputDirectory = path.dirname(params.videoPath)

  let cumulative = 0
  const scenes = params.script.scenes.map((scene, i) => {
    const dur = params.audioDurations[i] ?? 5
    const start = cumulative
    cumulative += dur

    return {
      id:                   scene.id,
      order:                scene.order,
      narration:            scene.narration,
      overlayText:          scene.overlayText,
      imagePrompt:          scene.imagePrompt,
      sceneImagePath:       params.sceneImagePaths[i],
      sceneAudioPath:       params.sceneAudioPaths[i],
      cumulativeStartSec:   parseFloat(start.toFixed(3)),
      audioDurationSec:     parseFloat(dur.toFixed(3)),
    }
  })

  return {
    schema: {
      version: '1.0',
      generator: 'VidShortForge',
      generatedAt: new Date().toISOString(),
    },
    meta: {
      title:           params.script.title,
      language:        params.language,
      templateId:      params.templateId,
      templateName:    params.templateName,
      aspectRatio:     '9:16',
      totalDurationSec: parseFloat(cumulative.toFixed(3)),
    },
    assets: {
      videoPath:        params.videoPath,
      srtPath:          params.srtPath,
      outputDirectory,
    },
    scenes,
    agentContext: {
      scriptTitle:   params.script.title,
      language:      params.language,
      totalScenes:   scenes.length,
      ttsProvider:   params.ttsProvider,
      imageProvider: params.imageProvider,
      formData:      params.formData,
    },
  }
}

// ── Write VSF file ────────────────────────────────────────────────────────────

export function writeVSFFile(project: VSFProject): string {
  const vsfPath = path.join(project.assets.outputDirectory, VSF_FILENAME)
  fs.writeFileSync(vsfPath, JSON.stringify(project, null, 2), 'utf-8')
  return vsfPath
}

// ── Check if Frame is running locally ────────────────────────────────────────

async function isFrameLocalRunning(): Promise<boolean> {
  try {
    await axios.get(`http://localhost:${FRAME_LOCAL_PORT}/health`, { timeout: 1500 })
    return true
  } catch {
    return false
  }
}

// ── Launch Frame ──────────────────────────────────────────────────────────────

export type FrameLaunchResult =
  | { mode: 'local'; url: string }
  | { mode: 'web';   url: string }
  | { mode: 'folder'; path: string }

export async function launchFrame(vsfPath: string): Promise<FrameLaunchResult> {
  // 1. Try local Frame dev server
  if (await isFrameLocalRunning()) {
    const url = buildFrameImportUrl(vsfPath)
    await shell.openExternal(url)
    return { mode: 'local', url }
  }

  // 2. Open Frame web (pass project path as hash for future deep-link support)
  // NOTE: The hosted version cannot read local file paths — this opens Frame's
  // UI so the user can manually import. Update this when Frame ships an import API.
  await shell.openExternal(FRAME_WEB_URL)
  return { mode: 'web', url: FRAME_WEB_URL }
}

// ── Open project folder ───────────────────────────────────────────────────────

export function revealProjectFolder(videoPath: string): void {
  shell.showItemInFolder(videoPath)
}
