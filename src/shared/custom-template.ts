/**
 * custom-template.ts
 *
 * Serializable template type — stored as JSON in userData.
 * Unlike built-in templates (which use a function for buildScriptPrompt),
 * custom templates store a prompt template string with {{fieldKey}} placeholders.
 */
import type { TemplateField } from './templates'

export interface CustomTemplate {
  id: string
  name: string
  description: string
  category: 'affiliate' | 'education' | 'general' | 'custom'
  emoji: string
  aspectRatio: '9:16'
  targetDurationSec: number
  fields: TemplateField[]
  /** The LLM script prompt with {{fieldKey}} placeholders filled at generation time. */
  scriptPromptTemplate: string
  createdAt: string        // ISO string
  source: 'user' | 'library'
  libraryId?: string       // original library id if installed from library
}

/**
 * Interpolates {{fieldKey}} placeholders in the scriptPromptTemplate.
 * Missing keys are replaced with an empty string.
 */
export function buildPromptFromCustomTemplate(
  template: CustomTemplate,
  formData: Record<string, string>,
): string {
  return template.scriptPromptTemplate.replace(
    /\{\{(\w+)\}\}/g,
    (_, key: string) => formData[key] ?? '',
  )
}

/** Convert a CustomTemplate to the shape expected by Generate.tsx */
export function customTemplateToRenderShape(template: CustomTemplate) {
  return {
    id: template.id,
    name: template.name,
    description: template.description,
    category: template.category,
    emoji: template.emoji,
    aspectRatio: template.aspectRatio as '9:16',
    targetDurationSec: template.targetDurationSec,
    fields: template.fields,
    buildScriptPrompt: (formData: Record<string, string>) =>
      buildPromptFromCustomTemplate(template, formData),
    isCustom: true,
  }
}
