import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import libraryData from '../../../shared/template-library.json'
import type { CustomTemplate } from '../../../shared/custom-template'

type LibraryTemplate = Omit<CustomTemplate, 'id' | 'createdAt'> & { libraryId: string }

const CAT_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'affiliate', label: '🛍️  Affiliate' },
  { value: 'education', label: '🎓  Education' },
  { value: 'general', label: '📋  General' },
]

const CAT_STYLE: Record<string, { color: string; bg: string; border: string }> = {
  affiliate: { color: '#fb923c', bg: 'rgba(251,146,60,0.1)', border: 'rgba(251,146,60,0.2)' },
  education: { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)', border: 'rgba(96,165,250,0.2)' },
  general:   { color: '#a3a3b4', bg: 'rgba(163,163,180,0.08)', border: 'rgba(163,163,180,0.15)' },
}

export default function Library() {
  const navigate = useNavigate()
  const library = libraryData as LibraryTemplate[]
  const [installed, setInstalled] = useState<Set<string>>(new Set())
  const [installing, setInstalling] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    window.api.listCustomTemplates().then((t) => {
      setInstalled(new Set(t.filter((x) => x.libraryId).map((x) => x.libraryId as string)))
    })
  }, [])

  const handleInstall = async (t: LibraryTemplate) => {
    setInstalling(t.libraryId)
    try {
      await window.api.installLibraryTemplate(t as CustomTemplate)
      setInstalled((p) => new Set([...p, t.libraryId]))
    } finally { setInstalling(null) }
  }

  const filtered = filter === 'all' ? library : library.filter((t) => t.category === filter)

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 36px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: 13, padding: 0 }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-1)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-3)')}>
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
              Back
            </button>
            <span style={{ color: 'var(--border)', fontSize: 18 }}>|</span>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.02em' }}>Template Library</h1>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-2)', margin: 0 }}>
            {library.length} curated templates — install any to add it to your gallery.
          </p>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-3)', background: 'var(--bg-overlay)', padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
          {installed.size} installed
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24, background: 'var(--bg-raised)', padding: '4px', borderRadius: 10, width: 'fit-content', border: '1px solid var(--border)' }}>
        {CAT_FILTERS.map((opt) => (
          <button key={opt.value} onClick={() => setFilter(opt.value)} style={{
            padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 500, cursor: 'pointer',
            border: 'none', transition: 'all 0.12s',
            background: filter === opt.value ? 'var(--bg-subtle)' : 'transparent',
            color: filter === opt.value ? 'var(--text-1)' : 'var(--text-3)',
          }}>
            {opt.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {filtered.map((t) => {
          const isInstalled = installed.has(t.libraryId)
          const isInstalling = installing === t.libraryId
          const cat = CAT_STYLE[t.category] ?? CAT_STYLE.general

          return (
            <div key={t.libraryId} style={{
              background: 'var(--bg-raised)',
              border: `1px solid ${isInstalled ? 'rgba(74,222,128,0.2)' : 'var(--border)'}`,
              borderRadius: 14, padding: '18px',
              display: 'flex', flexDirection: 'column', gap: 12,
              transition: 'border-color 0.15s',
            }}>
              {/* Card header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <span style={{ fontSize: 30, lineHeight: 1 }}>{t.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', marginBottom: 5 }}>{t.name}</div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 99, textTransform: 'capitalize', color: cat.color, background: cat.bg, border: `1px solid ${cat.border}` }}>
                      {t.category}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-3)' }}>~{t.targetDurationSec}s</span>
                  </div>
                </div>
              </div>

              <p style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {t.description}
              </p>

              {/* Fields preview */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {t.fields.slice(0, 3).map((f) => (
                  <span key={f.key} style={{ fontSize: 10, padding: '2px 8px', borderRadius: 99, background: 'var(--bg-overlay)', color: 'var(--text-3)', border: '1px solid var(--border)' }}>
                    {f.label}
                  </span>
                ))}
                {t.fields.length > 3 && (
                  <span style={{ fontSize: 10, color: 'var(--text-3)' }}>+{t.fields.length - 3} more</span>
                )}
              </div>

              {/* Action */}
              {isInstalled ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, color: '#4ade80', fontWeight: 500 }}>✓ Installed</span>
                  <button onClick={() => navigate('/')} style={{ fontSize: 11, color: 'var(--accent-hi)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                    Use it →
                  </button>
                </div>
              ) : (
                <button onClick={() => handleInstall(t)} disabled={isInstalling} style={{
                  padding: '9px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: isInstalling ? 'var(--bg-muted)' : 'var(--accent-dim)',
                  color: isInstalling ? 'var(--text-3)' : 'var(--accent-hi)',
                  border: `1px solid ${isInstalling ? 'var(--border)' : 'rgba(99,102,241,0.25)'}`,
                  cursor: isInstalling ? 'not-allowed' : 'pointer', transition: 'all 0.12s',
                }}>
                  {isInstalling ? 'Installing…' : '+ Install Template'}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-3)', fontSize: 13 }}>No templates in this category.</div>
      )}
    </div>
  )
}
