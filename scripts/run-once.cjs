var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// scripts/run-once.ts
var import_fs6 = __toESM(require("fs"));
var import_path3 = __toESM(require("path"));
var import_os2 = __toESM(require("os"));

// src/shared/templates.ts
var IMAGE_STYLE = "vertical 9:16 composition optimized for mobile, vibrant colors, high contrast text areas, modern social media aesthetic, no watermarks";
var TEMPLATES = [
  // ── 1. Shopee Affiliate Review ─────────────────────────────────────────────
  {
    id: "shopee-affiliate",
    name: "Shopee Affiliate Review",
    description: "Paste your Shopee product details \u2014 get a punchy 45\u201360s review Short with affiliate CTA.",
    category: "affiliate",
    emoji: "\u{1F6CD}\uFE0F",
    aspectRatio: "9:16",
    targetDurationSec: 55,
    fields: [
      {
        key: "productName",
        label: "Product Name",
        type: "text",
        placeholder: "e.g. Xiaomi Smart Band 9 Pro",
        required: true
      },
      {
        key: "price",
        label: "Price (RM / your currency)",
        type: "text",
        placeholder: "e.g. RM 149.90",
        required: true
      },
      {
        key: "feature1",
        label: "Key Feature 1",
        type: "text",
        placeholder: "e.g. 14-day battery life",
        required: true
      },
      {
        key: "feature2",
        label: "Key Feature 2",
        type: "text",
        placeholder: "e.g. AMOLED display with always-on",
        required: true
      },
      {
        key: "feature3",
        label: "Key Feature 3",
        type: "text",
        placeholder: "e.g. 100+ workout modes + heart rate",
        required: false
      },
      {
        key: "affiliateLink",
        label: "Shopee Affiliate Link",
        type: "url",
        placeholder: "https://shp.ee/...",
        required: true,
        hint: "This will appear as overlay text on the CTA slide."
      },
      {
        key: "tone",
        label: "Video Tone",
        type: "select",
        required: true,
        options: [
          { value: "casual-malay-english", label: "Casual (Malay-English mix)" },
          { value: "energetic-english", label: "Energetic English" },
          { value: "professional-english", label: "Professional English" }
        ]
      },
      {
        key: "personalNote",
        label: "Personal Experience (optional)",
        type: "textarea",
        placeholder: "e.g. I bought this last month and the battery really does last 2 weeks on my wrist...",
        hint: "Add your real experience to make the review more authentic."
      }
    ],
    buildScriptPrompt: (f) => `
You are a professional YouTube Shorts scriptwriter writing a ${f.tone} affiliate product review.

Product: ${f.productName}
Price: ${f.price}
Key Features: ${f.feature1}${f.feature2 ? ", " + f.feature2 : ""}${f.feature3 ? ", " + f.feature3 : ""}
Affiliate Link: ${f.affiliateLink}
${f.personalNote ? `Personal experience from the creator: "${f.personalNote}"` : ""}

Write a 45\u201360 second YouTube Shorts script (6 scenes). Make it feel authentic, not like a paid ad. Start with a strong hook (question or bold claim). End with a clear CTA to click the link in bio / Shopee affiliate link.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "title": "Short video title",
  "totalEstimatedDuration": 55,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "exactly what the narrator speaks \u2014 20\u201340 words, punchy",
      "imagePrompt": "detailed visual description for AI image generation, ${IMAGE_STYLE}",
      "overlayText": "1\u20135 word text to show on screen (or empty string)"
    }
  ]
}

Scene structure:
1. Hook (bold claim or question) \u2014 show the product
2. Personal intro / why this caught my attention
3. Feature 1 highlight with visual
4. Feature 2 (+ optional Feature 3) highlight
5. Price reveal + value comparison
6. CTA \u2014 "Link in bio" + affiliate link overlay text
`
  },
  // ── 2. IT / Cybersecurity Educational Short ───────────────────────────────
  {
    id: "it-cybersec-edu",
    name: "IT & Cybersecurity Short",
    description: "Turn a concept \u2014 from VLAN configs to zero-trust architecture \u2014 into a crisp educational Short.",
    category: "education",
    emoji: "\u{1F510}",
    aspectRatio: "9:16",
    targetDurationSec: 55,
    fields: [
      {
        key: "topic",
        label: "Topic / Concept",
        type: "text",
        placeholder: "e.g. What is Zero Trust Architecture?",
        required: true
      },
      {
        key: "keyPoint1",
        label: "Key Point 1",
        type: "text",
        placeholder: "e.g. Never trust, always verify \u2014 even internal users",
        required: true
      },
      {
        key: "keyPoint2",
        label: "Key Point 2",
        type: "text",
        placeholder: "e.g. Microsegmentation limits blast radius of a breach",
        required: true
      },
      {
        key: "keyPoint3",
        label: "Key Point 3 (optional)",
        type: "text",
        placeholder: "e.g. Identity is the new perimeter"
      },
      {
        key: "realWorldExample",
        label: "Real-World Example or Analogy",
        type: "textarea",
        placeholder: "e.g. The 2020 SolarWinds attack showed why implicit trust in internal networks is dangerous...",
        hint: "A concrete example makes complex ideas stick."
      },
      {
        key: "difficulty",
        label: "Difficulty Level",
        type: "select",
        required: true,
        options: [
          { value: "beginner", label: "Beginner (no jargon)" },
          { value: "intermediate", label: "Intermediate (some jargon OK)" },
          { value: "advanced", label: "Advanced (technical audience)" }
        ]
      },
      {
        key: "ctaMessage",
        label: "Call-to-Action",
        type: "text",
        placeholder: "e.g. Follow for daily cybersecurity tips",
        required: true
      }
    ],
    buildScriptPrompt: (f) => `
You are an expert IT educator creating a ${f.difficulty}-level YouTube Shorts script about IT infrastructure and cybersecurity.

Topic: ${f.topic}
Key Points: ${f.keyPoint1}${f.keyPoint2 ? ", " + f.keyPoint2 : ""}${f.keyPoint3 ? ", " + f.keyPoint3 : ""}
${f.realWorldExample ? `Real-world example: "${f.realWorldExample}"` : ""}
CTA: ${f.ctaMessage}

Write a 45\u201360 second YouTube Shorts script (6\u20137 scenes). Open with a question or shocking fact that hooks the viewer in 3 seconds. Use analogies to make technical concepts accessible. End with the CTA.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "title": "Short video title",
  "totalEstimatedDuration": 55,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "exactly what the narrator speaks \u2014 20\u201340 words",
      "imagePrompt": "detailed visual description for AI image generation, ${IMAGE_STYLE}, tech/cybersecurity visual style, dark background with neon accents or clean minimal UI mockup",
      "overlayText": "1\u20135 word text to show on screen (or empty string)"
    }
  ]
}

Scene structure:
1. Hook \u2014 alarming fact, question, or "What is X?" opener
2. Context \u2014 why this matters right now
3. Key Point 1 with visual
4. Key Point 2 with visual
5. Key Point 3 (or real-world example)
6. Summary \u2014 quick recap in 1 sentence
7. CTA \u2014 follow, like, save for reference
`
  },
  // ── 3. Top-N List ─────────────────────────────────────────────────────────
  {
    id: "top-n-list",
    name: "Top-N List Short",
    description: "Classic countdown format \u2014 works for products, tools, tips, or concepts.",
    category: "general",
    emoji: "\u{1F4CB}",
    aspectRatio: "9:16",
    targetDurationSec: 50,
    fields: [
      {
        key: "listTitle",
        label: "List Title",
        type: "text",
        placeholder: "e.g. Top 5 Free Cybersecurity Tools Every IT Pro Should Know",
        required: true
      },
      {
        key: "items",
        label: 'Items (one per line, format: "Name \u2014 brief description")',
        type: "textarea",
        placeholder: "Wireshark \u2014 packet capture and network analysis\nNmap \u2014 network scanner and port mapper\nBurp Suite Community \u2014 web app security testing",
        required: true,
        hint: "List 3\u20136 items. The last item is the #1 winner."
      },
      {
        key: "domain",
        label: "Domain / Context",
        type: "text",
        placeholder: "e.g. cybersecurity, Shopee tech accessories, home lab setup",
        required: true
      },
      {
        key: "ctaMessage",
        label: "Call-to-Action",
        type: "text",
        placeholder: "e.g. Save this list! Follow for more",
        required: true
      }
    ],
    buildScriptPrompt: (f) => `
You are a YouTube Shorts scriptwriter creating a Top-N list countdown video.

Title: ${f.listTitle}
Domain: ${f.domain}
Items (last = #1 winner):
${f.items}
CTA: ${f.ctaMessage}

Write a 45\u201355 second YouTube Shorts countdown script. Start with a teaser of what's at #1. Go through each item with energy. Save the best for last. End with CTA.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "title": "Short video title",
  "totalEstimatedDuration": 50,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "exactly what the narrator speaks \u2014 15\u201335 words",
      "imagePrompt": "detailed visual description for AI image generation, ${IMAGE_STYLE}",
      "overlayText": "1\u20135 word text to show on screen (e.g. '#5' or 'Wireshark')"
    }
  ]
}

Scene structure: intro teaser \u2192 item N (lowest) \u2192 ... \u2192 item 1 (#1 winner) \u2192 CTA
`
  },
  // ── 4. Problem → Solution ──────────────────────────────────────────────────
  {
    id: "problem-solution",
    name: "Problem \u2192 Solution",
    description: "Frame a pain point and reveal the fix \u2014 great for IT troubleshooting and product recommendations.",
    category: "general",
    emoji: "\u26A1",
    aspectRatio: "9:16",
    targetDurationSec: 50,
    fields: [
      {
        key: "problem",
        label: "The Problem",
        type: "textarea",
        placeholder: "e.g. Your home Wi-Fi drops every time someone streams \u2014 here's why and how to fix it.",
        required: true
      },
      {
        key: "solution",
        label: "The Solution",
        type: "textarea",
        placeholder: "e.g. Enable band steering on your router + move to 5GHz + set QoS for streaming devices.",
        required: true
      },
      {
        key: "outcome",
        label: "The Outcome / Result",
        type: "text",
        placeholder: "e.g. Zero drops. Smooth 4K streams. Everyone happy.",
        required: true
      },
      {
        key: "productOrTool",
        label: "Product / Tool Used (optional)",
        type: "text",
        placeholder: "e.g. TP-Link Deco XE75 (Shopee affiliate link below)"
      },
      {
        key: "ctaMessage",
        label: "Call-to-Action",
        type: "text",
        placeholder: "e.g. Save this \u2014 you'll need it. Follow for more IT tips.",
        required: true
      }
    ],
    buildScriptPrompt: (f) => `
You are a YouTube Shorts scriptwriter creating a problem/solution video.

Problem: ${f.problem}
Solution: ${f.solution}
Outcome: ${f.outcome}
${f.productOrTool ? `Product/Tool featured: ${f.productOrTool}` : ""}
CTA: ${f.ctaMessage}

Write a 45\u201355 second YouTube Shorts script (5\u20136 scenes). Hook with the pain point. Build empathy. Reveal the solution step by step. Show the outcome. End with CTA.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "title": "Short video title",
  "totalEstimatedDuration": 50,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "exactly what the narrator speaks \u2014 20\u201340 words",
      "imagePrompt": "detailed visual description for AI image generation, ${IMAGE_STYLE}",
      "overlayText": "1\u20135 word text shown on screen (or empty string)"
    }
  ]
}
`
  }
];
function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id);
}

// src/shared/languages.ts
var LANGUAGES = [
  // ── English ──────────────────────────────────────────────────────────────
  {
    code: "en",
    name: "English",
    nativeName: "English",
    flag: "\u{1F1EC}\u{1F1E7}",
    edgeTtsVoices: [
      { id: "en-US-AndrewNeural", label: "Andrew (US, Male)", gender: "M", accent: "American" },
      { id: "en-US-JennyNeural", label: "Jenny (US, Female)", gender: "F", accent: "American" },
      { id: "en-US-AriaNeural", label: "Aria (US, Female)", gender: "F", accent: "American" },
      { id: "en-GB-RyanNeural", label: "Ryan (UK, Male)", gender: "M", accent: "British" },
      { id: "en-GB-SoniaNeural", label: "Sonia (UK, Female)", gender: "F", accent: "British" }
    ],
    defaultVoice: "en-US-AndrewNeural",
    promptInstruction: "Write the script in clear, natural, engaging English. Use conversational language suitable for short-form video content.",
    srtEncoding: "utf-8"
  },
  // ── Malay (Malaysia) — BM ────────────────────────────────────────────────
  // Critical: Bahasa Melayu is NOT the same as Bahasa Indonesia.
  // They share roots but have diverged significantly in vocabulary and loanwords.
  {
    code: "ms-MY",
    name: "Malay (Malaysia)",
    nativeName: "Bahasa Melayu",
    flag: "\u{1F1F2}\u{1F1FE}",
    edgeTtsVoices: [
      { id: "ms-MY-OsmanNeural", label: "Osman (MY, Lelaki)", gender: "M" },
      { id: "ms-MY-YasminNeural", label: "Yasmin (MY, Perempuan)", gender: "F" }
    ],
    defaultVoice: "ms-MY-OsmanNeural",
    promptInstruction: `Write the script entirely in BAHASA MELAYU (Malaysian Malay / BM).

LANGUAGE RULES \u2014 strictly follow:
\u2022 Vocabulary: kereta (not mobil), hospital (not rumah sakit), telefon (not telepon), bas (not bus), kapal terbang (not pesawat), polis (not polisi), wang (not uang), mahu/nak (not mau), boleh (not bisa).
\u2022 Pronouns: saya (I), awak/anda (you polite), beliau (he/she formal), kita (we inclusive).
\u2022 Use Malaysian English loanwords where standard: "online", "handphone", "shopping".
\u2022 Tone: friendly, modern Malaysian \u2014 mix of formal BM and casual conversational register is acceptable for social media.
\u2022 Do NOT use Indonesian slang, Dutch loanwords, or Indonesian-specific expressions.`,
    scriptingNote: "CRITICAL: This is Bahasa Melayu (BM / Malaysia), NOT Bahasa Indonesia. The two languages are distinct. Wrong vocabulary will confuse Malaysian viewers.",
    srtEncoding: "utf-8"
  },
  // ── Indonesian — BI ──────────────────────────────────────────────────────
  // Critical: Bahasa Indonesia is standardised differently from Malay.
  // More Dutch loanwords, different colloquial register, different formal government style.
  {
    code: "id-ID",
    name: "Indonesian",
    nativeName: "Bahasa Indonesia",
    flag: "\u{1F1EE}\u{1F1E9}",
    edgeTtsVoices: [
      { id: "id-ID-ArdiNeural", label: "Ardi (ID, Laki-laki)", gender: "M" },
      { id: "id-ID-GadisNeural", label: "Gadis (ID, Perempuan)", gender: "F" }
    ],
    defaultVoice: "id-ID-ArdiNeural",
    promptInstruction: `Write the script entirely in BAHASA INDONESIA (Indonesian / BI).

LANGUAGE RULES \u2014 strictly follow:
\u2022 Vocabulary: mobil (not kereta), rumah sakit (not hospital), telepon (not telefon), bus (not bas), pesawat (not kapal terbang), polisi (not polis), uang (not wang), mau/ingin (not mahu), bisa/bisa (alongside boleh).
\u2022 Pronouns: saya/aku (I \u2014 aku is informal), kamu/Anda (you \u2014 Anda is formal), dia/beliau (he/she), kita/kami (we).
\u2022 Use Indonesian Dutch-origin loanwords where common: "gratis" (free), "polisi", "kantor" (office).
\u2022 Tone: warm, relatable, modern Indonesian YouTube style \u2014 energetic and direct.
\u2022 Do NOT use Malaysian loanwords or BM-specific vocabulary.
\u2022 Common Indonesian discourse markers: "jadi" (so), "nah" (well), "lho/lah" (emphasis particles).`,
    scriptingNote: "CRITICAL: This is Bahasa Indonesia (BI / Indonesia), NOT Bahasa Melayu. Wrong vocabulary will confuse Indonesian viewers and signal the creator does not understand the market.",
    srtEncoding: "utf-8"
  },
  // ── Mandarin (Simplified Chinese) ────────────────────────────────────────
  {
    code: "zh-CN",
    name: "Mandarin (Simplified)",
    nativeName: "\u666E\u901A\u8BDD / \u7B80\u4F53\u4E2D\u6587",
    flag: "\u{1F1E8}\u{1F1F3}",
    edgeTtsVoices: [
      { id: "zh-CN-XiaoxiaoNeural", label: "Xiaoxiao (CN, \u5973, \u6E29\u6696)", gender: "F" },
      { id: "zh-CN-YunxiNeural", label: "Yunxi (CN, \u7537, \u6D3B\u6CFC)", gender: "M" },
      { id: "zh-CN-YunyangNeural", label: "Yunyang (CN, \u7537, \u65B0\u95FB\u64AD\u62A5)", gender: "M" },
      { id: "zh-CN-XiaohanNeural", label: "Xiaohan (CN, \u5973, \u81EA\u7136)", gender: "F" },
      { id: "zh-TW-HsiaoChenNeural", label: "HsiaoChen (TW, \u5973, \u53F0\u6E7E\u8154)", gender: "F", accent: "Taiwan" }
    ],
    defaultVoice: "zh-CN-XiaoxiaoNeural",
    promptInstruction: `Write the script in simplified Mandarin Chinese (\u666E\u901A\u8BDD/\u7B80\u4F53\u4E2D\u6587).

LANGUAGE RULES:
\u2022 Use natural, spoken Mandarin appropriate for short-form social media (\u6296\u97F3/YouTube Shorts \u98CE\u683C).
\u2022 Keep sentences short and punchy \u2014 long complex sentences are hard to follow in video.
\u2022 Use common spoken expressions: "\u4F60\u77E5\u9053\u5417" (did you know), "\u63A5\u4E0B\u6765" (next), "\u603B\u7ED3\u4E00\u4E0B" (to summarise).
\u2022 Avoid overly literary or formal register \u2014 conversational tone works best.
\u2022 Numbers: use Arabic numerals where natural (5\u4E2A, 100\u5143).`,
    srtEncoding: "utf-8-bom"
  },
  // ── Tamil ─────────────────────────────────────────────────────────────────
  {
    code: "ta-IN",
    name: "Tamil",
    nativeName: "\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD",
    flag: "\u{1F1EE}\u{1F1F3}",
    edgeTtsVoices: [
      { id: "ta-IN-PallaviNeural", label: "Pallavi (IN, \u0BAA\u0BC6\u0BA3\u0BCD)", gender: "F" },
      { id: "ta-IN-ValluvarNeural", label: "Valluvar (IN, \u0B86\u0BA3\u0BCD)", gender: "M" },
      { id: "ta-SG-VenbaNeural", label: "Venba (SG, \u0BAA\u0BC6\u0BA3\u0BCD)", gender: "F", accent: "Singapore" },
      { id: "ta-MY-KaniNeural", label: "Kani (MY, \u0BAA\u0BC6\u0BA3\u0BCD)", gender: "F", accent: "Malaysia" }
    ],
    defaultVoice: "ta-IN-PallaviNeural",
    promptInstruction: `Write the script in Tamil (\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD).

LANGUAGE RULES:
\u2022 Use clear, natural spoken Tamil appropriate for video content.
\u2022 Keep narration concise \u2014 Tamil text can be longer than English, so shorter sentences read better aloud.
\u2022 Use standard literary Tamil for formal segments, colloquial Chennai/Malaysian Tamil for casual segments depending on context.
\u2022 Common discourse markers: "\u0B85\u0BA4\u0BC1 \u0B8E\u0BA9\u0BCD\u0BA9\u0BA9\u0BCD\u0BA9\u0BBE" (what that means is), "\u0B9A\u0BB0\u0BBF" (okay), "\u0B87\u0BA4\u0BC8 \u0BAA\u0BBE\u0BB0\u0BC1\u0B99\u0BCD\u0B95" (look at this).`,
    srtEncoding: "utf-8"
  }
];
function getLanguage(code) {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
function buildLanguageInstruction(code) {
  const lang = getLanguage(code);
  const lines = [
    `=== LANGUAGE REQUIREMENT ===`,
    lang.promptInstruction,
    lang.scriptingNote ? `
\u26A0\uFE0F  ${lang.scriptingNote}` : "",
    `=== END LANGUAGE REQUIREMENT ===`
  ].filter(Boolean);
  return lines.join("\n");
}

// src/main/services/script.service.ts
var import_sdk = __toESM(require("@anthropic-ai/sdk"));
var import_openai = __toESM(require("openai"));

// src/shared/provider-config.ts
var LLM_PROVIDERS = [
  // ── PERMANENTLY FREE — highlighted first ──────────────────────────────────
  {
    id: "groq",
    name: "Groq \u26A1 FREE",
    group: "Inference Provider",
    baseUrl: "https://api.groq.com/openai/v1",
    models: ["llama-3.3-70b-versatile", "qwen3-32b", "llama-3.1-8b-instant", "deepseek-r1-distill-70b", "kimi-k2-instruct"],
    openAiCompatible: true,
    docsUrl: "https://console.groq.com/keys",
    freeNotes: "Free forever \xB7 14,400 req/day \xB7 Ultra-fast LPU inference"
  },
  {
    id: "openrouter-free",
    name: "OpenRouter Free Models",
    group: "Inference Provider",
    baseUrl: "https://openrouter.ai/api/v1",
    models: ["deepseek/deepseek-r1-0528:free", "deepseek/deepseek-chat-v3.1:free", "qwen/qwen3-235b-a22b:free", "meta-llama/llama-4-scout:free", "nvidia/nemotron-3-super-120b-a12b:free", "openai/gpt-oss-120b:free"],
    openAiCompatible: true,
    docsUrl: "https://openrouter.ai/keys",
    freeNotes: "Free (:free models) \xB7 20 RPM \xB7 50 req/day per model"
  },
  {
    id: "gemini",
    name: "Google Gemini FREE",
    group: "Provider API",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    models: ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.5-pro"],
    openAiCompatible: true,
    docsUrl: "https://aistudio.google.com/app/apikey",
    freeNotes: "Free tier \xB7 250 req/day \xB7 Not available in EU/UK"
  },
  {
    id: "ovhcloud",
    name: "OVHcloud AI \u{1F513} No Key",
    group: "Inference Provider",
    baseUrl: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1",
    models: ["Meta-Llama-3_3-70B-Instruct", "DeepSeek-R1-Distill-Llama-70B", "Qwen3-32B", "Qwen3-Coder-30B-A3B-Instruct"],
    openAiCompatible: true,
    docsUrl: "https://endpoints.ai.cloud.ovh.net/",
    freeNotes: "FREE \xB7 No signup \xB7 No API key needed \xB7 2 RPM per model",
    noKeyNeeded: true
  },
  {
    id: "llm7",
    name: "LLM7.io \u{1F513} No Key",
    group: "Inference Provider",
    baseUrl: "https://api.llm7.io/v1",
    models: ["deepseek-r1-0528", "deepseek-v3-0324", "gemini-2.5-flash-lite", "gpt-4o-mini", "mistral-small-3.1-24b"],
    openAiCompatible: true,
    docsUrl: "https://llm7.io",
    freeNotes: "FREE \xB7 No registration needed \xB7 30 RPM",
    noKeyNeeded: true
  },
  {
    id: "mistral",
    name: "Mistral FREE",
    group: "Provider API",
    baseUrl: "https://api.mistral.ai/v1",
    models: ["mistral-small-latest", "mistral-medium-latest", "mistral-large-latest", "mistral-nemo-latest"],
    openAiCompatible: true,
    docsUrl: "https://console.mistral.ai/api-keys",
    freeNotes: 'Free "Experiment" plan \xB7 ~1B tokens/month'
  },
  {
    id: "github-models",
    name: "GitHub Models FREE",
    group: "Inference Provider",
    baseUrl: "https://models.github.ai/inference",
    models: ["gpt-4.1", "gpt-4o", "gpt-4.1-mini", "Meta-Llama-3.3-70B-Instruct", "DeepSeek-R1", "Mistral-Small-3.1"],
    openAiCompatible: true,
    docsUrl: "https://github.com/marketplace/models",
    freeNotes: "Free for all GitHub users \xB7 50 req/day on most models"
  },
  {
    id: "cerebras",
    name: "Cerebras FREE",
    group: "Inference Provider",
    baseUrl: "https://api.cerebras.ai/v1",
    models: ["llama-3.3-70b", "qwen-3-235b-a22b-instruct-2507", "qwen-3-32b"],
    openAiCompatible: true,
    docsUrl: "https://cloud.cerebras.ai/",
    freeNotes: "Free tier \xB7 1M tokens/day \xB7 Ultra-fast"
  },
  {
    id: "cloudflare",
    name: "Cloudflare Workers AI",
    group: "Inference Provider",
    baseUrl: "https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/v1",
    models: ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/meta/llama-3.1-8b-instruct-fp8-fast", "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b"],
    openAiCompatible: true,
    docsUrl: "https://dash.cloudflare.com/profile/api-tokens",
    requiresAccountId: true,
    freeNotes: "Free \xB7 10K neurons/day \xB7 Requires Cloudflare account"
  },
  {
    id: "siliconflow",
    name: "SiliconFlow FREE",
    group: "Inference Provider",
    baseUrl: "https://api.siliconflow.cn/v1",
    models: ["Qwen/Qwen3-8B", "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B"],
    openAiCompatible: true,
    docsUrl: "https://cloud.siliconflow.cn/account/ak",
    freeNotes: "Free permanently (3 models) \xB7 30 RPM"
  },
  {
    id: "zhipu",
    name: "Z AI (Zhipu) FREE \u{1F1E8}\u{1F1F3}",
    group: "Provider API",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    models: ["GLM-4.7-Flash", "GLM-4.5-Flash", "GLM-4.6V-Flash"],
    openAiCompatible: true,
    docsUrl: "https://open.bigmodel.cn/usercenter/apikeys",
    freeNotes: "Permanently free models \xB7 Good for Chinese content"
  },
  // ── Provider APIs (may have free trial credits) ───────────────────────────
  {
    id: "openai",
    name: "OpenAI",
    group: "Provider API",
    baseUrl: "https://api.openai.com/v1",
    models: ["gpt-4.1", "gpt-4o", "gpt-4o-mini", "o4-mini"],
    openAiCompatible: true,
    docsUrl: "https://platform.openai.com/api-keys"
  },
  {
    id: "anthropic",
    name: "Anthropic (Claude)",
    group: "Provider API",
    baseUrl: "https://api.anthropic.com/v1",
    models: ["claude-sonnet-4-6", "claude-haiku-4-5-20251001", "claude-opus-4-7"],
    openAiCompatible: false,
    docsUrl: "https://console.anthropic.com"
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    group: "Provider API",
    baseUrl: "https://api.deepseek.com/v1",
    models: ["deepseek-chat", "deepseek-reasoner"],
    openAiCompatible: true,
    docsUrl: "https://platform.deepseek.com",
    freeNotes: "5M free tokens on signup (30-day expiry)"
  },
  {
    id: "ollama-local",
    name: "Ollama (Local) \u{1F5A5}\uFE0F FREE",
    group: "Inference Provider",
    baseUrl: "http://localhost:11434/v1",
    models: ["llama3.3:70b", "qwen3:8b", "deepseek-r1:7b", "gemma3:27b"],
    openAiCompatible: true,
    docsUrl: "https://ollama.com",
    freeNotes: "Runs locally \u2014 100% free, private, offline. Install Ollama first.",
    noKeyNeeded: true
  },
  {
    id: "lmstudio",
    name: "LM Studio (Local) \u{1F5A5}\uFE0F FREE",
    group: "Inference Provider",
    baseUrl: "http://localhost:1234/v1",
    models: ["local-model"],
    openAiCompatible: true,
    docsUrl: "https://lmstudio.ai",
    freeNotes: "Runs locally via LM Studio server \u2014 free, private.",
    noKeyNeeded: true
  }
];
function getProviderById(id) {
  return LLM_PROVIDERS.find((p) => p.id === id);
}
var PROVIDER_APIS = LLM_PROVIDERS.filter((p) => p.group === "Provider API");
var INFERENCE_PROVIDERS = LLM_PROVIDERS.filter((p) => p.group === "Inference Provider");
var FREE_PROVIDERS = LLM_PROVIDERS.filter((p) => p.freeNotes);

// src/main/services/script.service.ts
async function generateScript(promptText, providerId, apiKey, modelName, cloudflareAccountId) {
  const provider = getProviderById(providerId);
  if (!provider) throw new Error(`Unknown LLM provider: "${providerId}". Check Settings.`);
  const systemPrompt = `You are a professional short-form video scriptwriter.
You always respond with ONLY valid JSON \u2014 no markdown code blocks, no explanation text, just the raw JSON object.
The JSON must exactly match the VideoScript schema provided in the user message.`;
  let rawJson = "";
  if (providerId === "anthropic") {
    const client = new import_sdk.default({ apiKey });
    const msg = await client.messages.create({
      model: modelName,
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: "user", content: promptText }]
    });
    rawJson = msg.content[0].text;
  } else {
    let baseURL = provider.baseUrl;
    if (provider.requiresAccountId) {
      if (!cloudflareAccountId) throw new Error("Cloudflare Account ID required. Check Settings.");
      baseURL = baseURL.replace("{account_id}", cloudflareAccountId);
    }
    const client = new import_openai.default({ apiKey, baseURL });
    const completion = await client.chat.completions.create({
      model: modelName,
      max_tokens: 2048,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: promptText }
      ],
      response_format: { type: "json_object" }
    });
    rawJson = completion.choices[0]?.message?.content ?? "";
  }
  const cleaned = rawJson.replace(/^```(?:json)?\n?/m, "").replace(/```\s*$/m, "").trim();
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`LLM returned invalid JSON. Raw output:
${rawJson.slice(0, 500)}`);
  }
  if (!parsed.scenes || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
    throw new Error("LLM returned a script with no scenes.");
  }
  return parsed;
}

// src/main/services/tts.service.ts
var import_fs = __toESM(require("fs"));
var import_child_process = require("child_process");
var import_openai2 = __toESM(require("openai"));
var import_axios = __toESM(require("axios"));
async function synthesizeEdgeTTS(text, outputPath, voice) {
  try {
    const { MsEdgeTTS, OUTPUT_FORMAT } = await import("msedge-tts");
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const readable = tts.toStream(text);
    const chunks = [];
    await new Promise((resolve, reject) => {
      readable.on("data", (chunk) => chunks.push(chunk));
      readable.on("end", () => {
        import_fs.default.writeFileSync(outputPath, Buffer.concat(chunks));
        resolve();
      });
      readable.on("error", reject);
    });
  } catch (importErr) {
    await synthesizeEdgeTTSPython(text, outputPath, voice);
  }
}
async function synthesizeEdgeTTSPython(text, outputPath, voice) {
  const tmpTxt = outputPath + ".tmp.txt";
  import_fs.default.writeFileSync(tmpTxt, text, "utf-8");
  await new Promise((resolve, reject) => {
    (0, import_child_process.execFile)(
      "python3",
      ["-m", "edge_tts", "--voice", voice, "--file", tmpTxt, "--write-media", outputPath],
      { timeout: 3e4 },
      (err) => {
        try {
          import_fs.default.unlinkSync(tmpTxt);
        } catch {
        }
        if (err) reject(new Error(`edge-tts Python fallback failed: ${err.message}
Install: pip install edge-tts OR npm install msedge-tts`));
        else resolve();
      }
    );
  });
}
async function synthesizeOpenAI(text, outputPath, voice, apiKey) {
  const client = new import_openai2.default({ apiKey });
  const validVoices = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"];
  const safeVoice = validVoices.includes(voice) ? voice : "nova";
  const response = await client.audio.speech.create({
    model: "tts-1",
    voice: safeVoice,
    input: text,
    response_format: "mp3",
    speed: 1.05
  });
  import_fs.default.writeFileSync(outputPath, Buffer.from(await response.arrayBuffer()));
}
async function synthesizeElevenLabs(text, outputPath, voiceId, apiKey) {
  const response = await import_axios.default.post(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      text,
      model_id: "eleven_turbo_v2_5",
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true }
    },
    {
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "audio/mpeg" },
      responseType: "arraybuffer"
    }
  );
  import_fs.default.writeFileSync(outputPath, Buffer.from(response.data));
}
async function synthesizeSpeech(text, outputPath, provider, voice, apiKey) {
  if (!text.trim()) {
    await writeSilence(outputPath);
    return;
  }
  switch (provider) {
    case "edge-tts":
      await synthesizeEdgeTTS(text, outputPath, voice);
      break;
    case "openai-tts":
      await synthesizeOpenAI(text, outputPath, voice, apiKey);
      break;
    case "elevenlabs":
      await synthesizeElevenLabs(text, outputPath, voice, apiKey);
      break;
    default:
      throw new Error(`Unknown TTS provider: "${provider}". Supported: edge-tts, openai-tts, elevenlabs`);
  }
}
async function writeSilence(outputPath) {
  const silence = Buffer.from(
    "FFFBE400000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
    "hex"
  );
  import_fs.default.writeFileSync(outputPath, silence);
}

// src/main/services/image.service.ts
var import_fs3 = __toESM(require("fs"));
var import_axios2 = __toESM(require("axios"));
var import_openai3 = __toESM(require("openai"));

// src/main/services/logger.service.ts
var import_fs2 = __toESM(require("fs"));
var import_path = __toESM(require("path"));
function getApp() {
  return require("electron").app;
}
var MAX_ENTRIES = 500;
var entries = [];
function logDir() {
  try {
    const d = import_path.default.join(getApp().getPath("userData"), "logs");
    import_fs2.default.mkdirSync(d, { recursive: true });
    return d;
  } catch {
    const d = import_path.default.join(require("os").tmpdir(), "vsf-logs");
    import_fs2.default.mkdirSync(d, { recursive: true });
    return d;
  }
}
function todayFile() {
  const date = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  return import_path.default.join(logDir(), `vsf-${date}.log`);
}
function write(entry) {
  entries.push(entry);
  if (entries.length > MAX_ENTRIES) entries.shift();
  try {
    import_fs2.default.appendFileSync(todayFile(), JSON.stringify(entry) + "\n", "utf-8");
  } catch {
  }
  const prefix = `[${entry.level.toUpperCase()}][${entry.tag}]`;
  if (entry.level === "error") console.error(prefix, entry.message, entry.detail ?? "");
  else if (entry.level === "warn") console.warn(prefix, entry.message);
  else console.log(prefix, entry.message);
}
function log(level, tag, message, meta) {
  write({ ts: (/* @__PURE__ */ new Date()).toISOString(), level, tag, message, meta });
}
function info(tag, message, meta) {
  log("info", tag, message, meta);
}
function warn(tag, message, meta) {
  log("warn", tag, message, meta);
}
function logError(tag, message, err, meta) {
  const entry = {
    ts: (/* @__PURE__ */ new Date()).toISOString(),
    level: "error",
    tag,
    message,
    meta
  };
  if (isAxiosError(err)) {
    const status = err.response?.status;
    const body = formatResponseBody(err.response?.data);
    const url = err.config?.url ?? "unknown";
    const method = (err.config?.method ?? "GET").toUpperCase();
    entry.message = `${message} \u2014 HTTP ${status ?? "no-response"}`;
    entry.detail = body;
    entry.meta = {
      ...meta,
      httpStatus: status,
      method,
      url: maskKey(url),
      responseBody: body,
      axiosMessage: err.message
    };
    if (status === 402) {
      entry.meta.diagnosis = "Payment Required \u2014 check API credits or switch to a free provider (Pollinations / Edge-TTS / Groq)";
    } else if (status === 401) {
      entry.meta.diagnosis = "Unauthorized \u2014 API key is missing, wrong, or revoked";
    } else if (status === 429) {
      entry.meta.diagnosis = "Rate limited \u2014 too many requests, wait a moment or switch provider";
    } else if (status === 403) {
      entry.meta.diagnosis = "Forbidden \u2014 API key may not have permission for this endpoint";
    }
  } else if (err instanceof Error) {
    entry.detail = err.stack ?? err.message;
    entry.meta = { ...meta, errorMessage: err.message };
  } else {
    entry.detail = String(err);
  }
  write(entry);
}
function isAxiosError(err) {
  return typeof err === "object" && err !== null && err.isAxiosError === true;
}
function formatResponseBody(data) {
  if (!data) return "";
  if (typeof data === "string") return data.slice(0, 1e3);
  if (Buffer.isBuffer(data)) return data.toString("utf-8").slice(0, 1e3);
  try {
    return JSON.stringify(data).slice(0, 1e3);
  } catch {
    return String(data).slice(0, 1e3);
  }
}
function maskKey(url) {
  return url.replace(/([?&](key|api_key|token|apiKey)=)[^&]*/gi, "$1***");
}

// src/main/services/image.service.ts
var TAG = "image";
function wrapPrompt(p) {
  return `${p}. Vertical portrait orientation 9:16 for phone screens and YouTube Shorts, vibrant engaging visuals, high contrast, no watermarks.`;
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function extractAxiosError(err, provider, url) {
  if (err.isAxiosError) {
    const ae = err;
    const status = ae.response?.status;
    let body = "";
    try {
      const data = ae.response?.data;
      if (Buffer.isBuffer(data)) body = data.toString("utf-8").slice(0, 600);
      else if (typeof data === "string") body = data.slice(0, 600);
      else body = JSON.stringify(data).slice(0, 600);
    } catch {
    }
    const isPollinationsQueueFull = provider === "pollinations" && status === 402 && body.includes("Queue full");
    let hint = "";
    if (isPollinationsQueueFull) {
      hint = " \u2192 Pollinations queue full (free tier: 1 concurrent request per IP). The app will retry automatically.";
    } else if (status === 402) {
      hint = " \u2192 Payment required: check API credits.";
    } else if (status === 401) {
      hint = " \u2192 Invalid or missing API key.";
    } else if (status === 429) {
      hint = " \u2192 Rate limited. Wait a moment.";
    } else if (status === 403) {
      hint = " \u2192 API key lacks permission for this endpoint.";
    }
    return new Error(
      `[${provider}] HTTP ${status} from ${url}${hint}` + (body ? `
API response: ${body}` : "")
    );
  }
  return err instanceof Error ? err : new Error(String(err));
}
var POLLINATIONS_MAX_RETRIES = 20;
var POLLINATIONS_BASE_DELAY = 8e3;
async function generatePollinations(prompt, outputPath) {
  const seed = Math.floor(Math.random() * 99999);
  const encoded = encodeURIComponent(prompt);
  const baseUrl = `https://image.pollinations.ai/prompt/${encoded}`;
  const params = new URLSearchParams({
    width: "608",
    height: "1080",
    nologo: "true",
    enhance: "true",
    seed: String(seed),
    model: "flux"
  });
  const fullUrl = `${baseUrl}?${params}`;
  for (let attempt = 1; attempt <= POLLINATIONS_MAX_RETRIES; attempt++) {
    info(TAG, `Pollinations attempt ${attempt}/${POLLINATIONS_MAX_RETRIES}`, { url: fullUrl.slice(0, 120) });
    try {
      const response = await import_axios2.default.get(fullUrl, {
        responseType: "arraybuffer",
        timeout: 12e4,
        headers: {
          "User-Agent": "VidShortForge/1.0",
          "Accept": "image/jpeg,image/png,image/*"
        },
        // Treat 402 as a response (not an error) so we can inspect the body
        validateStatus: (s) => s >= 200 && s < 300 || s === 402
      });
      if (response.status === 402) {
        const rawBody = Buffer.from(response.data).toString("utf-8");
        let bodyMsg = rawBody.slice(0, 200);
        try {
          bodyMsg = JSON.parse(rawBody).error ?? bodyMsg;
        } catch {
        }
        warn(TAG, `Pollinations queue full (attempt ${attempt}): ${bodyMsg}`);
        if (attempt === POLLINATIONS_MAX_RETRIES) {
          throw new Error(
            `[pollinations] Queue full after ${POLLINATIONS_MAX_RETRIES} retries.
${bodyMsg}
Tip: wait a few seconds between generating scenes, or use fal.ai Flux Schnell ($0.003/img).`
          );
        }
        const delay = POLLINATIONS_BASE_DELAY * Math.pow(1.8, attempt - 1);
        warn(TAG, `Retrying in ${Math.round(delay / 1e3)}s\u2026`);
        await sleep(delay);
        continue;
      }
      import_fs3.default.writeFileSync(outputPath, Buffer.from(response.data));
      info(TAG, `Pollinations OK (attempt ${attempt}) \u2014 ${response.data.length} bytes`);
      return;
    } catch (err) {
      if (err.message?.includes("Queue full")) throw err;
      logError(TAG, `Pollinations network error (attempt ${attempt})`, err);
      if (attempt === POLLINATIONS_MAX_RETRIES) {
        throw extractAxiosError(err, "pollinations", baseUrl);
      }
      await sleep(POLLINATIONS_BASE_DELAY);
    }
  }
}
async function generateDalle3(prompt, outputPath, apiKey) {
  if (!apiKey) throw new Error("[openai-dalle3] No OpenAI API key. Settings \u2192 Image Generation.");
  info(TAG, "DALL-E 3 request");
  try {
    const client = new import_openai3.default({ apiKey });
    const response = await client.images.generate({
      model: "dall-e-3",
      prompt,
      n: 1,
      size: "1024x1792",
      quality: "standard",
      response_format: "url"
    });
    const imageUrl = response.data[0]?.url;
    if (!imageUrl) throw new Error("DALL-E 3 returned no image URL");
    const img = await import_axios2.default.get(imageUrl, { responseType: "arraybuffer", timeout: 6e4 });
    import_fs3.default.writeFileSync(outputPath, Buffer.from(img.data));
    info(TAG, "DALL-E 3 OK");
  } catch (err) {
    logError(TAG, "DALL-E 3 failed", err);
    if (err.isAxiosError) throw extractAxiosError(err, "openai-dalle3", "https://api.openai.com/v1/images/generations");
    throw err;
  }
}
async function generateFalFlux(prompt, outputPath, apiKey, modelPath) {
  if (!apiKey) throw new Error(`[fal.ai] No fal.ai API key. Settings \u2192 Image Generation.`);
  info(TAG, `fal.ai ${modelPath} request`);
  const queueUrl = `https://queue.fal.run/${modelPath}`;
  try {
    const submit = await import_axios2.default.post(
      queueUrl,
      { prompt, image_size: { width: 608, height: 1080 }, num_inference_steps: modelPath.includes("schnell") ? 4 : 28, num_images: 1, enable_safety_checker: true },
      { headers: { Authorization: `Key ${apiKey}`, "Content-Type": "application/json" } }
    );
    const requestId = submit.data.request_id;
    const statusBase = `https://queue.fal.run/${modelPath}/requests/${requestId}`;
    for (let i = 0; i < 60; i++) {
      await sleep(2e3);
      const s = await import_axios2.default.get(`${statusBase}/status`, { headers: { Authorization: `Key ${apiKey}` } });
      if (s.data.status === "COMPLETED") break;
      if (s.data.status === "FAILED") throw new Error(`fal.ai job failed: ${JSON.stringify(s.data)}`);
    }
    const result = await import_axios2.default.get(statusBase, { headers: { Authorization: `Key ${apiKey}` } });
    const imageUrl = result.data.images?.[0]?.url;
    if (!imageUrl) throw new Error("fal.ai returned no image URL");
    const img = await import_axios2.default.get(imageUrl, { responseType: "arraybuffer", timeout: 6e4 });
    import_fs3.default.writeFileSync(outputPath, Buffer.from(img.data));
    info(TAG, "fal.ai OK");
  } catch (err) {
    logError(TAG, `fal.ai ${modelPath} failed`, err, { modelPath });
    throw extractAxiosError(err, `fal.ai/${modelPath}`, queueUrl);
  }
}
async function generateCloudflare(prompt, outputPath, apiKey, accountId) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
  info(TAG, "Cloudflare AI request");
  try {
    const response = await import_axios2.default.post(
      url,
      { prompt, num_steps: 4 },
      { headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, responseType: "arraybuffer" }
    );
    import_fs3.default.writeFileSync(outputPath, Buffer.from(response.data));
    info(TAG, "Cloudflare AI OK");
  } catch (err) {
    logError(TAG, "Cloudflare AI failed", err);
    throw extractAxiosError(err, "cloudflare-ai", url);
  }
}
async function generateImage(imagePrompt, outputPath, provider, openAiKey, falApiKey, cloudflareApiKey, cloudflareAccountId) {
  const prompt = wrapPrompt(imagePrompt);
  info(TAG, `generateImage \u2014 provider: ${provider}`, { promptLen: imagePrompt.length });
  switch (provider) {
    case "pollinations":
      await generatePollinations(prompt, outputPath);
      break;
    case "openai-dalle3":
      await generateDalle3(prompt, outputPath, openAiKey);
      break;
    case "fal-flux-schnell":
      await generateFalFlux(prompt, outputPath, falApiKey, "fal-ai/flux/schnell");
      break;
    case "fal-flux-pro":
      await generateFalFlux(prompt, outputPath, falApiKey, "fal-ai/flux-pro/v1.1");
      break;
    case "cloudflare-ai":
      if (!cloudflareApiKey || !cloudflareAccountId)
        throw new Error("Cloudflare AI requires an API token and Account ID in Settings.");
      await generateCloudflare(prompt, outputPath, cloudflareApiKey, cloudflareAccountId);
      break;
    default:
      throw new Error(`Unknown image provider: "${provider}"`);
  }
}

// src/main/services/video.service.ts
var import_fs4 = __toESM(require("fs"));
var import_path2 = __toESM(require("path"));
var import_os = __toESM(require("os"));
var import_fluent_ffmpeg = __toESM(require("fluent-ffmpeg"));
var import_ffmpeg_static = __toESM(require("ffmpeg-static"));
if (import_ffmpeg_static.default) {
  import_fluent_ffmpeg.default.setFfmpegPath(import_ffmpeg_static.default);
}
var OUTPUT_WIDTH = 1080;
var OUTPUT_HEIGHT = 1920;
async function assembleVideo(scenes, outputPath, onProgress) {
  const tmpDir = import_path2.default.join(import_os.default.tmpdir(), "vidshortforge", `job_${Date.now()}`);
  import_fs4.default.mkdirSync(tmpDir, { recursive: true });
  try {
    const clipPaths = [];
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      const clipPath = import_path2.default.join(tmpDir, `clip_${i}.mp4`);
      await renderSceneClip(scene, clipPath);
      clipPaths.push(clipPath);
      onProgress?.((i + 1) / scenes.length * 90);
    }
    await concatenateClips(clipPaths, outputPath, tmpDir);
    onProgress?.(100);
  } finally {
    try {
      import_fs4.default.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
    }
  }
}
function renderSceneClip(scene, clipPath) {
  return new Promise((resolve, reject) => {
    const scaleFilter = `scale=${OUTPUT_WIDTH}:${OUTPUT_HEIGHT}:force_original_aspect_ratio=increase,crop=${OUTPUT_WIDTH}:${OUTPUT_HEIGHT},setsar=1`;
    const overlayFilter = scene.overlayText ? `,drawtext=text='${escapeDrawtext(scene.overlayText)}':fontcolor=white:fontsize=52:box=1:boxcolor=black@0.55:boxborderw=14:x=(w-text_w)/2:y=h-250:line_spacing=8:borderw=2:bordercolor=black@0.8` : "";
    (0, import_fluent_ffmpeg.default)().input(scene.imagePath).inputOptions(["-loop", "1"]).input(scene.audioPath).videoFilter(scaleFilter + overlayFilter).outputOptions([
      "-c:v libx264",
      "-preset fast",
      "-crf 22",
      "-c:a aac",
      "-b:a 128k",
      "-shortest",
      "-pix_fmt yuv420p",
      "-movflags +faststart",
      "-tune stillimage"
      // optimised for still images
    ]).output(clipPath).on("end", () => resolve()).on("error", (err) => reject(new Error(`FFmpeg scene error: ${err.message}`))).run();
  });
}
function concatenateClips(clipPaths, outputPath, tmpDir) {
  return new Promise((resolve, reject) => {
    const fileListPath = import_path2.default.join(tmpDir, "filelist.txt");
    const fileListContent = clipPaths.map((p) => `file '${p.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`).join("\n");
    import_fs4.default.writeFileSync(fileListPath, fileListContent);
    (0, import_fluent_ffmpeg.default)().input(fileListPath).inputOptions(["-f", "concat", "-safe", "0"]).outputOptions(["-c copy", "-movflags +faststart"]).output(outputPath).on("end", () => resolve()).on("error", (err) => reject(new Error(`FFmpeg concat error: ${err.message}`))).run();
  });
}
function escapeDrawtext(text) {
  return text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/:/g, "\\:").replace(/\[/g, "\\[").replace(/\]/g, "\\]").replace(/\n/g, " ").slice(0, 80);
}

// src/main/services/subtitle.service.ts
var import_fs5 = __toESM(require("fs"));
var import_fluent_ffmpeg2 = __toESM(require("fluent-ffmpeg"));
function getAudioDuration(audioPath) {
  return new Promise((resolve) => {
    import_fluent_ffmpeg2.default.ffprobe(audioPath, (err, metadata) => {
      if (err || !metadata?.format?.duration) {
        resolve(5);
        return;
      }
      resolve(metadata.format.duration);
    });
  });
}
function toSRTTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.round(seconds % 1 * 1e3);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}
function wrapLine(text, maxChars = 42) {
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars && current.length > 0) {
      lines.push(current.trim());
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2).join("\n");
}
function buildSRT(scenes, audioDurations) {
  let srt = "";
  let t = 0;
  scenes.forEach((scene, i) => {
    const duration = audioDurations[i] ?? 5;
    const startTime = t;
    const endTime = t + duration - 0.1;
    t += duration;
    const text = wrapLine(scene.narration);
    srt += `${i + 1}
`;
    srt += `${toSRTTime(startTime)} --> ${toSRTTime(endTime)}
`;
    srt += `${text}

`;
  });
  return srt.trim();
}
function writeSRTFile(srtContent, videoPath, encoding = "utf-8") {
  const srtPath = videoPath.replace(/\.mp4$/i, ".srt");
  const content = encoding === "utf-8-bom" ? "\uFEFF" + srtContent : srtContent;
  import_fs5.default.writeFileSync(srtPath, content, "utf-8");
  return srtPath;
}

// scripts/run-once.ts
var cfgPath = import_path3.default.join(process.env.APPDATA || "", "vidshortforge", "config.json");
var cfg = JSON.parse(import_fs6.default.readFileSync(cfgPath, "utf-8"));
var providerKeys = JSON.parse(cfg.providerApiKeys || "{}");
var llmProvider = cfg.selectedProvider || "groq";
var llmModel = cfg.selectedModel || "llama-3.3-70b-versatile";
var llmApiKey = providerKeys[llmProvider] || "";
var imageProvider = cfg.imageProvider || "pollinations";
var ttsProvider = cfg.ttsProvider || "edge-tts";
var ttsVoice = cfg.ttsVoice || "ms-MY-OsmanNeural";
var language = cfg.language || "ms-MY";
var templateId = "problem-solution";
var formData = {
  problem: "Cara tukar kerja dari Technician ke Consultant Cybersecurity. Buat kerja technical IT configuration & cybersecurity solution sampai dah expert, tapi position masih Technician dengan gaji kecik RM2,500 walaupun dah kerja bertahun.",
  solution: "Ambil professional certificate / training dari industry experts, dan belajar keyword industri yang lebih tinggi. Kerja yang sama \u2014 config firewall rules, MFA, account AAA \u2014 sebenarnya ada term lebih tinggi macam Zero Trust dan SASE. Bila kita guna bahasa industri yang tinggi, orang nampak nilai kita pun tinggi, dan boleh tukar position title.",
  outcome: "Gaji naik dari RM2,500 ke RM5,000 dan tukar title jadi Cybersecurity Consultant.",
  productOrTool: "Professional certificate / training dari industry experts",
  ctaMessage: "Follow for Cybersecurity tips"
};
// \u2500\u2500 Live timer helpers \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
function elapsed(startMs) {
  const s = Math.floor((Date.now() - startMs) / 1000);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
}
function stepLog(startMs, msg) {
  console.log(`[${elapsed(startMs)}] ${msg}`);
}

async function main() {
  const startMs = Date.now();
  console.log("=".repeat(60));
  console.log("  VidShortForge \u2014 Cybersecurity Career Video Generator");
  console.log("=".repeat(60));
  console.log(`  LLM      : ${llmProvider} / ${llmModel}`);
  console.log(`  Images   : ${imageProvider}`);
  console.log(`  Voice    : ${ttsProvider} / ${ttsVoice}`);
  console.log(`  Language : ${language}`);
  console.log(`  Started  : ${new Date().toLocaleTimeString()}`);
  console.log("-".repeat(60));

  const outputDir = (cfg.outputDirectory || "").trim() || import_path3.default.join(import_os2.default.homedir(), "Videos", "VidShortForge");
  import_fs6.default.mkdirSync(outputDir, { recursive: true });
  const jobDir = import_path3.default.join(import_os2.default.tmpdir(), "vidshortforge", `job_${Date.now()}`);
  import_fs6.default.mkdirSync(jobDir, { recursive: true });
  const template = getTemplateById(templateId);
  const fullPrompt = `${buildLanguageInstruction(language)}\n\n${template.buildScriptPrompt(formData)}`;

  // \u2500\u2500 Step 1: Script \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  stepLog(startMs, "[1/5] Generating script...");
  const script = await generateScript(fullPrompt, llmProvider, llmApiKey, llmModel);
  stepLog(startMs, `[1/5] \u2705 Script ready: "${script.title}" (${script.scenes.length} scenes)`);
  console.log();
  script.scenes.forEach((s, i) => {
    console.log(`       Scene ${i + 1}: ${s.narration.slice(0, 70)}${s.narration.length > 70 ? "..." : ""}`);
  });
  console.log();

  // \u2500\u2500 Step 2: Images \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  stepLog(startMs, `[2/5] Generating ${script.scenes.length} images (provider: ${imageProvider})...`);
  if (imageProvider === "pollinations") {
    console.log("       NOTE: Pollinations free tier = 1 request at a time. Each image may take 30-90s.");
    console.log("       Tip : Upgrade to fal.ai in Settings for faster generation ($0.003/image).");
    console.log();
  }
  const imagePaths = [];
  const imageDelay = imageProvider === "pollinations" ? 12e3 : 0;
  for (let i = 0; i < script.scenes.length; i++) {
    if (imageDelay && i > 0) {
      process.stdout.write(`[${elapsed(startMs)}]        Waiting 12s before next image to avoid rate limit...`);
      await new Promise((r) => setTimeout(r, imageDelay));
      process.stdout.write("\r" + " ".repeat(70) + "\r");
    }
    const p = import_path3.default.join(jobDir, `scene_${i}.jpg`);
    process.stdout.write(`[${elapsed(startMs)}]        Requesting image ${i + 1}/${script.scenes.length}...`);
    await generateImage(script.scenes[i].imagePrompt, p, imageProvider, "", "", "", "");
    const sizeKb = Math.round(import_fs6.default.statSync(p).size / 1024);
    process.stdout.write("\r" + " ".repeat(70) + "\r");
    stepLog(startMs, `[2/5] \u2705 Image ${i + 1}/${script.scenes.length} ready (${sizeKb} KB)`);
  }
  console.log();

  // \u2500\u2500 Step 3: Voiceover \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  stepLog(startMs, `[3/5] Generating ${script.scenes.length} voiceover clips (${ttsProvider})...`);
  const audioPaths = [];
  const audioDurations = [];
  for (let i = 0; i < script.scenes.length; i++) {
    const p = import_path3.default.join(jobDir, `scene_${i}.mp3`);
    await synthesizeSpeech(script.scenes[i].narration, p, ttsProvider, ttsVoice, "");
    const dur = await getAudioDuration(p);
    audioDurations.push(dur);
    audioPaths.push(p);
    stepLog(startMs, `[3/5] \u2705 Audio ${i + 1}/${script.scenes.length} ready (${dur.toFixed(1)}s)`);
  }
  const totalAudio = audioDurations.reduce((a, b) => a + b, 0);
  console.log(`\n       Total video length: ~${totalAudio.toFixed(1)}s\n`);

  // \u2500\u2500 Step 4: Assemble \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  stepLog(startMs, "[4/5] Assembling video with FFmpeg...");
  const safeTitle = (script.title || "video").replace(/[^a-zA-Z0-9 \-_]/g, "").replace(/\s+/g, "_").slice(0, 60) || "video";
  const timestamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const outputPath = import_path3.default.join(outputDir, `${safeTitle}_${language}_${timestamp}.mp4`);
  const assets = script.scenes.map((s, i) => ({
    imagePath: imagePaths[i],
    audioPath: audioPaths[i],
    overlayText: s.overlayText || void 0
  }));
  await assembleVideo(assets, outputPath, (pct) => {
    process.stdout.write(`\r[${elapsed(startMs)}]        FFmpeg progress: ${Math.round(pct)}%   `);
  });
  process.stdout.write("\n");
  const videoSizeMb = (import_fs6.default.statSync(outputPath).size / (1024 * 1024)).toFixed(1);
  stepLog(startMs, `[4/5] \u2705 Video assembled (${videoSizeMb} MB)`);
  console.log();

  // \u2500\u2500 Step 5: Subtitles \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  stepLog(startMs, "[5/5] Writing subtitles (.srt)...");
  const srtPath = writeSRTFile(buildSRT(script.scenes, audioDurations), outputPath, getLanguage(language).srtEncoding);
  stepLog(startMs, "[5/5] \u2705 Subtitles written");

  try { import_fs6.default.rmSync(jobDir, { recursive: true, force: true }); } catch { }

  // \u2500\u2500 Summary \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  const totalTime = elapsed(startMs);
  console.log();
  console.log("=".repeat(60));
  console.log("  \u2705 VIDEO GENERATION COMPLETE");
  console.log("=".repeat(60));
  console.log(`  Title       : ${script.title}`);
  console.log(`  Scenes      : ${script.scenes.length}`);
  console.log(`  Duration    : ~${totalAudio.toFixed(1)}s`);
  console.log(`  File size   : ${videoSizeMb} MB`);
  console.log(`  Total time  : ${totalTime}`);
  console.log(`  Finished at : ${new Date().toLocaleTimeString()}`);
  console.log("-".repeat(60));
  console.log(`  VIDEO : ${outputPath}`);
  console.log(`  SRT   : ${srtPath}`);
  console.log("=".repeat(60));
  console.log();
  console.log("  Open the video file above to review your Short.");
  console.log("  Ready to upload to YouTube / TikTok / Instagram Reels.");
  console.log();
}
main().catch((e) => {
  console.error("\n\u274C FAILED:", e.message || e);
  process.exit(1);
});
