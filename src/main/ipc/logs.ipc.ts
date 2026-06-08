import { ipcMain } from 'electron'
import { getRecentLogs, clearLogs } from '../services/logger.service'

export function registerLogsIpc(): void {
  ipcMain.handle('logs:get',   () => getRecentLogs(300))
  ipcMain.handle('logs:clear', () => { clearLogs() })
}
