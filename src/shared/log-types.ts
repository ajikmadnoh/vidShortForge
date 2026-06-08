export type LogLevel = 'info' | 'warn' | 'error' | 'debug'

export interface LogEntry {
  ts: string
  level: LogLevel
  tag: string
  message: string
  detail?: string
  meta?: Record<string, unknown>
}
