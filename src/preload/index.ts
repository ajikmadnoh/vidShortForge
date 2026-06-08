import { contextBridge, ipcRenderer } from 'electron'
import type { ElectronApi, GenerateRequest, GenerationStep, SettingKey } from '../shared/ipc-types'
import type { CustomTemplate } from '../shared/custom-template'
import type { TemplateField } from '../shared/templates'

const api: ElectronApi = {
  // ── Settings ───────────────────────────────────────────────────────────────
  getSetting: (key: SettingKey) => ipcRenderer.invoke('settings:get', key),
  setSetting: (key: SettingKey, value: string) => ipcRenderer.invoke('settings:set', key, value),

  // ── Video generation ───────────────────────────────────────────────────────
  generateVideo: (req: GenerateRequest) => ipcRenderer.invoke('generate:video', req),

  onGenerationStep: (cb: (step: GenerationStep) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, step: GenerationStep) => cb(step)
    ipcRenderer.on('generate:step', handler)
    return () => ipcRenderer.removeListener('generate:step', handler)
  },

  // ── Utilities ──────────────────────────────────────────────────────────────
  selectOutputDirectory: () => ipcRenderer.invoke('settings:selectOutputDir'),
  openVideoFile: (filePath: string) => ipcRenderer.invoke('generate:openVideo', filePath),
  revealInExplorer: (filePath: string) => ipcRenderer.invoke('generate:revealFile', filePath),

  // ── Frame integration ──────────────────────────────────────────────────────
  openInFrame: (vsfPath: string) => ipcRenderer.invoke('frame:open', vsfPath),

  // ── Custom templates ───────────────────────────────────────────────────────
  listCustomTemplates: (): Promise<CustomTemplate[]> =>
    ipcRenderer.invoke('templates:list'),

  saveCustomTemplate: (template: Partial<CustomTemplate>): Promise<CustomTemplate> =>
    ipcRenderer.invoke('templates:save', template),

  deleteCustomTemplate: (id: string): Promise<void> =>
    ipcRenderer.invoke('templates:delete', id),

  generateTemplatePrompt: (
    name: string,
    description: string,
    category: string,
    fields: TemplateField[],
    targetDurationSec: number,
  ): Promise<{ prompt?: string; error?: string }> =>
    ipcRenderer.invoke('templates:generatePrompt', name, description, category, fields, targetDurationSec),

  installLibraryTemplate: (template: CustomTemplate): Promise<CustomTemplate> =>
    ipcRenderer.invoke('templates:installFromLibrary', template),

  // Logs
  getLogs:   () => ipcRenderer.invoke('logs:get'),
  clearLogs: () => ipcRenderer.invoke('logs:clear'),
}

contextBridge.exposeInMainWorld('api', api)
