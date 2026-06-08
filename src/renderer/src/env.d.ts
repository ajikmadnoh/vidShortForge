/// <reference types="vite/client" />
import type { ElectronApi } from '../../shared/ipc-types'

declare global {
  interface Window {
    api: ElectronApi
  }
}
