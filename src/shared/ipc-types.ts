import type { CustomTemplate } from './custom-template'
import type { TemplateField } from './templates'
import type { LogEntry } from './log-types'

export type { LogEntry }

// Defined here (not in frame.service) to avoid shared→main circular import
export type FrameLaunchResult =
  | { mode: 'local'; url: string }
  | { mode: 'web';   url: string }
  | { mode: 'folder'; path: string }

// ── Video Script ─────────────────────────────────────────────────────────────

export interface VideoScene {
  id: string
  order: number
  narration: string
  imagePrompt: string
  overlayText?: string
  audioDurationSec?: number
}

export interface VideoScript {
  title: string
  totalEstimatedDuration: number
  scenes: VideoScene[]
}

// ── Generation Pipeline ───────────────────────────────────────────────────────

export type GenerationStepId =
  | 'script'
  | 'images'
  | 'audio'
  | 'subtitles'
  | 'assembly'
  | 'complete'

export type GenerationStepStatus = 'pending' | 'active' | 'done' | 'error' | 'skipped'

export interface GenerationStep {
  id: GenerationStepId
  label: string
  status: GenerationStepStatus
  detail?: string
  error?: string
}

export interface GenerateRequest {
  templateId: string
  formData: Record<string, string>
}

export interface GenerateResult {
  success: boolean
  videoPath?: string
  srtPath?: string
  vsfPath?: string          // .vsf Frame project file path
  script?: VideoScript
  error?: string
}

// ── Settings ──────────────────────────────────────────────────────────────────

export type SettingKey =
  | 'selectedProvider'
  | 'selectedModel'
  | 'providerApiKeys'
  | 'cloudflareAccountId'
  | 'imageProvider'
  | 'falApiKey'
  | 'cloudflareImageApiKey'
  | 'ttsProvider'
  | 'ttsVoice'
  | 'elevenLabsApiKey'
  | 'elevenLabsVoiceId'
  | 'language'
  | 'subtitleMode'
  | 'subtitleFontSize'
  | 'outputDirectory'

// ── Electron API bridge ───────────────────────────────────────────────────────

export interface ElectronApi {
  // Settings
  getSetting: (key: SettingKey) => Promise<string | null>
  setSetting: (key: SettingKey, value: string) => Promise<void>

  // Video generation
  generateVideo: (req: GenerateRequest) => Promise<GenerateResult>
  onGenerationStep: (cb: (step: GenerationStep) => void) => () => void

  // Utilities
  selectOutputDirectory: () => Promise<string | null>
  openVideoFile: (filePath: string) => Promise<void>
  revealInExplorer: (filePath: string) => Promise<void>

  // Frame integration
  openInFrame: (vsfPath: string) => Promise<FrameLaunchResult>

  // Logs
  getLogs: () => Promise<LogEntry[]>
  clearLogs: () => Promise<void>

  // Custom templates
  listCustomTemplates: () => Promise<CustomTemplate[]>
  saveCustomTemplate: (template: Partial<CustomTemplate>) => Promise<CustomTemplate>
  deleteCustomTemplate: (id: string) => Promise<void>
  generateTemplatePrompt: (
    name: string,
    description: string,
    category: string,
    fields: TemplateField[],
    targetDurationSec: number,
  ) => Promise<{ prompt?: string; error?: string }>
  installLibraryTemplate: (template: CustomTemplate) => Promise<CustomTemplate>
}
