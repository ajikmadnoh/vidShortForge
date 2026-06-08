// ── LLM Providers ────────────────────────────────────────────────────────────

export interface LLMProvider {
  id: string
  name: string
  group: 'Provider API' | 'Inference Provider'
  baseUrl: string
  models: string[]
  openAiCompatible: boolean
  docsUrl: string
  requiresAccountId?: boolean
  freeNotes?: string      // What makes this free / limits
  noKeyNeeded?: boolean   // True = works with empty API key
}

export const LLM_PROVIDERS: LLMProvider[] = [

  // ── PERMANENTLY FREE — highlighted first ──────────────────────────────────

  {
    id: 'groq',
    name: 'Groq ⚡ FREE',
    group: 'Inference Provider',
    baseUrl: 'https://api.groq.com/openai/v1',
    models: ['llama-3.3-70b-versatile', 'qwen3-32b', 'llama-3.1-8b-instant', 'deepseek-r1-distill-70b', 'kimi-k2-instruct'],
    openAiCompatible: true,
    docsUrl: 'https://console.groq.com/keys',
    freeNotes: 'Free forever · 14,400 req/day · Ultra-fast LPU inference',
  },
  {
    id: 'openrouter-free',
    name: 'OpenRouter Free Models',
    group: 'Inference Provider',
    baseUrl: 'https://openrouter.ai/api/v1',
    models: ['deepseek/deepseek-r1-0528:free', 'deepseek/deepseek-chat-v3.1:free', 'qwen/qwen3-235b-a22b:free', 'meta-llama/llama-4-scout:free', 'nvidia/nemotron-3-super-120b-a12b:free', 'openai/gpt-oss-120b:free'],
    openAiCompatible: true,
    docsUrl: 'https://openrouter.ai/keys',
    freeNotes: 'Free (:free models) · 20 RPM · 50 req/day per model',
  },
  {
    id: 'gemini',
    name: 'Google Gemini FREE',
    group: 'Provider API',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    models: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro'],
    openAiCompatible: true,
    docsUrl: 'https://aistudio.google.com/app/apikey',
    freeNotes: 'Free tier · 250 req/day · Not available in EU/UK',
  },
  {
    id: 'ovhcloud',
    name: 'OVHcloud AI 🔓 No Key',
    group: 'Inference Provider',
    baseUrl: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
    models: ['Meta-Llama-3_3-70B-Instruct', 'DeepSeek-R1-Distill-Llama-70B', 'Qwen3-32B', 'Qwen3-Coder-30B-A3B-Instruct'],
    openAiCompatible: true,
    docsUrl: 'https://endpoints.ai.cloud.ovh.net/',
    freeNotes: 'FREE · No signup · No API key needed · 2 RPM per model',
    noKeyNeeded: true,
  },
  {
    id: 'llm7',
    name: 'LLM7.io 🔓 No Key',
    group: 'Inference Provider',
    baseUrl: 'https://api.llm7.io/v1',
    models: ['deepseek-r1-0528', 'deepseek-v3-0324', 'gemini-2.5-flash-lite', 'gpt-4o-mini', 'mistral-small-3.1-24b'],
    openAiCompatible: true,
    docsUrl: 'https://llm7.io',
    freeNotes: 'FREE · No registration needed · 30 RPM',
    noKeyNeeded: true,
  },
  {
    id: 'mistral',
    name: 'Mistral FREE',
    group: 'Provider API',
    baseUrl: 'https://api.mistral.ai/v1',
    models: ['mistral-small-latest', 'mistral-medium-latest', 'mistral-large-latest', 'mistral-nemo-latest'],
    openAiCompatible: true,
    docsUrl: 'https://console.mistral.ai/api-keys',
    freeNotes: 'Free "Experiment" plan · ~1B tokens/month',
  },
  {
    id: 'github-models',
    name: 'GitHub Models FREE',
    group: 'Inference Provider',
    baseUrl: 'https://models.github.ai/inference',
    models: ['gpt-4.1', 'gpt-4o', 'gpt-4.1-mini', 'Meta-Llama-3.3-70B-Instruct', 'DeepSeek-R1', 'Mistral-Small-3.1'],
    openAiCompatible: true,
    docsUrl: 'https://github.com/marketplace/models',
    freeNotes: 'Free for all GitHub users · 50 req/day on most models',
  },
  {
    id: 'cerebras',
    name: 'Cerebras FREE',
    group: 'Inference Provider',
    baseUrl: 'https://api.cerebras.ai/v1',
    models: ['llama-3.3-70b', 'qwen-3-235b-a22b-instruct-2507', 'qwen-3-32b'],
    openAiCompatible: true,
    docsUrl: 'https://cloud.cerebras.ai/',
    freeNotes: 'Free tier · 1M tokens/day · Ultra-fast',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers AI',
    group: 'Inference Provider',
    baseUrl: 'https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/v1',
    models: ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fp8-fast', '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b'],
    openAiCompatible: true,
    docsUrl: 'https://dash.cloudflare.com/profile/api-tokens',
    requiresAccountId: true,
    freeNotes: 'Free · 10K neurons/day · Requires Cloudflare account',
  },
  {
    id: 'siliconflow',
    name: 'SiliconFlow FREE',
    group: 'Inference Provider',
    baseUrl: 'https://api.siliconflow.cn/v1',
    models: ['Qwen/Qwen3-8B', 'deepseek-ai/DeepSeek-R1-Distill-Qwen-7B'],
    openAiCompatible: true,
    docsUrl: 'https://cloud.siliconflow.cn/account/ak',
    freeNotes: 'Free permanently (3 models) · 30 RPM',
  },
  {
    id: 'zhipu',
    name: 'Z AI (Zhipu) FREE 🇨🇳',
    group: 'Provider API',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    models: ['GLM-4.7-Flash', 'GLM-4.5-Flash', 'GLM-4.6V-Flash'],
    openAiCompatible: true,
    docsUrl: 'https://open.bigmodel.cn/usercenter/apikeys',
    freeNotes: 'Permanently free models · Good for Chinese content',
  },

  // ── Provider APIs (may have free trial credits) ───────────────────────────

  {
    id: 'openai',
    name: 'OpenAI',
    group: 'Provider API',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4.1', 'gpt-4o', 'gpt-4o-mini', 'o4-mini'],
    openAiCompatible: true,
    docsUrl: 'https://platform.openai.com/api-keys',
  },
  {
    id: 'anthropic',
    name: 'Anthropic (Claude)',
    group: 'Provider API',
    baseUrl: 'https://api.anthropic.com/v1',
    models: ['claude-sonnet-4-6', 'claude-haiku-4-5-20251001', 'claude-opus-4-7'],
    openAiCompatible: false,
    docsUrl: 'https://console.anthropic.com',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    group: 'Provider API',
    baseUrl: 'https://api.deepseek.com/v1',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    openAiCompatible: true,
    docsUrl: 'https://platform.deepseek.com',
    freeNotes: '5M free tokens on signup (30-day expiry)',
  },
  {
    id: 'ollama-local',
    name: 'Ollama (Local) 🖥️ FREE',
    group: 'Inference Provider',
    baseUrl: 'http://localhost:11434/v1',
    models: ['llama3.3:70b', 'qwen3:8b', 'deepseek-r1:7b', 'gemma3:27b'],
    openAiCompatible: true,
    docsUrl: 'https://ollama.com',
    freeNotes: 'Runs locally — 100% free, private, offline. Install Ollama first.',
    noKeyNeeded: true,
  },
  {
    id: 'lmstudio',
    name: 'LM Studio (Local) 🖥️ FREE',
    group: 'Inference Provider',
    baseUrl: 'http://localhost:1234/v1',
    models: ['local-model'],
    openAiCompatible: true,
    docsUrl: 'https://lmstudio.ai',
    freeNotes: 'Runs locally via LM Studio server — free, private.',
    noKeyNeeded: true,
  },
]

export const DEFAULT_PROVIDER_ID = 'groq'

export function getProviderById(id: string): LLMProvider | undefined {
  return LLM_PROVIDERS.find((p) => p.id === id)
}

export const PROVIDER_APIS       = LLM_PROVIDERS.filter((p) => p.group === 'Provider API')
export const INFERENCE_PROVIDERS = LLM_PROVIDERS.filter((p) => p.group === 'Inference Provider')
export const FREE_PROVIDERS      = LLM_PROVIDERS.filter((p) => p.freeNotes)

// ── Image Generation Providers ────────────────────────────────────────────────

export interface ImageProvider {
  id: string
  name: string
  pricePerImage: string
  quality: 'budget' | 'standard' | 'premium'
  requiresKey: 'openai' | 'fal' | 'cloudflare' | 'none'
  docsUrl: string
  note?: string
}

export const IMAGE_PROVIDERS: ImageProvider[] = [
  {
    id: 'pollinations',
    name: 'Pollinations.ai 🔓 FREE',
    pricePerImage: 'FREE',
    quality: 'standard',
    requiresKey: 'none',
    docsUrl: 'https://pollinations.ai',
    note: 'No API key, no signup, unlimited. Powered by Flux. Best free option.',
  },
  {
    id: 'cloudflare-ai',
    name: 'Cloudflare Workers AI FREE',
    pricePerImage: 'FREE',
    quality: 'budget',
    requiresKey: 'cloudflare',
    docsUrl: 'https://dash.cloudflare.com',
    note: '10K neurons/day free. Flux Schnell on Cloudflare infrastructure.',
  },
  {
    id: 'openai-dalle3',
    name: 'DALL-E 3 (OpenAI)',
    pricePerImage: '~$0.04–0.08',
    quality: 'premium',
    requiresKey: 'openai',
    docsUrl: 'https://platform.openai.com',
    note: 'Uses your OpenAI key. Best prompt-following accuracy.',
  },
  {
    id: 'fal-flux-schnell',
    name: 'Flux Schnell (fal.ai)',
    pricePerImage: '~$0.003',
    quality: 'budget',
    requiresKey: 'fal',
    docsUrl: 'https://fal.ai',
    note: 'Fastest & cheapest paid option.',
  },
  {
    id: 'fal-flux-pro',
    name: 'Flux Pro (fal.ai)',
    pricePerImage: '~$0.06',
    quality: 'premium',
    requiresKey: 'fal',
    docsUrl: 'https://fal.ai',
    note: 'Best photorealism.',
  },
]

export const DEFAULT_IMAGE_PROVIDER_ID = 'pollinations'

// ── TTS Providers ─────────────────────────────────────────────────────────────

export interface TTSVoice {
  id: string
  label: string
  gender: 'M' | 'F' | 'N'
  lang?: string
}

export interface TTSProvider {
  id: string
  name: string
  voices: TTSVoice[]
  requiresKey: 'openai' | 'elevenlabs' | 'none'
  docsUrl: string
  freeNotes?: string
  multilingualNote?: string
}

export const TTS_PROVIDERS: TTSProvider[] = [
  {
    id: 'edge-tts',
    name: 'Edge TTS 🔓 FREE (Microsoft)',
    voices: [
      // English
      { id: 'en-US-AndrewNeural',    label: 'Andrew (EN-US, Male)',     gender: 'M', lang: 'en' },
      { id: 'en-US-JennyNeural',     label: 'Jenny (EN-US, Female)',    gender: 'F', lang: 'en' },
      { id: 'en-GB-RyanNeural',      label: 'Ryan (EN-GB, Male)',       gender: 'M', lang: 'en' },
      // Malay (MY)
      { id: 'ms-MY-OsmanNeural',     label: 'Osman (MY-BM, Lelaki)',    gender: 'M', lang: 'ms-MY' },
      { id: 'ms-MY-YasminNeural',    label: 'Yasmin (MY-BM, Perempuan)', gender: 'F', lang: 'ms-MY' },
      // Indonesian (ID)
      { id: 'id-ID-ArdiNeural',      label: 'Ardi (ID-BI, Laki-laki)',  gender: 'M', lang: 'id-ID' },
      { id: 'id-ID-GadisNeural',     label: 'Gadis (ID-BI, Perempuan)', gender: 'F', lang: 'id-ID' },
      // Mandarin
      { id: 'zh-CN-XiaoxiaoNeural',  label: 'Xiaoxiao (ZH-CN, 女)',     gender: 'F', lang: 'zh-CN' },
      { id: 'zh-CN-YunxiNeural',     label: 'Yunxi (ZH-CN, 男)',        gender: 'M', lang: 'zh-CN' },
      { id: 'zh-TW-HsiaoChenNeural', label: 'HsiaoChen (ZH-TW, 女)',   gender: 'F', lang: 'zh-CN' },
      // Tamil
      { id: 'ta-IN-PallaviNeural',   label: 'Pallavi (TA-IN, பெண்)',    gender: 'F', lang: 'ta-IN' },
      { id: 'ta-IN-ValluvarNeural',  label: 'Valluvar (TA-IN, ஆண்)',   gender: 'M', lang: 'ta-IN' },
      { id: 'ta-MY-KaniNeural',      label: 'Kani (TA-MY, பெண்)',       gender: 'F', lang: 'ta-IN' },
    ],
    requiresKey: 'none',
    docsUrl: 'https://github.com/rany2/edge-tts',
    freeNotes: 'Completely free · No API key · Microsoft Edge TTS · Requires npm install msedge-tts',
    multilingualNote: 'Full support: English, Malay (BM), Indonesian (BI), Mandarin, Tamil',
  },
  {
    id: 'openai-tts',
    name: 'OpenAI TTS',
    voices: [
      { id: 'nova',    label: 'Nova (Female)',         gender: 'F', lang: 'en' },
      { id: 'alloy',   label: 'Alloy (Neutral)',       gender: 'N', lang: 'en' },
      { id: 'shimmer', label: 'Shimmer (Female, soft)', gender: 'F', lang: 'en' },
      { id: 'echo',    label: 'Echo (Male)',            gender: 'M', lang: 'en' },
      { id: 'onyx',    label: 'Onyx (Male, deep)',      gender: 'M', lang: 'en' },
      { id: 'fable',   label: 'Fable (Male, British)',  gender: 'M', lang: 'en' },
    ],
    requiresKey: 'openai',
    docsUrl: 'https://platform.openai.com/docs/guides/text-to-speech',
    multilingualNote: 'English-optimised. Limited multilingual support — use Edge-TTS for BM/BI/ZH/TA.',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs (Best Quality)',
    voices: [
      { id: 'JBFqnCBsd6RMkjVDRZzb', label: 'George (Male, warm)',  gender: 'M' },
      { id: 'EXAVITQu4vr4xnSDxMaL', label: 'Bella (Female, soft)', gender: 'F' },
      { id: 'pNInz6obpgDQGcFmaJgB', label: 'Adam (Male, deep)',    gender: 'M' },
      { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel (Female, calm)', gender: 'F' },
    ],
    requiresKey: 'elevenlabs',
    docsUrl: 'https://elevenlabs.io',
    multilingualNote: 'Multilingual v2 model supports BM, BI, ZH, TA.',
  },
]

export const DEFAULT_TTS_PROVIDER_ID = 'edge-tts'

export function getDefaultVoiceForLanguage(
  ttsProviderId: string,
  languageCode: string,
): string {
  const provider = TTS_PROVIDERS.find((p) => p.id === ttsProviderId)
  if (!provider) return ''

  if (ttsProviderId === 'edge-tts') {
    const voice = provider.voices.find((v) => v.lang === languageCode)
    return voice?.id ?? provider.voices[0]?.id ?? ''
  }

  return provider.voices[0]?.id ?? ''
}
