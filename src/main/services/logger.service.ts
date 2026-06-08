/**
 * logger.service.ts
 *
 * Lightweight structured logger for VidShortForge main process.
 * Writes to:  userData/logs/vsf-YYYY-MM-DD.log   (JSON-lines)
 * Keeps last 3 days of logs, max 500 entries in memory for the UI.
 */
import fs from 'fs'
import path from 'path'
import type { AxiosError } from 'axios'

// Lazy-load app to avoid issues if logger is imported before app.whenReady
function getApp() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('electron').app as Electron.App
}

export type LogLevel = 'info' | 'warn' | 'error' | 'debug'

export interface LogEntry {
  ts: string        // ISO timestamp
  level: LogLevel
  tag: string       // e.g. 'image', 'tts', 'script', 'video'
  message: string
  detail?: string   // stack, response body, etc.
  meta?: Record<string, unknown>  // provider, url, status, etc.
}

// ── In-memory ring buffer (last 500 entries) ──────────────────────────────────

const MAX_ENTRIES = 500
const entries: LogEntry[] = []

// ── Log directory ─────────────────────────────────────────────────────────────

function logDir(): string {
  try {
    const d = path.join(getApp().getPath('userData'), 'logs')
    fs.mkdirSync(d, { recursive: true })
    return d
  } catch {
    // App not ready yet — fall back to temp
    const d = path.join(require('os').tmpdir(), 'vsf-logs')
    fs.mkdirSync(d, { recursive: true })
    return d
  }
}

function todayFile(): string {
  const date = new Date().toISOString().slice(0, 10)
  return path.join(logDir(), `vsf-${date}.log`)
}

// ── Core write ────────────────────────────────────────────────────────────────

function write(entry: LogEntry): void {
  // Memory
  entries.push(entry)
  if (entries.length > MAX_ENTRIES) entries.shift()

  // File (append JSON line)
  try {
    fs.appendFileSync(todayFile(), JSON.stringify(entry) + '\n', 'utf-8')
  } catch { /* don't crash the app over logging */ }

  // Console (dev)
  const prefix = `[${entry.level.toUpperCase()}][${entry.tag}]`
  if (entry.level === 'error') console.error(prefix, entry.message, entry.detail ?? '')
  else if (entry.level === 'warn') console.warn(prefix, entry.message)
  else console.log(prefix, entry.message)
}

// ── Public API ────────────────────────────────────────────────────────────────

export function log(level: LogLevel, tag: string, message: string, meta?: Record<string, unknown>): void {
  write({ ts: new Date().toISOString(), level, tag, message, meta })
}

export function info(tag: string, message: string, meta?: Record<string, unknown>): void {
  log('info', tag, message, meta)
}

export function warn(tag: string, message: string, meta?: Record<string, unknown>): void {
  log('warn', tag, message, meta)
}

export function logError(tag: string, message: string, err: unknown, meta?: Record<string, unknown>): void {
  const entry: LogEntry = {
    ts: new Date().toISOString(),
    level: 'error',
    tag,
    message,
    meta,
  }

  if (isAxiosError(err)) {
    const status  = err.response?.status
    const body    = formatResponseBody(err.response?.data)
    const url     = err.config?.url ?? 'unknown'
    const method  = (err.config?.method ?? 'GET').toUpperCase()

    entry.message = `${message} — HTTP ${status ?? 'no-response'}`
    entry.detail  = body
    entry.meta    = {
      ...meta,
      httpStatus: status,
      method,
      url: maskKey(url),
      responseBody: body,
      axiosMessage: err.message,
    }

    // Human-readable diagnosis
    if (status === 402) {
      entry.meta.diagnosis = 'Payment Required — check API credits or switch to a free provider (Pollinations / Edge-TTS / Groq)'
    } else if (status === 401) {
      entry.meta.diagnosis = 'Unauthorized — API key is missing, wrong, or revoked'
    } else if (status === 429) {
      entry.meta.diagnosis = 'Rate limited — too many requests, wait a moment or switch provider'
    } else if (status === 403) {
      entry.meta.diagnosis = 'Forbidden — API key may not have permission for this endpoint'
    }
  } else if (err instanceof Error) {
    entry.detail = err.stack ?? err.message
    entry.meta = { ...meta, errorMessage: err.message }
  } else {
    entry.detail = String(err)
  }

  write(entry)
}

// ── Retrieve for UI ────────────────────────────────────────────────────────────

export function getRecentLogs(limit = 200): LogEntry[] {
  return entries.slice(-limit)
}

export function clearLogs(): void {
  entries.length = 0
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function isAxiosError(err: unknown): err is AxiosError {
  return typeof err === 'object' && err !== null && (err as AxiosError).isAxiosError === true
}

function formatResponseBody(data: unknown): string {
  if (!data) return ''
  if (typeof data === 'string') return data.slice(0, 1000)
  if (Buffer.isBuffer(data)) return data.toString('utf-8').slice(0, 1000)
  try { return JSON.stringify(data).slice(0, 1000) } catch { return String(data).slice(0, 1000) }
}

/** Mask API keys that appear in URLs */
function maskKey(url: string): string {
  return url.replace(/([?&](key|api_key|token|apiKey)=)[^&]*/gi, '$1***')
}

// ── Prune old log files (keep last 3 days) ────────────────────────────────────

export function pruneOldLogs(): void {
  try {
    const dir = logDir()
    const files = fs.readdirSync(dir).filter((f: string) => f.startsWith('vsf-') && f.endsWith('.log'))
    const cutoff = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    files
      .filter((f: string) => f.slice(4, 14) < cutoff)
      .forEach((f: string) => { try { fs.unlinkSync(path.join(dir, f)) } catch { /* ignore */ } })
  } catch { /* ignore */ }
}
