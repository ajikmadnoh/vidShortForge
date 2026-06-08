import { useState, useEffect } from 'react'
import {
  LLM_PROVIDERS, PROVIDER_APIS, INFERENCE_PROVIDERS,
  IMAGE_PROVIDERS, TTS_PROVIDERS,
  getProviderById, DEFAULT_PROVIDER_ID, DEFAULT_IMAGE_PROVIDER_ID,
  DEFAULT_TTS_PROVIDER_ID, getDefaultVoiceForLanguage,
} from '../../../shared/provider-config'
import { LANGUAGES, DEFAULT_LANGUAGE_CODE } from '../../../shared/languages'

// ── Atoms ─────────────────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>{children}</div>
}

function Label({ children }: { children: React.ReactNode }) {
  return <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 6 }}>{children}</label>
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 5, lineHeight: 1.5 }}>{children}</p>
}

function Input({ value, onChange, placeholder, type = 'text' }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string
}) {
  const [f, setF] = useState(false)
  return (
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      onFocus={() => setF(true)} onBlur={() => setF(false)}
      style={{ width: '100%', background: 'var(--bg-overlay)', border: `1px solid ${f ? 'rgba(99,102,241,0.5)' : 'var(--border)'}`, boxShadow: f ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none', borderRadius: 10, color: 'var(--text-1)', padding: '9px 13px', fontSize: 13, outline: 'none', transition: 'all 0.15s', fontFamily: 'inherit' }} />
  )
}

function Select({ value, onChange, children }: {
  value: string; onChange: (v: string) => void; children: React.ReactNode
}) {
  const [f, setF] = useState(false)
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} onFocus={() => setF(true)} onBlur={() => setF(false)}
      style={{ width: '100%', background: 'var(--bg-overlay)', border: `1px solid ${f ? 'rgba(99,102,241,0.5)' : 'var(--border)'}`, boxShadow: f ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none', borderRadius: 10, color: 'var(--text-1)', padding: '9px 13px', fontSize: 13, outline: 'none', cursor: 'pointer', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'%3E%3Cpath stroke='%238a8aa0' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m19 9-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', backgroundSize: 16, paddingRight: 36, transition: 'all 0.15s', fontFamily: 'inherit' }}>
      {children}
    </select>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px', display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>{children}</div>
}

function InfoBox({ children, variant = 'neutral' }: { children: React.ReactNode; variant?: 'neutral' | 'warn' | 'free' }) {
  const styles = {
    neutral: { background: 'var(--bg-overlay)', border: '1px solid var(--border)', color: 'var(--text-3)' },
    warn:    { background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.2)', color: '#fcd34d' },
    free:    { background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80' },
  }[variant]
  return <div style={{ padding: '10px 14px', borderRadius: 8, fontSize: 12, lineHeight: 1.5, ...styles }}>{children}</div>
}

const FREE_BADGE: React.CSSProperties = { fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 99, background: 'rgba(74,222,128,0.12)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)', marginLeft: 6 }
const NOKEY_BADGE: React.CSSProperties = { fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 99, background: 'rgba(99,102,241,0.12)', color: 'var(--accent-hi)', border: '1px solid rgba(99,102,241,0.2)', marginLeft: 6 }

// ── Main ──────────────────────────────────────────────────────────────────────

export default function Settings() {
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)

  // LLM
  const [selectedProviderId, setSelectedProviderId] = useState(DEFAULT_PROVIDER_ID)
  const [providerApiKeys, setProviderApiKeys] = useState<Record<string, string>>({})
  const [selectedModel, setSelectedModel] = useState('')
  const [cloudflareAccountId, setCloudflareAccountId] = useState('')

  // Image
  const [imageProvider, setImageProvider] = useState(DEFAULT_IMAGE_PROVIDER_ID)
  const [falApiKey, setFalApiKey] = useState('')
  const [cfImageApiKey, setCfImageApiKey] = useState('')

  // TTS
  const [ttsProvider, setTtsProvider] = useState(DEFAULT_TTS_PROVIDER_ID)
  const [ttsVoice, setTtsVoice] = useState('en-US-AndrewNeural')
  const [elevenLabsApiKey, setElevenLabsApiKey] = useState('')
  const [elevenLabsVoiceId, setElevenLabsVoiceId] = useState('')

  // Language
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE_CODE)

  // Subtitles
  const [subtitleMode, setSubtitleMode] = useState('srt')

  // Output
  const [outputDirectory, setOutputDirectory] = useState('')

  const selectedProvider  = getProviderById(selectedProviderId) ?? LLM_PROVIDERS[0]
  const selectedTtsProv   = TTS_PROVIDERS.find((p) => p.id === ttsProvider) ?? TTS_PROVIDERS[0]
  const selectedImgProv   = IMAGE_PROVIDERS.find((p) => p.id === imageProvider) ?? IMAGE_PROVIDERS[0]
  const selectedLang      = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

  // Auto-filter voices by language for edge-tts
  const filteredVoices = ttsProvider === 'edge-tts'
    ? selectedTtsProv.voices.filter((v) => !v.lang || v.lang === language)
    : selectedTtsProv.voices

  useEffect(() => {
    Promise.all([
      window.api.getSetting('selectedProvider'),
      window.api.getSetting('providerApiKeys'),
      window.api.getSetting('selectedModel'),
      window.api.getSetting('cloudflareAccountId'),
      window.api.getSetting('imageProvider'),
      window.api.getSetting('falApiKey'),
      window.api.getSetting('cloudflareImageApiKey'),
      window.api.getSetting('ttsProvider'),
      window.api.getSetting('ttsVoice'),
      window.api.getSetting('elevenLabsApiKey'),
      window.api.getSetting('elevenLabsVoiceId'),
      window.api.getSetting('language'),
      window.api.getSetting('subtitleMode'),
      window.api.getSetting('outputDirectory'),
    ]).then(([prov, keysJson, model, cfId, imgProv, falKey, cfImgKey, ttsProv, ttsV, elKey, elVoice, lang, subMode, outDir]) => {
      const pid = prov ?? DEFAULT_PROVIDER_ID; setSelectedProviderId(pid)
      let keys: Record<string, string> = {}
      if (keysJson) { try { keys = JSON.parse(keysJson) } catch { /* */ } }
      setProviderApiKeys(keys)
      setSelectedModel(model ?? getProviderById(pid)?.models[0] ?? '')
      setCloudflareAccountId(cfId ?? '')
      setImageProvider(imgProv ?? DEFAULT_IMAGE_PROVIDER_ID)
      setFalApiKey(falKey ?? '')
      setCfImageApiKey(cfImgKey ?? '')
      setTtsProvider(ttsProv ?? DEFAULT_TTS_PROVIDER_ID)
      setTtsVoice(ttsV ?? 'en-US-AndrewNeural')
      setElevenLabsApiKey(elKey ?? '')
      setElevenLabsVoiceId(elVoice ?? '')
      setLanguage(lang ?? DEFAULT_LANGUAGE_CODE)
      setSubtitleMode(subMode ?? 'srt')
      setOutputDirectory(outDir ?? '')
      setLoading(false)
    })
  }, [])

  const handleProviderChange = (id: string) => {
    setSelectedProviderId(id)
    const p = getProviderById(id)
    if (p && !p.models.includes(selectedModel)) setSelectedModel(p.models[0])
  }

  const handleLanguageChange = (code: string) => {
    setLanguage(code)
    // Auto-switch TTS voice to match the new language (edge-tts only)
    if (ttsProvider === 'edge-tts') {
      const defaultVoice = getDefaultVoiceForLanguage('edge-tts', code)
      if (defaultVoice) setTtsVoice(defaultVoice)
    }
  }

  const handleTtsChange = (id: string) => {
    setTtsProvider(id)
    const defaultVoice = getDefaultVoiceForLanguage(id, language)
    setTtsVoice(defaultVoice || (TTS_PROVIDERS.find((p) => p.id === id)?.voices[0]?.id ?? ''))
  }

  const handleSave = async () => {
    await Promise.all([
      window.api.setSetting('selectedProvider', selectedProviderId),
      window.api.setSetting('providerApiKeys', JSON.stringify(providerApiKeys)),
      window.api.setSetting('selectedModel', selectedModel),
      window.api.setSetting('cloudflareAccountId', cloudflareAccountId),
      window.api.setSetting('imageProvider', imageProvider),
      window.api.setSetting('falApiKey', falApiKey),
      window.api.setSetting('cloudflareImageApiKey', cfImageApiKey),
      window.api.setSetting('ttsProvider', ttsProvider),
      window.api.setSetting('ttsVoice', ttsVoice),
      window.api.setSetting('elevenLabsApiKey', elevenLabsApiKey),
      window.api.setSetting('elevenLabsVoiceId', elevenLabsVoiceId),
      window.api.setSetting('language', language),
      window.api.setSetting('subtitleMode', subtitleMode),
      window.api.setSetting('outputDirectory', outputDirectory),
    ])
    setSaved(true); setTimeout(() => setSaved(false), 2500)
  }

  if (loading) return <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 13 }}>Loading…</div>

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 36px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.02em' }}>Settings</h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 6 }}>All keys stored locally. OVHcloud, LLM7, Pollinations, and Edge-TTS work with no API key at all.</p>
      </div>

      {/* ── Language ──────────────────────────────────────────────────── */}
      <SectionTitle>🌐 Content Language</SectionTitle>
      <Card>
        <div>
          <Label>Script & Voiceover Language</Label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {LANGUAGES.map((lang) => (
              <button key={lang.code} onClick={() => handleLanguageChange(lang.code)} style={{
                padding: '10px 12px', borderRadius: 10, textAlign: 'left', cursor: 'pointer', transition: 'all 0.12s',
                background: language === lang.code ? 'var(--accent-dim)' : 'var(--bg-overlay)',
                border: `1px solid ${language === lang.code ? 'rgba(99,102,241,0.25)' : 'var(--border)'}`,
              }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{lang.flag}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-1)' }}>{lang.name}</div>
                <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{lang.nativeName}</div>
              </button>
            ))}
          </div>
          {(language === 'ms-MY' || language === 'id-ID') && (
            <InfoBox variant="warn">
              {language === 'ms-MY'
                ? '🇲🇾 Bahasa Melayu selected — the LLM is instructed to use Malaysian vocabulary (kereta, hospital, wang, mahu) and NOT Indonesian. Voices: Osman & Yasmin.'
                : '🇮🇩 Bahasa Indonesia selected — the LLM is instructed to use Indonesian vocabulary (mobil, rumah sakit, uang, mau) and NOT Malaysian. Voices: Ardi & Gadis.'
              }
            </InfoBox>
          )}
        </div>
      </Card>

      {/* ── Subtitles ─────────────────────────────────────────────────── */}
      <SectionTitle>💬 Subtitles</SectionTitle>
      <Card>
        <div>
          <Label>Subtitle Mode</Label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[
              { value: 'none',   label: 'None',        desc: 'No subtitles' },
              { value: 'srt',    label: 'SRT File',    desc: 'Sidecar .srt + video' },
              { value: 'burned', label: 'Burned In',   desc: 'Subtitles in MP4' },
            ].map((opt) => (
              <button key={opt.value} onClick={() => setSubtitleMode(opt.value)} style={{
                padding: '10px 12px', borderRadius: 10, textAlign: 'left', cursor: 'pointer', transition: 'all 0.12s',
                background: subtitleMode === opt.value ? 'var(--accent-dim)' : 'var(--bg-overlay)',
                border: `1px solid ${subtitleMode === opt.value ? 'rgba(99,102,241,0.25)' : 'var(--border)'}`,
              }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-1)', marginBottom: 2 }}>{opt.label}</div>
                <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{opt.desc}</div>
              </button>
            ))}
          </div>
          {subtitleMode !== 'none' && (
            <InfoBox variant="free">
              {subtitleMode === 'srt'
                ? '✓ SRT file saved next to the video — import into YouTube, TikTok, or any video editor. Perfect for multilingual videos.'
                : '✓ Subtitles baked into the MP4 via FFmpeg. A sidecar .srt is also saved for accessibility.'}
            </InfoBox>
          )}
        </div>
      </Card>

      {/* ── LLM ──────────────────────────────────────────────────────────── */}
      <SectionTitle>🤖 LLM — Script Generation ({LLM_PROVIDERS.length} providers)</SectionTitle>
      <Card>
        <div>
          <Label>Provider</Label>
          <Select value={selectedProviderId} onChange={handleProviderChange}>
            <optgroup label="── ✅ Permanently Free">
              {LLM_PROVIDERS.filter((p) => p.freeNotes).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="── Provider APIs">
              {PROVIDER_APIS.filter((p) => !p.freeNotes).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
          </Select>
          {selectedProvider.freeNotes && (
            <InfoBox variant="free">✓ {selectedProvider.freeNotes}</InfoBox>
          )}
          {selectedProvider.noKeyNeeded && (
            <InfoBox variant="free">🔓 No API key required — works out of the box.</InfoBox>
          )}
          <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{
              fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
              ...(selectedProvider.openAiCompatible
                ? { background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)' }
                : { background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)' }),
            }}>
              {selectedProvider.openAiCompatible ? 'OpenAI-compatible' : 'Native SDK'}
            </span>
            <a href={selectedProvider.docsUrl} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 11, color: 'var(--accent-hi)', textDecoration: 'none' }}>
              Get API key →
            </a>
          </div>
        </div>

        {!selectedProvider.noKeyNeeded && (
          <div>
            <Label>API Key for {selectedProvider.name}</Label>
            <Input type="password" value={providerApiKeys[selectedProviderId] ?? ''}
              onChange={(v) => setProviderApiKeys((p) => ({ ...p, [selectedProviderId]: v }))}
              placeholder={selectedProviderId === 'openai' ? 'sk-…' : selectedProviderId === 'anthropic' ? 'sk-ant-api03-…' : selectedProviderId === 'groq' ? 'gsk_…' : 'Your API key…'} />
            <Hint>Per-provider — switching won't erase other keys.</Hint>
          </div>
        )}

        {selectedProviderId === 'cloudflare' && (
          <div>
            <Label>Cloudflare Account ID</Label>
            <Input value={cloudflareAccountId} onChange={setCloudflareAccountId} placeholder="a1b2c3d4…" />
          </div>
        )}

        <div>
          <Label>Model</Label>
          <Input value={selectedModel} onChange={setSelectedModel} placeholder="Model name…" />
          <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {selectedProvider.models.map((m) => (
              <button key={m} onClick={() => setSelectedModel(m)} title={m} style={{
                padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer',
                maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                background: selectedModel === m ? 'var(--accent-dim)' : 'var(--bg-overlay)',
                color: selectedModel === m ? 'var(--accent-hi)' : 'var(--text-3)',
                border: `1px solid ${selectedModel === m ? 'rgba(99,102,241,0.3)' : 'var(--border)'}`,
                transition: 'all 0.12s',
              }}>{m}</button>
            ))}
          </div>
        </div>
      </Card>

      {/* ── TTS ──────────────────────────────────────────────────────────── */}
      <SectionTitle>🎙️ Text-to-Speech</SectionTitle>
      <Card>
        <div>
          <Label>Provider</Label>
          <Select value={ttsProvider} onChange={handleTtsChange}>
            {TTS_PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
          {selectedTtsProv.freeNotes && <InfoBox variant="free">✓ {selectedTtsProv.freeNotes}</InfoBox>}
          {selectedTtsProv.multilingualNote && <InfoBox variant="neutral">{selectedTtsProv.multilingualNote}</InfoBox>}
        </div>

        <div>
          <Label>Voice {language !== 'en' && ttsProvider === 'edge-tts' ? `(filtered for ${selectedLang.name})` : ''}</Label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
            {(filteredVoices.length > 0 ? filteredVoices : selectedTtsProv.voices).map((v) => (
              <button key={v.id} onClick={() => setTtsVoice(v.id)} style={{
                padding: '8px 12px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s',
                background: ttsVoice === v.id ? 'var(--accent-dim)' : 'var(--bg-overlay)',
                color: ttsVoice === v.id ? 'var(--accent-hi)' : 'var(--text-2)',
                border: `1px solid ${ttsVoice === v.id ? 'rgba(99,102,241,0.25)' : 'var(--border)'}`,
              }}>
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {ttsProvider === 'edge-tts' && (
          <InfoBox variant="free">
            🔓 Edge-TTS requires <code style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.06)', padding: '1px 5px', borderRadius: 4 }}>npm install msedge-tts</code> in the project root. Completely free — no API key.
          </InfoBox>
        )}

        {ttsProvider === 'openai-tts' && <InfoBox>Uses your OpenAI API key from the LLM section above.</InfoBox>}

        {ttsProvider === 'elevenlabs' && (
          <>
            <div>
              <Label>ElevenLabs API Key</Label>
              <Input type="password" value={elevenLabsApiKey} onChange={setElevenLabsApiKey} placeholder="sk_…" />
              <Hint><a href="https://elevenlabs.io/app/settings/api-keys" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-hi)' }}>elevenlabs.io →</a></Hint>
            </div>
            <div>
              <Label>Custom Voice ID <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>(optional)</span></Label>
              <Input value={elevenLabsVoiceId} onChange={setElevenLabsVoiceId} placeholder="Leave blank for preset above" />
            </div>
          </>
        )}
      </Card>

      {/* ── Image Generation ─────────────────────────────────────────────── */}
      <SectionTitle>🖼️ Image Generation</SectionTitle>
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {IMAGE_PROVIDERS.map((p) => (
            <label key={p.id} style={{
              display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', borderRadius: 10,
              cursor: 'pointer', transition: 'all 0.12s',
              background: imageProvider === p.id ? 'var(--accent-dim)' : 'var(--bg-overlay)',
              border: `1px solid ${imageProvider === p.id ? 'rgba(99,102,241,0.25)' : 'var(--border)'}`,
            }}>
              <input type="radio" name="imgProv" value={p.id} checked={imageProvider === p.id}
                onChange={() => setImageProvider(p.id)} style={{ marginTop: 2, accentColor: 'var(--accent)' }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 3 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)' }}>{p.name}</span>
                  <span style={{ fontSize: 10, padding: '1px 7px', borderRadius: 99, fontWeight: 600,
                    ...(p.pricePerImage === 'FREE'
                      ? { background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)' }
                      : { background: 'var(--bg-muted)', color: 'var(--text-3)', border: '1px solid var(--border)' }),
                  }}>{p.pricePerImage}/img</span>
                </div>
                {p.note && <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{p.note}</div>}
              </div>
            </label>
          ))}
        </div>

        {selectedImgProv.requiresKey === 'fal' && (
          <div>
            <Label>fal.ai API Key</Label>
            <Input type="password" value={falApiKey} onChange={setFalApiKey} placeholder="key-…" />
            <Hint><a href="https://fal.ai/dashboard" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-hi)' }}>fal.ai/dashboard →</a></Hint>
          </div>
        )}
        {selectedImgProv.requiresKey === 'cloudflare' && (
          <>
            <div>
              <Label>Cloudflare API Token</Label>
              <Input type="password" value={cfImageApiKey} onChange={setCfImageApiKey} placeholder="Bearer token…" />
            </div>
            {!cloudflareAccountId && (
              <div>
                <Label>Cloudflare Account ID (also needed for LLM)</Label>
                <Input value={cloudflareAccountId} onChange={setCloudflareAccountId} placeholder="a1b2c3…" />
              </div>
            )}
          </>
        )}
        {selectedImgProv.requiresKey === 'openai' && <InfoBox>Uses your OpenAI API key from the LLM section above.</InfoBox>}
        {selectedImgProv.requiresKey === 'none' && <InfoBox variant="free">🔓 No API key needed — works out of the box.</InfoBox>}
      </Card>

      {/* ── Output ───────────────────────────────────────────────────────── */}
      <SectionTitle>📁 Output</SectionTitle>
      <Card>
        <div>
          <Label>Output Directory</Label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={outputDirectory} onChange={(e) => setOutputDirectory(e.target.value)}
              placeholder="Default: Videos/VidShortForge"
              style={{ flex: 1, background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-1)', padding: '9px 13px', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
            <button onClick={async () => { const d = await window.api.selectOutputDirectory(); if (d) setOutputDirectory(d) }}
              style={{ padding: '9px 14px', borderRadius: 10, fontSize: 12, fontWeight: 500, background: 'var(--bg-overlay)', color: 'var(--text-2)', border: '1px solid var(--border)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              Browse…
            </button>
          </div>
          <Hint>Videos are saved as: <code style={{ fontFamily: 'monospace' }}>title_lang_date.mp4</code></Hint>
        </div>
      </Card>

      {/* Save */}
      <button onClick={handleSave} style={{
        width: '100%', padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 700,
        background: saved ? '#15803d' : 'var(--accent)', color: '#fff', border: 'none',
        cursor: 'pointer', transition: 'all 0.2s',
        boxShadow: '0 1px 2px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
      }}>
        {saved ? '✓ Saved' : 'Save Settings'}
      </button>
    </div>
  )
}
