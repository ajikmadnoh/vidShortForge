import { ipcMain, dialog } from 'electron'
import Store from 'electron-store'
import { DEFAULT_PROVIDER_ID, DEFAULT_TTS_PROVIDER_ID, DEFAULT_IMAGE_PROVIDER_ID } from '../../shared/provider-config'
import type { SettingKey } from '../../shared/ipc-types'

type StoreSchema = Record<SettingKey, string>
const store = new Store<StoreSchema>()

export function registerSettingsIpc(): void {
  ipcMain.handle('settings:get', (_event, key: SettingKey) => {
    return (store.get(key) as string | undefined) ?? null
  })

  ipcMain.handle('settings:set', (_event, key: SettingKey, value: string) => {
    store.set(key, value)
  })

  ipcMain.handle('settings:selectOutputDir', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Select Output Directory',
      properties: ['openDirectory', 'createDirectory'],
    })
    return result.canceled ? null : result.filePaths[0]
  })
}

// ── Helper accessors ──────────────────────────────────────────────────────────

export function getStoredSetting(key: SettingKey): string | null {
  return (store.get(key) as string | undefined) ?? null
}

export function getProviderApiKey(providerId: string): string | null {
  const raw = getStoredSetting('providerApiKeys')
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, string>
      if (keys[providerId]) return keys[providerId]
    } catch { /* malformed */ }
  }
  return null
}

export function getSelectedProvider(): string {
  return getStoredSetting('selectedProvider') ?? DEFAULT_PROVIDER_ID
}

export function getSelectedModel(): string {
  const stored = getStoredSetting('selectedModel')
  if (stored) return stored
  return 'llama-3.3-70b-versatile'  // Groq default
}

export function getImageProvider(): string {
  return getStoredSetting('imageProvider') ?? DEFAULT_IMAGE_PROVIDER_ID
}

export function getTtsProvider(): string {
  return getStoredSetting('ttsProvider') ?? DEFAULT_TTS_PROVIDER_ID
}

export function getTtsVoice(): string {
  return getStoredSetting('ttsVoice') ?? 'en-US-AndrewNeural'  // Edge-TTS default
}
