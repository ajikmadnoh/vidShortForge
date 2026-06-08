export interface TemplateField {
  key: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'url'
  placeholder?: string
  required?: boolean
  options?: { value: string; label: string }[]
  hint?: string
}

export interface VideoTemplate {
  id: string
  name: string
  description: string
  category: 'affiliate' | 'education' | 'general'
  emoji: string
  aspectRatio: '9:16'
  targetDurationSec: number
  fields: TemplateField[]
  buildScriptPrompt: (formData: Record<string, string>) => string
}

// ── Scene image style guide shared across templates ───────────────────────────

const IMAGE_STYLE =
  'vertical 9:16 composition optimized for mobile, vibrant colors, high contrast text areas, modern social media aesthetic, no watermarks'

// ── Templates ─────────────────────────────────────────────────────────────────

export const TEMPLATES: VideoTemplate[] = [
  // ── 1. Shopee Affiliate Review ─────────────────────────────────────────────
  {
    id: 'shopee-affiliate',
    name: 'Shopee Affiliate Review',
    description: 'Paste your Shopee product details — get a punchy 45–60s review Short with affiliate CTA.',
    category: 'affiliate',
    emoji: '🛍️',
    aspectRatio: '9:16',
    targetDurationSec: 55,
    fields: [
      {
        key: 'productName',
        label: 'Product Name',
        type: 'text',
        placeholder: 'e.g. Xiaomi Smart Band 9 Pro',
        required: true,
      },
      {
        key: 'price',
        label: 'Price (RM / your currency)',
        type: 'text',
        placeholder: 'e.g. RM 149.90',
        required: true,
      },
      {
        key: 'feature1',
        label: 'Key Feature 1',
        type: 'text',
        placeholder: 'e.g. 14-day battery life',
        required: true,
      },
      {
        key: 'feature2',
        label: 'Key Feature 2',
        type: 'text',
        placeholder: 'e.g. AMOLED display with always-on',
        required: true,
      },
      {
        key: 'feature3',
        label: 'Key Feature 3',
        type: 'text',
        placeholder: 'e.g. 100+ workout modes + heart rate',
        required: false,
      },
      {
        key: 'affiliateLink',
        label: 'Shopee Affiliate Link',
        type: 'url',
        placeholder: 'https://shp.ee/...',
        required: true,
        hint: 'This will appear as overlay text on the CTA slide.',
      },
      {
        key: 'tone',
        label: 'Video Tone',
        type: 'select',
        required: true,
        options: [
          { value: 'casual-malay-english', label: 'Casual (Malay-English mix)' },
          { value: 'energetic-english', label: 'Energetic English' },
          { value: 'professional-english', label: 'Professional English' },
        ],
      },
      {
        key: 'personalNote',
        label: 'Personal Experience (optional)',
        type: 'textarea',
        placeholder: 'e.g. I bought this last month and the battery really does last 2 weeks on my wrist...',
        hint: 'Add your real experience to make the review more authentic.',
      },
    ],
    buildScriptPrompt: (f) => `
You are a professional YouTube Shorts scriptwriter writing a ${f.tone} affiliate product review.

Product: ${f.productName}
Price: ${f.price}
Key Features: ${f.feature1}${f.feature2 ? ', ' + f.feature2 : ''}${f.feature3 ? ', ' + f.feature3 : ''}
Affiliate Link: ${f.affiliateLink}
${f.personalNote ? `Personal experience from the creator: "${f.personalNote}"` : ''}

Write a 45–60 second YouTube Shorts script (6 scenes). Make it feel authentic, not like a paid ad. Start with a strong hook (question or bold claim). End with a clear CTA to click the link in bio / Shopee affiliate link.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "title": "Short video title",
  "totalEstimatedDuration": 55,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "exactly what the narrator speaks — 20–40 words, punchy",
      "imagePrompt": "detailed visual description for AI image generation, ${IMAGE_STYLE}",
      "overlayText": "1–5 word text to show on screen (or empty string)"
    }
  ]
}

Scene structure:
1. Hook (bold claim or question) — show the product
2. Personal intro / why this caught my attention
3. Feature 1 highlight with visual
4. Feature 2 (+ optional Feature 3) highlight
5. Price reveal + value comparison
6. CTA — "Link in bio" + affiliate link overlay text
`,
  },

  // ── 2. IT / Cybersecurity Educational Short ───────────────────────────────
  {
    id: 'it-cybersec-edu',
    name: 'IT & Cybersecurity Short',
    description: 'Turn a concept — from VLAN configs to zero-trust architecture — into a crisp educational Short.',
    category: 'education',
    emoji: '🔐',
    aspectRatio: '9:16',
    targetDurationSec: 55,
    fields: [
      {
        key: 'topic',
        label: 'Topic / Concept',
        type: 'text',
        placeholder: 'e.g. What is Zero Trust Architecture?',
        required: true,
      },
      {
        key: 'keyPoint1',
        label: 'Key Point 1',
        type: 'text',
        placeholder: 'e.g. Never trust, always verify — even internal users',
        required: true,
      },
      {
        key: 'keyPoint2',
        label: 'Key Point 2',
        type: 'text',
        placeholder: 'e.g. Microsegmentation limits blast radius of a breach',
        required: true,
      },
      {
        key: 'keyPoint3',
        label: 'Key Point 3 (optional)',
        type: 'text',
        placeholder: 'e.g. Identity is the new perimeter',
      },
      {
        key: 'realWorldExample',
        label: 'Real-World Example or Analogy',
        type: 'textarea',
        placeholder: 'e.g. The 2020 SolarWinds attack showed why implicit trust in internal networks is dangerous...',
        hint: 'A concrete example makes complex ideas stick.',
      },
      {
        key: 'difficulty',
        label: 'Difficulty Level',
        type: 'select',
        required: true,
        options: [
          { value: 'beginner', label: 'Beginner (no jargon)' },
          { value: 'intermediate', label: 'Intermediate (some jargon OK)' },
          { value: 'advanced', label: 'Advanced (technical audience)' },
        ],
      },
      {
        key: 'ctaMessage',
        label: 'Call-to-Action',
        type: 'text',
        placeholder: 'e.g. Follow for daily cybersecurity tips',
        required: true,
      },
    ],
    buildScriptPrompt: (f) => `
You are an expert IT educator creating a ${f.difficulty}-level YouTube Shorts script about IT infrastructure and cybersecurity.

Topic: ${f.topic}
Key Points: ${f.keyPoint1}${f.keyPoint2 ? ', ' + f.keyPoint2 : ''}${f.keyPoint3 ? ', ' + f.keyPoint3 : ''}
${f.realWorldExample ? `Real-world example: "${f.realWorldExample}"` : ''}
CTA: ${f.ctaMessage}

Write a 45–60 second YouTube Shorts script (6–7 scenes). Open with a question or shocking fact that hooks the viewer in 3 seconds. Use analogies to make technical concepts accessible. End with the CTA.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "title": "Short video title",
  "totalEstimatedDuration": 55,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "exactly what the narrator speaks — 20–40 words",
      "imagePrompt": "detailed visual description for AI image generation, ${IMAGE_STYLE}, tech/cybersecurity visual style, dark background with neon accents or clean minimal UI mockup",
      "overlayText": "1–5 word text to show on screen (or empty string)"
    }
  ]
}

Scene structure:
1. Hook — alarming fact, question, or "What is X?" opener
2. Context — why this matters right now
3. Key Point 1 with visual
4. Key Point 2 with visual
5. Key Point 3 (or real-world example)
6. Summary — quick recap in 1 sentence
7. CTA — follow, like, save for reference
`,
  },

  // ── 3. Top-N List ─────────────────────────────────────────────────────────
  {
    id: 'top-n-list',
    name: 'Top-N List Short',
    description: 'Classic countdown format — works for products, tools, tips, or concepts.',
    category: 'general',
    emoji: '📋',
    aspectRatio: '9:16',
    targetDurationSec: 50,
    fields: [
      {
        key: 'listTitle',
        label: 'List Title',
        type: 'text',
        placeholder: 'e.g. Top 5 Free Cybersecurity Tools Every IT Pro Should Know',
        required: true,
      },
      {
        key: 'items',
        label: 'Items (one per line, format: "Name — brief description")',
        type: 'textarea',
        placeholder:
          'Wireshark — packet capture and network analysis\nNmap — network scanner and port mapper\nBurp Suite Community — web app security testing',
        required: true,
        hint: 'List 3–6 items. The last item is the #1 winner.',
      },
      {
        key: 'domain',
        label: 'Domain / Context',
        type: 'text',
        placeholder: 'e.g. cybersecurity, Shopee tech accessories, home lab setup',
        required: true,
      },
      {
        key: 'ctaMessage',
        label: 'Call-to-Action',
        type: 'text',
        placeholder: 'e.g. Save this list! Follow for more',
        required: true,
      },
    ],
    buildScriptPrompt: (f) => `
You are a YouTube Shorts scriptwriter creating a Top-N list countdown video.

Title: ${f.listTitle}
Domain: ${f.domain}
Items (last = #1 winner):
${f.items}
CTA: ${f.ctaMessage}

Write a 45–55 second YouTube Shorts countdown script. Start with a teaser of what's at #1. Go through each item with energy. Save the best for last. End with CTA.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "title": "Short video title",
  "totalEstimatedDuration": 50,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "exactly what the narrator speaks — 15–35 words",
      "imagePrompt": "detailed visual description for AI image generation, ${IMAGE_STYLE}",
      "overlayText": "1–5 word text to show on screen (e.g. '#5' or 'Wireshark')"
    }
  ]
}

Scene structure: intro teaser → item N (lowest) → ... → item 1 (#1 winner) → CTA
`,
  },

  // ── 4. Problem → Solution ──────────────────────────────────────────────────
  {
    id: 'problem-solution',
    name: 'Problem → Solution',
    description: 'Frame a pain point and reveal the fix — great for IT troubleshooting and product recommendations.',
    category: 'general',
    emoji: '⚡',
    aspectRatio: '9:16',
    targetDurationSec: 50,
    fields: [
      {
        key: 'problem',
        label: 'The Problem',
        type: 'textarea',
        placeholder: 'e.g. Your home Wi-Fi drops every time someone streams — here\'s why and how to fix it.',
        required: true,
      },
      {
        key: 'solution',
        label: 'The Solution',
        type: 'textarea',
        placeholder: 'e.g. Enable band steering on your router + move to 5GHz + set QoS for streaming devices.',
        required: true,
      },
      {
        key: 'outcome',
        label: 'The Outcome / Result',
        type: 'text',
        placeholder: 'e.g. Zero drops. Smooth 4K streams. Everyone happy.',
        required: true,
      },
      {
        key: 'productOrTool',
        label: 'Product / Tool Used (optional)',
        type: 'text',
        placeholder: 'e.g. TP-Link Deco XE75 (Shopee affiliate link below)',
      },
      {
        key: 'ctaMessage',
        label: 'Call-to-Action',
        type: 'text',
        placeholder: 'e.g. Save this — you\'ll need it. Follow for more IT tips.',
        required: true,
      },
    ],
    buildScriptPrompt: (f) => `
You are a YouTube Shorts scriptwriter creating a problem/solution video.

Problem: ${f.problem}
Solution: ${f.solution}
Outcome: ${f.outcome}
${f.productOrTool ? `Product/Tool featured: ${f.productOrTool}` : ''}
CTA: ${f.ctaMessage}

Write a 45–55 second YouTube Shorts script (5–6 scenes). Hook with the pain point. Build empathy. Reveal the solution step by step. Show the outcome. End with CTA.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "title": "Short video title",
  "totalEstimatedDuration": 50,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "exactly what the narrator speaks — 20–40 words",
      "imagePrompt": "detailed visual description for AI image generation, ${IMAGE_STYLE}",
      "overlayText": "1–5 word text shown on screen (or empty string)"
    }
  ]
}
`,
  },
]

export function getTemplateById(id: string): VideoTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id)
}
