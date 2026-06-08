import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { TEMPLATES } from '../../../shared/templates'
import type { CustomTemplate } from '../../../shared/custom-template'
import { customTemplateToRenderShape } from '../../../shared/custom-template'

// ── Category config ───────────────────────────────────────────────────────────

const CAT_CONFIG: Record<string, { color: string; bg: string; border: string; gradient: string }> = {
  affiliate: {
    color: '#fb923c', bg: 'rgba(251,146,60,0.1)', border: 'rgba(251,146,60,0.2)',
    gradient: 'linear-gradient(135deg, rgba(251,146,60,0.15), rgba(239,68,68,0.08))',
  },
  education: {
    color: '#60a5fa', bg: 'rgba(96,165,250,0.1)', border: 'rgba(96,165,250,0.2)',
    gradient: 'linear-gradient(135deg, rgba(96,165,250,0.12), rgba(99,102,241,0.08))',
  },
  general: {
    color: '#a3a3b4', bg: 'rgba(163,163,180,0.08)', border: 'rgba(163,163,180,0.15)',
    gradient: 'linear-gradient(135deg, rgba(163,163,180,0.08), transparent)',
  },
  custom: {
    color: '#c084fc', bg: 'rgba(192,132,252,0.1)', border: 'rgba(192,132,252,0.2)',
    gradient: 'linear-gradient(135deg, rgba(192,132,252,0.12), rgba(99,102,241,0.08))',
  },
}

type RenderTemplate = {
  id: string; name: string; description: string
  category: string; emoji: string; aspectRatio: string
  targetDurationSec: number; isCustom?: boolean; _customId?: string
}

// ── Template Card ─────────────────────────────────────────────────────────────

function TemplateCard({
  template, onClick, onDelete,
}: {
  template: RenderTemplate
  onClick: () => void
  onDelete?: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const cfg = CAT_CONFIG[template.category] ?? CAT_CONFIG.general

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? 'var(--bg-overlay)' : 'var(--bg-raised)',
        border: `1px solid ${hovered ? cfg.border : 'var(--border)'}`,
        borderRadius: 16,
        padding: '20px',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        transform: hovered ? 'translateY(-1px)' : 'none',
        boxShadow: hovered ? `0 8px 24px rgba(0,0,0,0.3), 0 0 0 1px ${cfg.border}` : 'none',
        position: 'relative',
        overflow: 'hidden',
      }}
      onClick={onClick}
    >
      {/* Gradient accent */}
      {hovered && (
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: cfg.gradient, opacity: 0.8,
        }} />
      )}

      {/* Delete button */}
      {onDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete() }}
          style={{
            position: 'absolute', top: 12, right: 12,
            width: 24, height: 24, borderRadius: 6,
            background: 'var(--bg-subtle)', border: '1px solid var(--border)',
            color: 'var(--text-3)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, opacity: hovered ? 1 : 0, transition: 'opacity 0.15s',
          }}
          title="Delete"
        >×</button>
      )}

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Emoji */}
        <div style={{
          fontSize: 32, marginBottom: 14, lineHeight: 1,
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
        }}>
          {template.emoji}
        </div>

        {/* Category + custom badge */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
          <span style={{
            fontSize: 10, fontWeight: 600, textTransform: 'capitalize', letterSpacing: '0.04em',
            padding: '2px 8px', borderRadius: 99,
            color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`,
          }}>
            {template.category}
          </span>
          {template.isCustom && (
            <span style={{
              fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 99,
              color: 'var(--accent-hi)', background: 'var(--accent-dim)',
              border: '1px solid rgba(99,102,241,0.2)',
            }}>
              custom
            </span>
          )}
        </div>

        {/* Title */}
        <div style={{
          fontSize: 14, fontWeight: 600, color: 'var(--text-1)',
          marginBottom: 6, letterSpacing: '-0.01em',
          transition: 'color 0.15s',
        }}>
          {template.name}
        </div>

        {/* Description */}
        <div style={{
          fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6,
          marginBottom: 16, display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {template.description}
        </div>

        {/* Meta row */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>📱 {template.aspectRatio}</span>
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>⏱ ~{template.targetDurationSec}s</span>
          {hovered && (
            <span style={{
              marginLeft: 'auto', fontSize: 11, fontWeight: 500,
              color: 'var(--accent-hi)', display: 'flex', alignItems: 'center', gap: 4,
            }}>
              Use template <span>→</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Section ───────────────────────────────────────────────────────────────────

function Section({ title, items, onDelete }: {
  title: string; items: RenderTemplate[]
  onDelete?: (id: string) => void
}) {
  const navigate = useNavigate()
  if (items.length === 0) return null
  return (
    <section style={{ marginBottom: 36 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 14 }}>
        {title}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
        {items.map((t) => (
          <TemplateCard
            key={t.id}
            template={t}
            onClick={() => navigate(`/generate/${t.id}`)}
            onDelete={t.isCustom && onDelete ? () => onDelete(t._customId ?? t.id) : undefined}
          />
        ))}
      </div>
    </section>
  )
}

// ── Home ──────────────────────────────────────────────────────────────────────

export default function Home() {
  const navigate = useNavigate()
  const [custom, setCustom] = useState<CustomTemplate[]>([])

  useEffect(() => { window.api.listCustomTemplates().then(setCustom) }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this template?')) return
    await window.api.deleteCustomTemplate(id)
    setCustom((p) => p.filter((t) => t.id !== id))
  }

  const all = [
    ...TEMPLATES.map((t) => ({ ...t, isCustom: false, _customId: t.id })),
    ...custom.map((t) => ({ ...customTemplateToRenderShape(t), isCustom: true, _customId: t.id })),
  ]

  const byCategory = {
    affiliate: all.filter((t) => t.category === 'affiliate'),
    education:  all.filter((t) => t.category === 'education'),
    general:    all.filter((t) => t.category === 'general'),
    custom:     all.filter((t) => t.category === 'custom'),
  }

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 36px' }}>

      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 36 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.02em' }}>
            Template Gallery
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 6 }}>
            Pick a template, fill the form, generate a ready-to-upload Short in minutes.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            onClick={() => navigate('/library')}
            style={{
              padding: '8px 14px', borderRadius: 10, fontSize: 12, fontWeight: 500, cursor: 'pointer',
              background: 'var(--bg-overlay)', color: 'var(--text-2)',
              border: '1px solid var(--border)', transition: 'all 0.12s',
            }}
            onMouseEnter={(e) => { (e.target as HTMLButtonElement).style.color = 'var(--text-1)'; (e.target as HTMLButtonElement).style.background = 'var(--bg-subtle)' }}
            onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.color = 'var(--text-2)'; (e.target as HTMLButtonElement).style.background = 'var(--bg-overlay)' }}
          >
            Browse Library
          </button>
          <button
            onClick={() => navigate('/create-template')}
            style={{
              padding: '8px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              background: 'var(--accent)', color: '#fff', border: 'none',
              boxShadow: '0 1px 2px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
              transition: 'all 0.12s',
            }}
          >
            + Create Template
          </button>
        </div>
      </div>

      {/* Sections */}
      <Section title="🛍️  Affiliate" items={byCategory.affiliate} />
      <Section title="🎓  Education" items={byCategory.education} />
      <Section title="📋  General" items={byCategory.general} />
      <Section title="✨  My Templates" items={byCategory.custom} onDelete={handleDelete} />

      {/* Empty state */}
      {all.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-3)' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🎬</div>
          <p style={{ fontSize: 14 }}>No templates yet.</p>
          <button onClick={() => navigate('/library')} style={{
            marginTop: 16, padding: '10px 20px', borderRadius: 10,
            background: 'var(--accent)', color: '#fff', border: 'none',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}>
            Browse Library →
          </button>
        </div>
      )}

    </div>
  )
}
