import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getTemplateById, TemplateField } from '../../../shared/templates'
import { customTemplateToRenderShape } from '../../../shared/custom-template'
import type { GenerationStep, VideoScript, FrameLaunchResult } from '../../../shared/ipc-types'

// ── Frame button ─────────────────────────────────────────────────────────────

function FrameButton({ vsfPath }: { vsfPath: string }) {
  const [status, setStatus] = useState<'idle' | 'launching' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<FrameLaunchResult | null>(null)

  const handleClick = async () => {
    setStatus('launching')
    try {
      const r = await window.api.openInFrame(vsfPath)
      setResult(r)
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done' && result) {
    const msg = result.mode === 'local'
      ? '✓ Opened in Frame (local)'
      : result.mode === 'web'
        ? '✓ Frame opened in browser — import the .vsf file'
        : '✓ Project folder revealed'
    return (
      <div style={{ fontSize: 11, color: '#818cf8', padding: '6px 8px', borderRadius: 7, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', lineHeight: 1.5 }}>
        {msg}
        {result.mode === 'web' && (
          <div style={{ marginTop: 4, color: 'var(--text-3)', fontSize: 10 }}>
            File: <code style={{ fontFamily: 'monospace' }}>{vsfPath.split('\\').pop()}</code>
          </div>
        )}
      </div>
    )
  }

  return (
    <button onClick={handleClick} disabled={status === 'launching'} style={{
      width: '100%', padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 600,
      background: status === 'launching' ? 'var(--bg-muted)' : 'rgba(99,102,241,0.15)',
      color: status === 'launching' ? 'var(--text-3)' : '#818cf8',
      border: '1px solid rgba(99,102,241,0.25)', cursor: status === 'launching' ? 'not-allowed' : 'pointer',
      transition: 'all 0.12s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    }}>
      {status === 'launching' ? '⏳ Launching…' : (
        <>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <polygon points="23 7 16 12 23 17 23 7" />
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
          </svg>
          Polish in Frame
        </>
      )}
    </button>
  )
}

// ── Field input ───────────────────────────────────────────────────────────────

function Field({ field, value, onChange }: {
  field: TemplateField; value: string; onChange: (v: string) => void
}) {
  const [focused, setFocused] = useState(false)
  const base: React.CSSProperties = {
    width: '100%', background: 'var(--bg-overlay)',
    border: `1px solid ${focused ? 'rgba(99,102,241,0.5)' : 'var(--border)'}`,
    boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none',
    borderRadius: 10, color: 'var(--text-1)', padding: '9px 13px', fontSize: 13,
    outline: 'none', transition: 'border-color 0.15s, box-shadow 0.15s', fontFamily: 'inherit',
  }
  const events = {
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
  }

  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 6 }}>
        {field.label}{field.required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
      </label>
      {field.type === 'textarea' ? (
        <textarea {...events} value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder} rows={3}
          style={{ ...base, resize: 'none', lineHeight: 1.6 }} />
      ) : field.type === 'select' ? (
        <select {...events} value={value} onChange={(e) => onChange(e.target.value)}
          style={{ ...base, cursor: 'pointer', appearance: 'none',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'%3E%3Cpath stroke='%238a8aa0' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m19 9-7 7-7-7'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', backgroundSize: 16, paddingRight: 36,
          }}>
          <option value="">Select…</option>
          {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input {...events} type={field.type === 'url' ? 'url' : 'text'} value={value}
          onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} style={base} />
      )}
      {field.hint && <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 5 }}>{field.hint}</p>}
    </div>
  )
}

// ── Progress panel ────────────────────────────────────────────────────────────

const STEP_ORDER: GenerationStep['id'][] = ['script', 'images', 'audio', 'assembly']
const STEP_ICONS: Record<string, string> = { script: '✍', images: '🖼', audio: '🎙', assembly: '🎬' }

function ProgressPanel({ steps, videoPath, vsfPath, script, onPlay, onReveal }: {
  steps: GenerationStep[]; videoPath: string | null; vsfPath: string | null
  script: VideoScript | null; onPlay: () => void; onReveal: () => void
}) {
  const stepMap = Object.fromEntries(steps.map((s) => [s.id, s]))
  const doneCount = steps.filter((s) => s.status === 'done').length
  const hasError = steps.some((s) => s.status === 'error')
  const pct = steps.length ? (doneCount / STEP_ORDER.length) * 100 : 0

  return (
    <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 16, padding: '20px', position: 'sticky', top: 0 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 16 }}>
        Generation
      </div>

      {steps.length > 0 ? (
        <>
          {/* Progress bar */}
          <div style={{ height: 3, background: 'var(--bg-muted)', borderRadius: 99, overflow: 'hidden', marginBottom: 16 }}>
            <div style={{ height: '100%', width: `${pct}%`, background: hasError ? '#ef4444' : 'var(--accent)', borderRadius: 99, transition: 'width 0.4s ease' }} />
          </div>

          {/* Steps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: videoPath ? 18 : 0 }}>
            {STEP_ORDER.map((id) => {
              const step = stepMap[id]; if (!step) return null
              const color = step.status === 'done' ? '#4ade80' : step.status === 'error' ? '#f87171' : step.status === 'active' ? 'var(--accent-hi)' : 'var(--text-3)'
              return (
                <div key={id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ width: 18, textAlign: 'center', flexShrink: 0, fontSize: 12, color, marginTop: 1 }}>
                    {step.status === 'done' ? '✓' : step.status === 'error' ? '✗' : step.status === 'active' ? STEP_ICONS[id] : '○'}
                  </span>
                  <div>
                    <div style={{ fontSize: 12, color: step.status === 'pending' ? 'var(--text-3)' : 'var(--text-1)', fontWeight: step.status === 'active' ? 600 : 400 }}>{step.label}</div>
                    {step.detail && <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 1 }}>{step.detail}</div>}
                    {step.error && <div style={{ fontSize: 11, color: '#f87171', marginTop: 2, lineHeight: 1.4 }}>{step.error}</div>}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <div style={{ padding: '20px 0', textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🎬</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', lineHeight: 1.7 }}>
            Fill the form and click<br />Generate Video to begin.
          </div>
          <div style={{ marginTop: 16, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 7 }}>
            {['Script via LLM', 'Scene images via AI', 'Voiceover via TTS', 'Final 9:16 MP4'].map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--text-3)', alignItems: 'center' }}>
                <span style={{ width: 16, height: 16, borderRadius: 99, background: 'var(--bg-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, flexShrink: 0 }}>{i + 1}</span>
                {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Result */}
      {videoPath && (
        <div style={{ padding: '14px', borderRadius: 10, background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.2)' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#4ade80', marginBottom: 8 }}>✓ Video ready</div>
          <div style={{ fontSize: 10, color: 'var(--text-3)', wordBreak: 'break-all', fontFamily: 'monospace', marginBottom: 12 }}>
            {videoPath.split('\\').pop()}
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <button onClick={onPlay} style={{ flex: 1, padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 600, background: '#15803d', color: '#fff', border: 'none', cursor: 'pointer' }}>▶ Play</button>
            <button onClick={onReveal} style={{ flex: 1, padding: '8px', borderRadius: 8, fontSize: 12, background: 'var(--bg-overlay)', color: 'var(--text-2)', border: '1px solid var(--border)', cursor: 'pointer' }}>📂 Folder</button>
          </div>
          {vsfPath && <FrameButton vsfPath={vsfPath} />}
        </div>
      )}

      {/* Script preview */}
      {script && (
        <details style={{ marginTop: 14 }}>
          <summary style={{ fontSize: 11, color: 'var(--text-3)', cursor: 'pointer', userSelect: 'none', listStyle: 'none' }}>
            ▸ Script ({script.scenes.length} scenes)
          </summary>
          <div style={{ marginTop: 10, maxHeight: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {script.scenes.map((s, i) => (
              <div key={s.id} style={{ borderLeft: '2px solid var(--accent-dim)', paddingLeft: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--accent-hi)', fontWeight: 600, marginBottom: 2 }}>Scene {i + 1}</div>
                <div style={{ fontSize: 11, color: 'var(--text-2)', lineHeight: 1.5 }}>{s.narration}</div>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Generate() {
  const { templateId } = useParams<{ templateId: string }>()
  const navigate = useNavigate()

  const [template, setTemplate] = useState<ReturnType<typeof getTemplateById> | null>(null)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [generating, setGenerating] = useState(false)
  const [steps, setSteps] = useState<GenerationStep[]>([])
  const [videoPath, setVideoPath] = useState<string | null>(null)
  const [vsfPath, setVsfPath] = useState<string | null>(null)
  const [script, setScript] = useState<VideoScript | null>(null)
  const [error, setError] = useState<string | null>(null)
  const unsubRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!templateId) return
    const built = getTemplateById(templateId)
    if (built) {
      setTemplate(built)
      const d: Record<string, string> = {}
      built.fields.forEach((f) => { if (f.type === 'select' && f.options?.[0]) d[f.key] = f.options[0].value })
      setFormData(d); return
    }
    window.api.listCustomTemplates().then((all) => {
      const found = all.find((t) => t.id === templateId)
      if (found) {
        const shaped = customTemplateToRenderShape(found)
        setTemplate(shaped as ReturnType<typeof getTemplateById>)
        const d: Record<string, string> = {}
        shaped.fields.forEach((f) => { if (f.type === 'select' && f.options?.[0]) d[f.key] = f.options[0].value })
        setFormData(d)
      } else navigate('/')
    })
  }, [templateId])

  const handleGenerate = async () => {
    if (!template || !templateId) return
    const missing = template.fields.filter((f) => f.required && !formData[f.key]?.trim()).map((f) => f.label)
    if (missing.length) { setError(`Required: ${missing.join(', ')}`); return }
    setError(null); setGenerating(true); setVideoPath(null); setVsfPath(null); setScript(null)
    setSteps([
      { id: 'script', status: 'pending', label: 'Generate script' },
      { id: 'images', status: 'pending', label: 'Generate scene images' },
      { id: 'audio', status: 'pending', label: 'Generate voiceover' },
      { id: 'assembly', status: 'pending', label: 'Assemble video' },
    ])
    unsubRef.current = window.api.onGenerationStep((step) => {
      setSteps((p) => { const i = p.findIndex((s) => s.id === step.id); return i >= 0 ? p.map((s, j) => j === i ? step : s) : [...p, step] })
    })
    try {
      const result = await window.api.generateVideo({ templateId, formData })
      if (result.success && result.videoPath) {
        setVideoPath(result.videoPath)
        if (result.vsfPath) setVsfPath(result.vsfPath)
        if (result.script) setScript(result.script)
      }
      else setError(result.error ?? 'Generation failed.')
    } catch (err) { setError(String(err)) }
    finally { setGenerating(false); unsubRef.current?.(); unsubRef.current = null }
  }

  if (!template) return (
    <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 13 }}>
      Loading…
    </div>
  )

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '36px 32px' }}>
      {/* Back + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: 13, padding: 0, transition: 'color 0.12s' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-1)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-3)')}>
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back
        </button>
        <span style={{ color: 'var(--border-hi)', fontSize: 18 }}>|</span>
        <span style={{ fontSize: 22 }}>{template.emoji}</span>
        <h1 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.02em' }}>{template.name}</h1>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, alignItems: 'start' }}>
        {/* Form */}
        <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 16, padding: '24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {template.fields.map((field) => (
            <Field key={field.key} field={field} value={formData[field.key] ?? ''}
              onChange={(v) => setFormData((p) => ({ ...p, [field.key]: v }))} />
          ))}

          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 10, fontSize: 12, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
              {error}
            </div>
          )}

          <button onClick={handleGenerate} disabled={generating} style={{
            marginTop: 4, padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 700,
            background: generating ? 'var(--bg-muted)' : 'var(--accent)',
            color: generating ? 'var(--text-3)' : '#fff', border: 'none',
            cursor: generating ? 'not-allowed' : 'pointer',
            boxShadow: generating ? 'none' : '0 1px 2px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
            transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
            {generating ? '⏳  Generating…' : '🎬  Generate Video'}
          </button>
        </div>

        <ProgressPanel steps={steps} videoPath={videoPath} vsfPath={vsfPath} script={script}
          onPlay={() => videoPath && window.api.openVideoFile(videoPath)}
          onReveal={() => videoPath && window.api.revealInExplorer(videoPath)} />
      </div>
    </div>
  )
}
