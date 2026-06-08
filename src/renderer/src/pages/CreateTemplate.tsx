import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { TemplateField } from '../../../shared/templates'

// ── Constants ─────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { value: 'affiliate', label: '🛍️  Affiliate', desc: 'Product reviews, deals, unboxings' },
  { value: 'education', label: '🎓  Education', desc: 'IT, cybersecurity, career tips' },
  { value: 'general',   label: '📋  General',   desc: 'Lists, comparisons, how-tos' },
  { value: 'custom',    label: '✨  Custom',     desc: 'Anything else' },
]

const EMOJI_PICKS = ['🎬','🎯','💡','🔥','⚡','🛍️','🔐','🌐','🚀','🧠','📦','💰','⚖️','🛠️','📚','🏆','📱','💻']
const FIELD_TYPES = ['text', 'textarea', 'select', 'url'] as const
type FieldType = typeof FIELD_TYPES[number]

// ── Atoms ─────────────────────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 6 }}>{children}</label>
}

function TextInput({ value, onChange, placeholder, type = 'text' }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string
}) {
  const [focused, setFocused] = useState(false)
  return (
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={{
        width: '100%', background: 'var(--bg-overlay)',
        border: `1px solid ${focused ? 'rgba(99,102,241,0.5)' : 'var(--border)'}`,
        boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none',
        borderRadius: 10, color: 'var(--text-1)', padding: '9px 13px',
        fontSize: 13, outline: 'none', transition: 'all 0.15s', fontFamily: 'inherit',
      }} />
  )
}

// ── Step dots ─────────────────────────────────────────────────────────────────

function StepBar({ current }: { current: number }) {
  const steps = [{ n: 1, label: 'Describe' }, { n: 2, label: 'Fields' }, { n: 3, label: 'Prompt' }]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32 }}>
      {steps.map((s, i) => (
        <div key={s.n} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 99, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, transition: 'all 0.2s',
              background: s.n < current ? 'rgba(74,222,128,0.15)' : s.n === current ? 'var(--accent)' : 'var(--bg-overlay)',
              color: s.n < current ? '#4ade80' : s.n === current ? '#fff' : 'var(--text-3)',
              border: `1px solid ${s.n < current ? 'rgba(74,222,128,0.3)' : s.n === current ? 'var(--accent)' : 'var(--border)'}`,
            }}>
              {s.n < current ? '✓' : s.n}
            </div>
            <span style={{ fontSize: 12, fontWeight: s.n === current ? 600 : 400, color: s.n === current ? 'var(--text-1)' : 'var(--text-3)' }}>
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ width: 32, height: 1, background: s.n < current ? 'rgba(74,222,128,0.3)' : 'var(--border)', margin: '0 12px' }} />
          )}
        </div>
      ))}
    </div>
  )
}

// ── Field row ─────────────────────────────────────────────────────────────────

function FieldRow({ field, index, total, onChange, onRemove, onMove }: {
  field: TemplateField; index: number; total: number
  onChange: (f: TemplateField) => void; onRemove: () => void; onMove: (d: -1 | 1) => void
}) {
  return (
    <div style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        {/* Move buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingTop: 2 }}>
          <button onClick={() => onMove(-1)} disabled={index === 0} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: index === 0 ? 'not-allowed' : 'pointer', fontSize: 10, padding: '1px 3px', opacity: index === 0 ? 0.3 : 1 }}>▲</button>
          <button onClick={() => onMove(1)} disabled={index === total - 1} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: index === total - 1 ? 'not-allowed' : 'pointer', fontSize: 10, padding: '1px 3px', opacity: index === total - 1 ? 0.3 : 1 }}>▼</button>
        </div>
        {/* Key + Label */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>Field key</div>
            <input value={field.key} onChange={(e) => onChange({ ...field, key: e.target.value.replace(/\s/g, '_') })}
              placeholder="productName" style={{ width: '100%', background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text-1)', padding: '6px 10px', fontSize: 12, outline: 'none', fontFamily: 'monospace' }} />
          </div>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>Label</div>
            <input value={field.label} onChange={(e) => onChange({ ...field, label: e.target.value })}
              placeholder="Product Name" style={{ width: '100%', background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text-1)', padding: '6px 10px', fontSize: 12, outline: 'none', fontFamily: 'inherit' }} />
          </div>
        </div>
        {/* Delete */}
        <button onClick={onRemove} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: 18, padding: '0 4px', lineHeight: 1, marginTop: 2 }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#f87171')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-3)')}>×</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 8 }}>
        <div>
          <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>Type</div>
          <select value={field.type} onChange={(e) => onChange({ ...field, type: e.target.value as FieldType })}
            style={{ width: '100%', background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text-1)', padding: '6px 10px', fontSize: 12, outline: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
            {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>Placeholder</div>
          <input value={field.placeholder ?? ''} onChange={(e) => onChange({ ...field, placeholder: e.target.value })}
            placeholder="e.g. Type something…" style={{ width: '100%', background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text-1)', padding: '6px 10px', fontSize: 12, outline: 'none', fontFamily: 'inherit' }} />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-3)', cursor: 'pointer' }}>
          <input type="checkbox" checked={field.required ?? false} onChange={(e) => onChange({ ...field, required: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
          Required
        </label>
        {field.type === 'select' && (
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 3 }}>Options (comma-sep, "value:Label")</div>
            <input value={(field.options ?? []).map((o) => `${o.value}:${o.label}`).join(', ')}
              onChange={(e) => onChange({ ...field, options: e.target.value.split(',').map((s) => { const [v, ...l] = s.trim().split(':'); return { value: v.trim(), label: l.join(':').trim() || v.trim() } }) })}
              placeholder="yes:Yes, no:No" style={{ width: '100%', background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text-1)', padding: '5px 10px', fontSize: 11, outline: 'none', fontFamily: 'inherit' }} />
          </div>
        )}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CreateTemplate() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)

  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🎬')
  const [category, setCategory] = useState<'affiliate' | 'education' | 'general' | 'custom'>('general')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState(55)

  const [fields, setFields] = useState<TemplateField[]>([
    { key: 'topic', label: 'Topic', type: 'text', placeholder: '', required: true },
  ])

  const [promptTemplate, setPromptTemplate] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const addField = () => setFields((p) => [...p, { key: `field_${p.length + 1}`, label: `Field ${p.length + 1}`, type: 'text', required: false }])
  const updateField = (i: number, f: TemplateField) => setFields((p) => p.map((x, j) => j === i ? f : x))
  const removeField = (i: number) => setFields((p) => p.filter((_, j) => j !== i))
  const moveField = (i: number, d: -1 | 1) => setFields((p) => { const n = [...p]; const s = i + d; if (s < 0 || s >= n.length) return n; [n[i], n[s]] = [n[s], n[i]]; return n })

  const handleGeneratePrompt = async () => {
    setGenerating(true); setGenError('')
    try {
      const r = await window.api.generateTemplatePrompt(name, description, category, fields, duration)
      if (r.prompt) setPromptTemplate(r.prompt)
      else setGenError(r.error ?? 'Generation failed')
    } catch (e) { setGenError(String(e)) }
    finally { setGenerating(false) }
  }

  const handleSave = async () => {
    setSaving(true)
    await window.api.saveCustomTemplate({ name, emoji, category, description, targetDurationSec: duration, fields, scriptPromptTemplate: promptTemplate, source: 'user' })
    setSaved(true); setTimeout(() => navigate('/'), 1200)
    setSaving(false)
  }

  const canGo2 = name.trim().length > 0 && description.trim().length > 0
  const canGo3 = fields.length > 0 && fields.every((f) => f.key.trim() && f.label.trim())
  const canSave = promptTemplate.trim().length > 50

  const btnBase: React.CSSProperties = { padding: '10px 20px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none', transition: 'all 0.15s' }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '40px 36px' }}>
      {/* Back + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: 13, padding: 0 }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-1)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-3)')}>
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back
        </button>
        <span style={{ color: 'var(--border)', fontSize: 18 }}>|</span>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.02em' }}>Create Template</h1>
      </div>

      <StepBar current={step} />

      <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 16, padding: '28px' }}>

        {/* ── Step 1 ── */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <Label>Template Name</Label>
              <TextInput value={name} onChange={setName} placeholder="e.g. Shopee Flash Sale Alert" />
            </div>

            <div>
              <Label>Emoji</Label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {EMOJI_PICKS.map((e) => (
                  <button key={e} onClick={() => setEmoji(e)} style={{
                    fontSize: 22, padding: '6px 8px', borderRadius: 8, cursor: 'pointer',
                    background: emoji === e ? 'var(--accent-dim)' : 'var(--bg-overlay)',
                    border: `1px solid ${emoji === e ? 'rgba(99,102,241,0.3)' : 'var(--border)'}`,
                    transition: 'all 0.12s',
                  }}>{e}</button>
                ))}
                <input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={2}
                  style={{ width: 46, textAlign: 'center', background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-1)', padding: '6px', fontSize: 22, outline: 'none' }}
                  placeholder="✏️" />
              </div>
            </div>

            <div>
              <Label>Category</Label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {CATEGORIES.map((c) => (
                  <button key={c.value} onClick={() => setCategory(c.value as typeof category)} style={{
                    padding: '12px 14px', borderRadius: 10, textAlign: 'left', cursor: 'pointer',
                    background: category === c.value ? 'var(--accent-dim)' : 'var(--bg-overlay)',
                    border: `1px solid ${category === c.value ? 'rgba(99,102,241,0.25)' : 'var(--border)'}`,
                    transition: 'all 0.12s',
                  }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', marginBottom: 2 }}>{c.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{c.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this template is for and who should use it…"
                rows={3} style={{ width: '100%', background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-1)', padding: '9px 13px', fontSize: 13, outline: 'none', resize: 'none', lineHeight: 1.6, fontFamily: 'inherit' }} />
            </div>

            <div>
              <Label>Target Duration: <span style={{ color: 'var(--accent-hi)' }}>{duration}s</span></Label>
              <input type="range" min={20} max={90} step={5} value={duration} onChange={(e) => setDuration(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-3)', marginTop: 4 }}>
                <span>20s</span><span>Shorts max (60s)</span><span>90s</span>
              </div>
            </div>

            <button onClick={() => setStep(2)} disabled={!canGo2} style={{ ...btnBase, background: canGo2 ? 'var(--accent)' : 'var(--bg-muted)', color: canGo2 ? '#fff' : 'var(--text-3)', cursor: canGo2 ? 'pointer' : 'not-allowed' }}>
              Next: Define Fields →
            </button>
          </div>
        )}

        {/* ── Step 2 ── */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: 13, color: 'var(--text-2)', margin: '0 0 8px', lineHeight: 1.6 }}>
              Define the form fields users will fill in. Each field key becomes a <code style={{ background: 'var(--bg-overlay)', padding: '1px 6px', borderRadius: 4, fontSize: 12, color: 'var(--accent-hi)' }}>{'{{key}}'}</code> in your prompt.
            </p>

            {fields.map((f, i) => (
              <FieldRow key={i} field={f} index={i} total={fields.length}
                onChange={(nf) => updateField(i, nf)} onRemove={() => removeField(i)} onMove={(d) => moveField(i, d)} />
            ))}

            <button onClick={addField} style={{
              padding: '10px', borderRadius: 10, fontSize: 12, cursor: 'pointer',
              background: 'transparent', color: 'var(--text-3)', border: '1px dashed var(--border)',
              transition: 'all 0.12s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent-hi)' }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}>
              + Add Field
            </button>

            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button onClick={() => setStep(1)} style={{ ...btnBase, flex: 1, background: 'var(--bg-overlay)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>← Back</button>
              <button onClick={() => setStep(3)} disabled={!canGo3} style={{ ...btnBase, flex: 2, background: canGo3 ? 'var(--accent)' : 'var(--bg-muted)', color: canGo3 ? '#fff' : 'var(--text-3)', cursor: canGo3 ? 'pointer' : 'not-allowed' }}>
                Next: Script Prompt →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3 ── */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <Label>Script Prompt Template</Label>
              <button onClick={handleGeneratePrompt} disabled={generating} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: generating ? 'not-allowed' : 'pointer',
                background: generating ? 'var(--bg-muted)' : 'rgba(139,92,246,0.15)',
                color: generating ? 'var(--text-3)' : '#a78bfa',
                border: `1px solid ${generating ? 'var(--border)' : 'rgba(139,92,246,0.25)'}`,
                transition: 'all 0.12s',
              }}>
                {generating ? '⏳ Generating…' : '✨ Generate with AI'}
              </button>
            </div>

            {genError && (
              <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5', fontSize: 12 }}>
                {genError}
              </div>
            )}

            <textarea value={promptTemplate} onChange={(e) => setPromptTemplate(e.target.value)} rows={12}
              placeholder={`Describe what the LLM should write. Use {{fieldKey}} for your form fields.\n\nExample:\nYou are a video scriptwriter.\nTopic: {{topic}}\n\nWrite a 50s YouTube Short. Return ONLY JSON:\n{"title":"...","totalEstimatedDuration":50,"scenes":[...]}`}
              style={{ width: '100%', background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-1)', padding: '12px 14px', fontSize: 12, outline: 'none', resize: 'vertical', lineHeight: 1.7, fontFamily: 'monospace' }} />

            {/* Variable chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text-3)' }}>Insert:</span>
              {fields.map((f) => (
                <button key={f.key} onClick={() => setPromptTemplate((p) => p + `{{${f.key}}}`)}
                  style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, cursor: 'pointer', fontFamily: 'monospace', background: 'var(--accent-dim)', color: 'var(--accent-hi)', border: '1px solid rgba(99,102,241,0.2)', transition: 'all 0.1s' }}>
                  {`{{${f.key}}}`}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setStep(2)} style={{ ...btnBase, flex: 1, background: 'var(--bg-overlay)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>← Back</button>
              <button onClick={handleSave} disabled={!canSave || saving} style={{
                ...btnBase, flex: 2,
                background: saved ? '#15803d' : canSave ? 'var(--accent)' : 'var(--bg-muted)',
                color: canSave || saved ? '#fff' : 'var(--text-3)',
                cursor: canSave && !saving ? 'pointer' : 'not-allowed',
              }}>
                {saved ? '✓ Saved!' : saving ? 'Saving…' : '💾 Save Template'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
