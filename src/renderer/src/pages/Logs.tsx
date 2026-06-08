/**
 * Logs.tsx — Live log viewer for debugging generation failures.
 * Shows structured log entries from the main process with filtering and detail expansion.
 */
import { useState, useEffect, useRef } from 'react'
import type { LogEntry } from '../../../shared/log-types'

const LEVEL_STYLE: Record<string, { bg: string; color: string; border: string }> = {
  info:  { bg: 'rgba(96,165,250,0.08)',  color: '#60a5fa', border: 'rgba(96,165,250,0.2)' },
  warn:  { bg: 'rgba(251,191,36,0.08)',  color: '#fbbf24', border: 'rgba(251,191,36,0.2)' },
  error: { bg: 'rgba(239,68,68,0.1)',    color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  debug: { bg: 'rgba(163,163,180,0.06)', color: '#6b7280', border: 'rgba(163,163,180,0.15)' },
}

const TAG_COLOR: Record<string, string> = {
  image:   '#c084fc',
  tts:     '#34d399',
  script:  '#60a5fa',
  video:   '#fb923c',
  app:     '#a3a3b4',
  subtitle:'#fbbf24',
}

function tagColor(tag: string): string {
  return TAG_COLOR[tag] ?? '#a3a3b4'
}

function LogRow({ entry }: { entry: LogEntry }) {
  const [expanded, setExpanded] = useState(false)
  const s = LEVEL_STYLE[entry.level] ?? LEVEL_STYLE.info
  const hasDetail = !!(entry.detail || entry.meta)
  const time = new Date(entry.ts).toLocaleTimeString('en-GB', { hour12: false })

  return (
    <div style={{
      borderRadius: 8, overflow: 'hidden',
      border: `1px solid ${entry.level === 'error' ? s.border : 'var(--border)'}`,
      marginBottom: 6,
    }}>
      <button
        onClick={() => hasDetail && setExpanded((v) => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'flex-start', gap: 10,
          padding: '8px 12px', background: entry.level === 'error' ? s.bg : 'var(--bg-raised)',
          border: 'none', cursor: hasDetail ? 'pointer' : 'default', textAlign: 'left',
        }}
      >
        {/* Time */}
        <span style={{ fontSize: 10, color: 'var(--text-3)', fontFamily: 'monospace', flexShrink: 0, marginTop: 2 }}>
          {time}
        </span>

        {/* Level badge */}
        <span style={{
          fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 4, flexShrink: 0,
          background: s.bg, color: s.color, border: `1px solid ${s.border}`, textTransform: 'uppercase', marginTop: 1,
        }}>
          {entry.level}
        </span>

        {/* Tag */}
        <span style={{ fontSize: 10, fontWeight: 600, color: tagColor(entry.tag), flexShrink: 0, marginTop: 2 }}>
          [{entry.tag}]
        </span>

        {/* Message */}
        <span style={{ fontSize: 12, color: entry.level === 'error' ? '#fca5a5' : 'var(--text-1)', flex: 1, lineHeight: 1.5 }}>
          {entry.message}
        </span>

        {hasDetail && (
          <span style={{ fontSize: 10, color: 'var(--text-3)', flexShrink: 0, marginTop: 2 }}>
            {expanded ? '▲' : '▼'}
          </span>
        )}
      </button>

      {/* Expanded detail */}
      {expanded && hasDetail && (
        <div style={{ background: 'var(--bg-base)', padding: '10px 12px', borderTop: `1px solid ${s.border}` }}>
          {entry.meta?.diagnosis && (
            <div style={{ marginBottom: 10, padding: '8px 12px', borderRadius: 7, background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', fontSize: 12, color: '#fde68a', lineHeight: 1.6 }}>
              💡 {entry.meta.diagnosis as string}
            </div>
          )}

          {entry.meta?.responseBody && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>API Response Body:</div>
              <pre style={{ fontSize: 11, color: '#f87171', background: 'rgba(239,68,68,0.06)', padding: '8px 10px', borderRadius: 6, margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all', maxHeight: 200, overflowY: 'auto' }}>
                {String(entry.meta.responseBody)}
              </pre>
            </div>
          )}

          {entry.detail && !entry.meta?.responseBody && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>Detail:</div>
              <pre style={{ fontSize: 11, color: 'var(--text-2)', background: 'var(--bg-overlay)', padding: '8px 10px', borderRadius: 6, margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all', maxHeight: 200, overflowY: 'auto' }}>
                {entry.detail}
              </pre>
            </div>
          )}

          {entry.meta && Object.keys(entry.meta).filter((k) => !['responseBody', 'diagnosis', 'axiosMessage'].includes(k)).length > 0 && (
            <div>
              <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>Meta:</div>
              <pre style={{ fontSize: 11, color: 'var(--text-3)', background: 'var(--bg-overlay)', padding: '8px 10px', borderRadius: 6, margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all', maxHeight: 150, overflowY: 'auto' }}>
                {JSON.stringify(
                  Object.fromEntries(
                    Object.entries(entry.meta).filter(([k]) => !['responseBody', 'diagnosis', 'axiosMessage'].includes(k))
                  ),
                  null, 2
                )}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function Logs() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [filter, setFilter] = useState<'all' | 'error' | 'warn' | 'info'>('all')
  const [tagFilter, setTagFilter] = useState('all')
  const [autoScroll, setAutoScroll] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  const refresh = async () => {
    const fresh = await window.api.getLogs()
    setLogs(fresh)
  }

  useEffect(() => { refresh() }, [])

  // Poll every 2s while page is open
  useEffect(() => {
    const id = setInterval(refresh, 2000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (autoScroll) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs, autoScroll])

  const tags = ['all', ...Array.from(new Set(logs.map((l) => l.tag)))]

  const filtered = logs.filter((l) => {
    if (filter !== 'all' && l.level !== filter) return false
    if (tagFilter !== 'all' && l.tag !== tagFilter) return false
    return true
  })

  const errorCount = logs.filter((l) => l.level === 'error').length
  const warnCount  = logs.filter((l) => l.level === 'warn').length

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '36px 32px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.02em' }}>
            Logs
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>
            {logs.length} entries · {errorCount > 0 ? <span style={{ color: '#f87171' }}>{errorCount} errors</span> : '0 errors'} · {warnCount} warnings
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-3)', cursor: 'pointer' }}>
            <input type="checkbox" checked={autoScroll} onChange={(e) => setAutoScroll(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
            Auto-scroll
          </label>
          <button onClick={refresh} style={{ padding: '6px 12px', borderRadius: 8, fontSize: 12, background: 'var(--bg-overlay)', color: 'var(--text-2)', border: '1px solid var(--border)', cursor: 'pointer' }}>
            ↻ Refresh
          </button>
          <button onClick={async () => { await window.api.clearLogs(); setLogs([]) }}
            style={{ padding: '6px 12px', borderRadius: 8, fontSize: 12, background: 'var(--bg-overlay)', color: 'var(--text-3)', border: '1px solid var(--border)', cursor: 'pointer' }}>
            Clear
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap', flexShrink: 0 }}>
        {/* Level filter */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-raised)', padding: '3px', borderRadius: 8, border: '1px solid var(--border)' }}>
          {(['all', 'error', 'warn', 'info'] as const).map((l) => (
            <button key={l} onClick={() => setFilter(l)} style={{
              padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer',
              background: filter === l ? 'var(--bg-subtle)' : 'transparent',
              color: filter === l ? (l === 'error' ? '#f87171' : l === 'warn' ? '#fbbf24' : 'var(--text-1)') : 'var(--text-3)',
              border: 'none', transition: 'all 0.12s',
            }}>
              {l === 'all' ? 'All' : l.toUpperCase()}
              {l === 'error' && errorCount > 0 && <span style={{ marginLeft: 4, background: 'rgba(239,68,68,0.2)', borderRadius: 4, padding: '0 4px', fontSize: 9 }}>{errorCount}</span>}
            </button>
          ))}
        </div>

        {/* Tag filter */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-raised)', padding: '3px', borderRadius: 8, border: '1px solid var(--border)', flexWrap: 'wrap' }}>
          {tags.map((t) => (
            <button key={t} onClick={() => setTagFilter(t)} style={{
              padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer',
              background: tagFilter === t ? 'var(--bg-subtle)' : 'transparent',
              color: tagFilter === t ? tagColor(t) : 'var(--text-3)',
              border: 'none', transition: 'all 0.12s',
            }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Log list */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-3)', fontSize: 13 }}>
            {logs.length === 0 ? 'No logs yet — generate a video to see activity here.' : 'No entries match the current filter.'}
          </div>
        ) : (
          filtered.map((entry, i) => <LogRow key={`${entry.ts}-${i}`} entry={entry} />)
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
