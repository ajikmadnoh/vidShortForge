/**
 * languages.ts
 *
 * Five supported languages with precise Malay / Indonesian distinction.
 * Each language carries:
 *   - Edge-TTS voice options (free, no API key)
 *   - LLM prompt instruction (what to tell the model about the language)
 *   - scriptingNote (critical guidance to prevent BM↔BI confusion)
 *   - SRT encoding hint
 */

export interface EdgeTTSVoice {
  id: string        // Microsoft voice name
  label: string     // Display label
  gender: 'M' | 'F'
  accent?: string
}

export interface SupportedLanguage {
  code: string             // BCP-47 tag
  name: string             // English label
  nativeName: string       // Label in the language itself
  flag: string             // Emoji flag
  edgeTtsVoices: EdgeTTSVoice[]
  defaultVoice: string     // default Edge-TTS voice id
  promptInstruction: string   // injected into every LLM script prompt
  scriptingNote?: string      // extra warning shown to LLM about language pitfalls
  srtEncoding: 'utf-8' | 'utf-8-bom'
}

export const LANGUAGES: SupportedLanguage[] = [
  // ── English ──────────────────────────────────────────────────────────────
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    edgeTtsVoices: [
      { id: 'en-US-AndrewNeural',  label: 'Andrew (US, Male)',    gender: 'M', accent: 'American' },
      { id: 'en-US-JennyNeural',   label: 'Jenny (US, Female)',   gender: 'F', accent: 'American' },
      { id: 'en-US-AriaNeural',    label: 'Aria (US, Female)',    gender: 'F', accent: 'American' },
      { id: 'en-GB-RyanNeural',    label: 'Ryan (UK, Male)',      gender: 'M', accent: 'British'  },
      { id: 'en-GB-SoniaNeural',   label: 'Sonia (UK, Female)',   gender: 'F', accent: 'British'  },
    ],
    defaultVoice: 'en-US-AndrewNeural',
    promptInstruction: 'Write the script in clear, natural, engaging English. Use conversational language suitable for short-form video content.',
    srtEncoding: 'utf-8',
  },

  // ── Malay (Malaysia) — BM ────────────────────────────────────────────────
  // Critical: Bahasa Melayu is NOT the same as Bahasa Indonesia.
  // They share roots but have diverged significantly in vocabulary and loanwords.
  {
    code: 'ms-MY',
    name: 'Malay (Malaysia)',
    nativeName: 'Bahasa Melayu',
    flag: '🇲🇾',
    edgeTtsVoices: [
      { id: 'ms-MY-OsmanNeural',  label: 'Osman (MY, Lelaki)',   gender: 'M' },
      { id: 'ms-MY-YasminNeural', label: 'Yasmin (MY, Perempuan)', gender: 'F' },
    ],
    defaultVoice: 'ms-MY-OsmanNeural',
    promptInstruction: `Write the script entirely in BAHASA MELAYU (Malaysian Malay / BM).

LANGUAGE RULES — strictly follow:
• Vocabulary: kereta (not mobil), hospital (not rumah sakit), telefon (not telepon), bas (not bus), kapal terbang (not pesawat), polis (not polisi), wang (not uang), mahu/nak (not mau), boleh (not bisa).
• Pronouns: saya (I), awak/anda (you polite), beliau (he/she formal), kita (we inclusive).
• Use Malaysian English loanwords where standard: "online", "handphone", "shopping".
• Tone: friendly, modern Malaysian — mix of formal BM and casual conversational register is acceptable for social media.
• Do NOT use Indonesian slang, Dutch loanwords, or Indonesian-specific expressions.`,
    scriptingNote: 'CRITICAL: This is Bahasa Melayu (BM / Malaysia), NOT Bahasa Indonesia. The two languages are distinct. Wrong vocabulary will confuse Malaysian viewers.',
    srtEncoding: 'utf-8',
  },

  // ── Indonesian — BI ──────────────────────────────────────────────────────
  // Critical: Bahasa Indonesia is standardised differently from Malay.
  // More Dutch loanwords, different colloquial register, different formal government style.
  {
    code: 'id-ID',
    name: 'Indonesian',
    nativeName: 'Bahasa Indonesia',
    flag: '🇮🇩',
    edgeTtsVoices: [
      { id: 'id-ID-ArdiNeural',   label: 'Ardi (ID, Laki-laki)',  gender: 'M' },
      { id: 'id-ID-GadisNeural',  label: 'Gadis (ID, Perempuan)', gender: 'F' },
    ],
    defaultVoice: 'id-ID-ArdiNeural',
    promptInstruction: `Write the script entirely in BAHASA INDONESIA (Indonesian / BI).

LANGUAGE RULES — strictly follow:
• Vocabulary: mobil (not kereta), rumah sakit (not hospital), telepon (not telefon), bus (not bas), pesawat (not kapal terbang), polisi (not polis), uang (not wang), mau/ingin (not mahu), bisa/bisa (alongside boleh).
• Pronouns: saya/aku (I — aku is informal), kamu/Anda (you — Anda is formal), dia/beliau (he/she), kita/kami (we).
• Use Indonesian Dutch-origin loanwords where common: "gratis" (free), "polisi", "kantor" (office).
• Tone: warm, relatable, modern Indonesian YouTube style — energetic and direct.
• Do NOT use Malaysian loanwords or BM-specific vocabulary.
• Common Indonesian discourse markers: "jadi" (so), "nah" (well), "lho/lah" (emphasis particles).`,
    scriptingNote: 'CRITICAL: This is Bahasa Indonesia (BI / Indonesia), NOT Bahasa Melayu. Wrong vocabulary will confuse Indonesian viewers and signal the creator does not understand the market.',
    srtEncoding: 'utf-8',
  },

  // ── Mandarin (Simplified Chinese) ────────────────────────────────────────
  {
    code: 'zh-CN',
    name: 'Mandarin (Simplified)',
    nativeName: '普通话 / 简体中文',
    flag: '🇨🇳',
    edgeTtsVoices: [
      { id: 'zh-CN-XiaoxiaoNeural',  label: 'Xiaoxiao (CN, 女, 温暖)',     gender: 'F' },
      { id: 'zh-CN-YunxiNeural',     label: 'Yunxi (CN, 男, 活泼)',        gender: 'M' },
      { id: 'zh-CN-YunyangNeural',   label: 'Yunyang (CN, 男, 新闻播报)',  gender: 'M' },
      { id: 'zh-CN-XiaohanNeural',   label: 'Xiaohan (CN, 女, 自然)',      gender: 'F' },
      { id: 'zh-TW-HsiaoChenNeural', label: 'HsiaoChen (TW, 女, 台湾腔)', gender: 'F', accent: 'Taiwan' },
    ],
    defaultVoice: 'zh-CN-XiaoxiaoNeural',
    promptInstruction: `Write the script in simplified Mandarin Chinese (普通话/简体中文).

LANGUAGE RULES:
• Use natural, spoken Mandarin appropriate for short-form social media (抖音/YouTube Shorts 风格).
• Keep sentences short and punchy — long complex sentences are hard to follow in video.
• Use common spoken expressions: "你知道吗" (did you know), "接下来" (next), "总结一下" (to summarise).
• Avoid overly literary or formal register — conversational tone works best.
• Numbers: use Arabic numerals where natural (5个, 100元).`,
    srtEncoding: 'utf-8-bom',
  },

  // ── Tamil ─────────────────────────────────────────────────────────────────
  {
    code: 'ta-IN',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    flag: '🇮🇳',
    edgeTtsVoices: [
      { id: 'ta-IN-PallaviNeural',   label: 'Pallavi (IN, பெண்)',  gender: 'F' },
      { id: 'ta-IN-ValluvarNeural',  label: 'Valluvar (IN, ஆண்)',  gender: 'M' },
      { id: 'ta-SG-VenbaNeural',     label: 'Venba (SG, பெண்)',   gender: 'F', accent: 'Singapore' },
      { id: 'ta-MY-KaniNeural',      label: 'Kani (MY, பெண்)',    gender: 'F', accent: 'Malaysia'  },
    ],
    defaultVoice: 'ta-IN-PallaviNeural',
    promptInstruction: `Write the script in Tamil (தமிழ்).

LANGUAGE RULES:
• Use clear, natural spoken Tamil appropriate for video content.
• Keep narration concise — Tamil text can be longer than English, so shorter sentences read better aloud.
• Use standard literary Tamil for formal segments, colloquial Chennai/Malaysian Tamil for casual segments depending on context.
• Common discourse markers: "அது என்னன்னா" (what that means is), "சரி" (okay), "இதை பாருங்க" (look at this).`,
    srtEncoding: 'utf-8',
  },
]

export const DEFAULT_LANGUAGE_CODE = 'en'

export function getLanguage(code: string): SupportedLanguage {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0]
}

/**
 * Build the language instruction block to inject into every script prompt.
 * Includes both the prompt instruction and the scripting note (if present).
 */
export function buildLanguageInstruction(code: string): string {
  const lang = getLanguage(code)
  const lines = [
    `=== LANGUAGE REQUIREMENT ===`,
    lang.promptInstruction,
    lang.scriptingNote ? `\n⚠️  ${lang.scriptingNote}` : '',
    `=== END LANGUAGE REQUIREMENT ===`,
  ].filter(Boolean)
  return lines.join('\n')
}
