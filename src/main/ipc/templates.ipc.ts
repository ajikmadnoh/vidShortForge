/**
 * templates.ipc.ts
 *
 * IPC handlers for custom template CRUD and AI-powered prompt generation.
 * Custom templates are persisted to: app.getPath('userData')/custom-templates.json
 */
import { ipcMain, app } from 'electron'
import fs from 'fs'
import path from 'path'
import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import type { CustomTemplate } from '../../shared/custom-template'
import type { TemplateField } from '../../shared/templates'
import { getProviderById } from '../../shared/provider-config'
import {
  getStoredSetting,
  getProviderApiKey,
  getSelectedProvider,
  getSelectedModel,
} from './settings.ipc'

// ── Storage helpers ───────────────────────────────────────────────────────────

function getStorePath(): string {
  return path.join(app.getPath('userData'), 'custom-templates.json')
}

function readTemplates(): CustomTemplate[] {
  const p = getStorePath()
  if (!fs.existsSync(p)) return []
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8')) as CustomTemplate[]
  } catch {
    return []
  }
}

function writeTemplates(templates: CustomTemplate[]): void {
  fs.writeFileSync(getStorePath(), JSON.stringify(templates, null, 2), 'utf-8')
}

function generateId(): string {
  return `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

// ── AI prompt generation ──────────────────────────────────────────────────────

const VIDEO_SCRIPT_SCHEMA = `{
  "title": "Short video title",
  "totalEstimatedDuration": 55,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "text spoken by TTS narrator — 20–40 words, punchy and engaging",
      "imagePrompt": "detailed description for AI image generation, vertical 9:16 composition, vibrant social media aesthetic",
      "overlayText": "1–5 word text shown on screen, or empty string"
    }
  ]
}`

async function generatePromptWithAI(
  templateName: string,
  templateDescription: string,
  category: string,
  fields: TemplateField[],
  targetDurationSec: number,
): Promise<string> {
  const providerId = getSelectedProvider()
  const model = getSelectedModel()
  const apiKey = getProviderApiKey(providerId) ?? ''
  const provider = getProviderById(providerId)

  if (!apiKey || !provider) {
    throw new Error('No LLM API key configured. Please open Settings first.')
  }

  const fieldDescriptions = fields
    .map((f) => `  - {{${f.key}}} → "${f.label}" (${f.type}${f.required ? ', required' : ''})`)
    .join('\n')

  const systemPrompt = `You are an expert YouTube Shorts scriptwriter helping users create video template prompts.
You write concise, effective LLM prompts that produce engaging short-form video scripts.
Return ONLY the raw prompt string — no JSON wrapper, no markdown, no explanation.`

  const userMessage = `Create a script prompt template for this video template:

Name: ${templateName}
Description: ${templateDescription}
Category: ${category}
Target duration: ~${targetDurationSec} seconds
Fields available (use these as {{placeholder}} variables):
${fieldDescriptions}

The prompt template must:
1. Use {{fieldKey}} placeholders for all form fields above
2. Specify a ${targetDurationSec}-second YouTube Shorts video (5–7 scenes)
3. Instruct the LLM to return ONLY valid JSON matching this exact schema:
${VIDEO_SCRIPT_SCHEMA}

4. Give clear scene structure guidance appropriate for the "${category}" category
5. Include "vertical 9:16 composition for mobile" in the image prompt guidance
6. End the prompt with: "Return ONLY the JSON object. No markdown, no explanation."

Write the complete prompt template now:`

  if (providerId === 'anthropic') {
    const client = new Anthropic({ apiKey })
    const msg = await client.messages.create({
      model,
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    })
    return (msg.content[0] as { type: 'text'; text: string }).text.trim()
  }

  let baseURL = provider.baseUrl
  if (provider.requiresAccountId) {
    const cfId = getStoredSetting('cloudflareAccountId') ?? ''
    baseURL = baseURL.replace('{account_id}', cfId)
  }
  const client = new OpenAI({ apiKey, baseURL })
  const completion = await client.chat.completions.create({
    model,
    max_tokens: 1500,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
  })
  return (completion.choices[0]?.message?.content ?? '').trim()
}

// ── Register handlers ─────────────────────────────────────────────────────────

export function registerTemplatesIpc(): void {
  // List all custom templates
  ipcMain.handle('templates:list', (): CustomTemplate[] => {
    return readTemplates()
  })

  // Save (create or update)
  ipcMain.handle('templates:save', (_event, template: Partial<CustomTemplate>): CustomTemplate => {
    const templates = readTemplates()
    const now = new Date().toISOString()

    if (template.id) {
      // Update existing
      const idx = templates.findIndex((t) => t.id === template.id)
      if (idx >= 0) {
        templates[idx] = { ...templates[idx], ...template }
        writeTemplates(templates)
        return templates[idx]
      }
    }

    // Create new
    const newTemplate: CustomTemplate = {
      id: generateId(),
      name: template.name ?? 'Untitled Template',
      description: template.description ?? '',
      category: template.category ?? 'custom',
      emoji: template.emoji ?? '🎬',
      aspectRatio: '9:16',
      targetDurationSec: template.targetDurationSec ?? 55,
      fields: template.fields ?? [],
      scriptPromptTemplate: template.scriptPromptTemplate ?? '',
      createdAt: now,
      source: template.source ?? 'user',
      libraryId: template.libraryId,
    }

    templates.push(newTemplate)
    writeTemplates(templates)
    return newTemplate
  })

  // Delete by id
  ipcMain.handle('templates:delete', (_event, id: string): void => {
    const templates = readTemplates().filter((t) => t.id !== id)
    writeTemplates(templates)
  })

  // AI-generate the scriptPromptTemplate string
  ipcMain.handle(
    'templates:generatePrompt',
    async (
      _event,
      name: string,
      description: string,
      category: string,
      fields: TemplateField[],
      targetDurationSec: number,
    ): Promise<{ prompt?: string; error?: string }> => {
      try {
        const prompt = await generatePromptWithAI(
          name,
          description,
          category,
          fields,
          targetDurationSec,
        )
        return { prompt }
      } catch (err) {
        return { error: String(err) }
      }
    },
  )

  // Install from library (bulk upsert)
  ipcMain.handle(
    'templates:installFromLibrary',
    (_event, libraryTemplate: CustomTemplate): CustomTemplate => {
      const templates = readTemplates()
      // Avoid duplicates by libraryId
      const existing = templates.findIndex((t) => t.libraryId === libraryTemplate.libraryId)
      if (existing >= 0) return templates[existing]

      const toInstall: CustomTemplate = {
        ...libraryTemplate,
        id: generateId(),
        source: 'library',
        createdAt: new Date().toISOString(),
      }
      templates.push(toInstall)
      writeTemplates(templates)
      return toInstall
    },
  )
}
