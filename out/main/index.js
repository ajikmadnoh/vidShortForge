"use strict";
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
const electron = require("electron");
const path = require("path");
const Store = require("electron-store");
const fs = require("fs");
const os = require("os");
const Anthropic = require("@anthropic-ai/sdk");
const OpenAI = require("openai");
const axios = require("axios");
const child_process = require("child_process");
const Ffmpeg = require("fluent-ffmpeg");
const ffmpegStatic = require("ffmpeg-static");
const is = {
  dev: !electron.app.isPackaged
};
const platform = {
  isWindows: process.platform === "win32",
  isMacOS: process.platform === "darwin",
  isLinux: process.platform === "linux"
};
const electronApp = {
  setAppUserModelId(id) {
    if (platform.isWindows)
      electron.app.setAppUserModelId(is.dev ? process.execPath : id);
  },
  setAutoLaunch(auto) {
    if (platform.isLinux)
      return false;
    const isOpenAtLogin = () => {
      return electron.app.getLoginItemSettings().openAtLogin;
    };
    if (isOpenAtLogin() !== auto) {
      electron.app.setLoginItemSettings({ openAtLogin: auto });
      return isOpenAtLogin() === auto;
    } else {
      return true;
    }
  },
  skipProxy() {
    return electron.session.defaultSession.setProxy({ mode: "direct" });
  }
};
const optimizer = {
  watchWindowShortcuts(window, shortcutOptions) {
    if (!window)
      return;
    const { webContents } = window;
    const { escToCloseWindow = false, zoom = false } = shortcutOptions || {};
    webContents.on("before-input-event", (event, input) => {
      if (input.type === "keyDown") {
        if (!is.dev) {
          if (input.code === "KeyR" && (input.control || input.meta))
            event.preventDefault();
          if (input.code === "KeyI" && (input.alt && input.meta || input.control && input.shift)) {
            event.preventDefault();
          }
        } else {
          if (input.code === "F12") {
            if (webContents.isDevToolsOpened()) {
              webContents.closeDevTools();
            } else {
              webContents.openDevTools({ mode: "undocked" });
              console.log("Open dev tool...");
            }
          }
        }
        if (escToCloseWindow) {
          if (input.code === "Escape" && input.key !== "Process") {
            window.close();
            event.preventDefault();
          }
        }
        if (!zoom) {
          if (input.code === "Minus" && (input.control || input.meta))
            event.preventDefault();
          if (input.code === "Equal" && input.shift && (input.control || input.meta))
            event.preventDefault();
        }
      }
    });
  },
  registerFramelessWindowIpc() {
    electron.ipcMain.on("win:invoke", (event, action) => {
      const win = electron.BrowserWindow.fromWebContents(event.sender);
      if (win) {
        if (action === "show") {
          win.show();
        } else if (action === "showInactive") {
          win.showInactive();
        } else if (action === "min") {
          win.minimize();
        } else if (action === "max") {
          const isMaximized = win.isMaximized();
          if (isMaximized) {
            win.unmaximize();
          } else {
            win.maximize();
          }
        } else if (action === "close") {
          win.close();
        }
      }
    });
  }
};
const LLM_PROVIDERS = [
  // ── PERMANENTLY FREE — highlighted first ──────────────────────────────────
  {
    id: "groq",
    name: "Groq ⚡ FREE",
    group: "Inference Provider",
    baseUrl: "https://api.groq.com/openai/v1",
    models: ["llama-3.3-70b-versatile", "qwen3-32b", "llama-3.1-8b-instant", "deepseek-r1-distill-70b", "kimi-k2-instruct"],
    openAiCompatible: true,
    docsUrl: "https://console.groq.com/keys",
    freeNotes: "Free forever · 14,400 req/day · Ultra-fast LPU inference"
  },
  {
    id: "openrouter-free",
    name: "OpenRouter Free Models",
    group: "Inference Provider",
    baseUrl: "https://openrouter.ai/api/v1",
    models: ["deepseek/deepseek-r1-0528:free", "deepseek/deepseek-chat-v3.1:free", "qwen/qwen3-235b-a22b:free", "meta-llama/llama-4-scout:free", "nvidia/nemotron-3-super-120b-a12b:free", "openai/gpt-oss-120b:free"],
    openAiCompatible: true,
    docsUrl: "https://openrouter.ai/keys",
    freeNotes: "Free (:free models) · 20 RPM · 50 req/day per model"
  },
  {
    id: "gemini",
    name: "Google Gemini FREE",
    group: "Provider API",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    models: ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.5-pro"],
    openAiCompatible: true,
    docsUrl: "https://aistudio.google.com/app/apikey",
    freeNotes: "Free tier · 250 req/day · Not available in EU/UK"
  },
  {
    id: "ovhcloud",
    name: "OVHcloud AI 🔓 No Key",
    group: "Inference Provider",
    baseUrl: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1",
    models: ["Meta-Llama-3_3-70B-Instruct", "DeepSeek-R1-Distill-Llama-70B", "Qwen3-32B", "Qwen3-Coder-30B-A3B-Instruct"],
    openAiCompatible: true,
    docsUrl: "https://endpoints.ai.cloud.ovh.net/",
    freeNotes: "FREE · No signup · No API key needed · 2 RPM per model",
    noKeyNeeded: true
  },
  {
    id: "llm7",
    name: "LLM7.io 🔓 No Key",
    group: "Inference Provider",
    baseUrl: "https://api.llm7.io/v1",
    models: ["deepseek-r1-0528", "deepseek-v3-0324", "gemini-2.5-flash-lite", "gpt-4o-mini", "mistral-small-3.1-24b"],
    openAiCompatible: true,
    docsUrl: "https://llm7.io",
    freeNotes: "FREE · No registration needed · 30 RPM",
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
    freeNotes: 'Free "Experiment" plan · ~1B tokens/month'
  },
  {
    id: "github-models",
    name: "GitHub Models FREE",
    group: "Inference Provider",
    baseUrl: "https://models.github.ai/inference",
    models: ["gpt-4.1", "gpt-4o", "gpt-4.1-mini", "Meta-Llama-3.3-70B-Instruct", "DeepSeek-R1", "Mistral-Small-3.1"],
    openAiCompatible: true,
    docsUrl: "https://github.com/marketplace/models",
    freeNotes: "Free for all GitHub users · 50 req/day on most models"
  },
  {
    id: "cerebras",
    name: "Cerebras FREE",
    group: "Inference Provider",
    baseUrl: "https://api.cerebras.ai/v1",
    models: ["llama-3.3-70b", "qwen-3-235b-a22b-instruct-2507", "qwen-3-32b"],
    openAiCompatible: true,
    docsUrl: "https://cloud.cerebras.ai/",
    freeNotes: "Free tier · 1M tokens/day · Ultra-fast"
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
    freeNotes: "Free · 10K neurons/day · Requires Cloudflare account"
  },
  {
    id: "siliconflow",
    name: "SiliconFlow FREE",
    group: "Inference Provider",
    baseUrl: "https://api.siliconflow.cn/v1",
    models: ["Qwen/Qwen3-8B", "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B"],
    openAiCompatible: true,
    docsUrl: "https://cloud.siliconflow.cn/account/ak",
    freeNotes: "Free permanently (3 models) · 30 RPM"
  },
  {
    id: "zhipu",
    name: "Z AI (Zhipu) FREE 🇨🇳",
    group: "Provider API",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    models: ["GLM-4.7-Flash", "GLM-4.5-Flash", "GLM-4.6V-Flash"],
    openAiCompatible: true,
    docsUrl: "https://open.bigmodel.cn/usercenter/apikeys",
    freeNotes: "Permanently free models · Good for Chinese content"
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
    name: "Ollama (Local) 🖥️ FREE",
    group: "Inference Provider",
    baseUrl: "http://localhost:11434/v1",
    models: ["llama3.3:70b", "qwen3:8b", "deepseek-r1:7b", "gemma3:27b"],
    openAiCompatible: true,
    docsUrl: "https://ollama.com",
    freeNotes: "Runs locally — 100% free, private, offline. Install Ollama first.",
    noKeyNeeded: true
  },
  {
    id: "lmstudio",
    name: "LM Studio (Local) 🖥️ FREE",
    group: "Inference Provider",
    baseUrl: "http://localhost:1234/v1",
    models: ["local-model"],
    openAiCompatible: true,
    docsUrl: "https://lmstudio.ai",
    freeNotes: "Runs locally via LM Studio server — free, private.",
    noKeyNeeded: true
  }
];
const DEFAULT_PROVIDER_ID = "groq";
function getProviderById(id) {
  return LLM_PROVIDERS.find((p) => p.id === id);
}
LLM_PROVIDERS.filter((p) => p.group === "Provider API");
LLM_PROVIDERS.filter((p) => p.group === "Inference Provider");
LLM_PROVIDERS.filter((p) => p.freeNotes);
const DEFAULT_IMAGE_PROVIDER_ID = "pollinations";
const DEFAULT_TTS_PROVIDER_ID = "edge-tts";
const store = new Store();
function registerSettingsIpc() {
  electron.ipcMain.handle("settings:get", (_event, key) => {
    return store.get(key) ?? null;
  });
  electron.ipcMain.handle("settings:set", (_event, key, value) => {
    store.set(key, value);
  });
  electron.ipcMain.handle("settings:selectOutputDir", async () => {
    const result = await electron.dialog.showOpenDialog({
      title: "Select Output Directory",
      properties: ["openDirectory", "createDirectory"]
    });
    return result.canceled ? null : result.filePaths[0];
  });
}
function getStoredSetting(key) {
  return store.get(key) ?? null;
}
function getProviderApiKey(providerId) {
  const raw = getStoredSetting("providerApiKeys");
  if (raw) {
    try {
      const keys = JSON.parse(raw);
      if (keys[providerId]) return keys[providerId];
    } catch {
    }
  }
  return null;
}
function getSelectedProvider() {
  return getStoredSetting("selectedProvider") ?? DEFAULT_PROVIDER_ID;
}
function getSelectedModel() {
  const stored = getStoredSetting("selectedModel");
  if (stored) return stored;
  return "llama-3.3-70b-versatile";
}
function getImageProvider() {
  return getStoredSetting("imageProvider") ?? DEFAULT_IMAGE_PROVIDER_ID;
}
function getTtsProvider() {
  return getStoredSetting("ttsProvider") ?? DEFAULT_TTS_PROVIDER_ID;
}
function getTtsVoice() {
  return getStoredSetting("ttsVoice") ?? "en-US-AndrewNeural";
}
const IMAGE_STYLE = "vertical 9:16 composition optimized for mobile, vibrant colors, high contrast text areas, modern social media aesthetic, no watermarks";
const TEMPLATES = [
  // ── 1. Shopee Affiliate Review ─────────────────────────────────────────────
  {
    id: "shopee-affiliate",
    name: "Shopee Affiliate Review",
    description: "Paste your Shopee product details — get a punchy 45–60s review Short with affiliate CTA.",
    category: "affiliate",
    emoji: "🛍️",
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
`
  },
  // ── 2. IT / Cybersecurity Educational Short ───────────────────────────────
  {
    id: "it-cybersec-edu",
    name: "IT & Cybersecurity Short",
    description: "Turn a concept — from VLAN configs to zero-trust architecture — into a crisp educational Short.",
    category: "education",
    emoji: "🔐",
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
        placeholder: "e.g. Never trust, always verify — even internal users",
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
`
  },
  // ── 3. Top-N List ─────────────────────────────────────────────────────────
  {
    id: "top-n-list",
    name: "Top-N List Short",
    description: "Classic countdown format — works for products, tools, tips, or concepts.",
    category: "general",
    emoji: "📋",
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
        label: 'Items (one per line, format: "Name — brief description")',
        type: "textarea",
        placeholder: "Wireshark — packet capture and network analysis\nNmap — network scanner and port mapper\nBurp Suite Community — web app security testing",
        required: true,
        hint: "List 3–6 items. The last item is the #1 winner."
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
`
  },
  // ── 4. Problem → Solution ──────────────────────────────────────────────────
  {
    id: "problem-solution",
    name: "Problem → Solution",
    description: "Frame a pain point and reveal the fix — great for IT troubleshooting and product recommendations.",
    category: "general",
    emoji: "⚡",
    aspectRatio: "9:16",
    targetDurationSec: 50,
    fields: [
      {
        key: "problem",
        label: "The Problem",
        type: "textarea",
        placeholder: "e.g. Your home Wi-Fi drops every time someone streams — here's why and how to fix it.",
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
        placeholder: "e.g. Save this — you'll need it. Follow for more IT tips.",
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
`
  }
];
function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id);
}
function buildPromptFromCustomTemplate(template, formData) {
  return template.scriptPromptTemplate.replace(
    /\{\{(\w+)\}\}/g,
    (_, key) => formData[key] ?? ""
  );
}
const LANGUAGES = [
  // ── English ──────────────────────────────────────────────────────────────
  {
    code: "en",
    name: "English",
    nativeName: "English",
    flag: "🇬🇧",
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
    flag: "🇲🇾",
    edgeTtsVoices: [
      { id: "ms-MY-OsmanNeural", label: "Osman (MY, Lelaki)", gender: "M" },
      { id: "ms-MY-YasminNeural", label: "Yasmin (MY, Perempuan)", gender: "F" }
    ],
    defaultVoice: "ms-MY-OsmanNeural",
    promptInstruction: `Write the script entirely in BAHASA MELAYU (Malaysian Malay / BM).

LANGUAGE RULES — strictly follow:
• Vocabulary: kereta (not mobil), hospital (not rumah sakit), telefon (not telepon), bas (not bus), kapal terbang (not pesawat), polis (not polisi), wang (not uang), mahu/nak (not mau), boleh (not bisa).
• Pronouns: saya (I), awak/anda (you polite), beliau (he/she formal), kita (we inclusive).
• Use Malaysian English loanwords where standard: "online", "handphone", "shopping".
• Tone: friendly, modern Malaysian — mix of formal BM and casual conversational register is acceptable for social media.
• Do NOT use Indonesian slang, Dutch loanwords, or Indonesian-specific expressions.`,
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
    flag: "🇮🇩",
    edgeTtsVoices: [
      { id: "id-ID-ArdiNeural", label: "Ardi (ID, Laki-laki)", gender: "M" },
      { id: "id-ID-GadisNeural", label: "Gadis (ID, Perempuan)", gender: "F" }
    ],
    defaultVoice: "id-ID-ArdiNeural",
    promptInstruction: `Write the script entirely in BAHASA INDONESIA (Indonesian / BI).

LANGUAGE RULES — strictly follow:
• Vocabulary: mobil (not kereta), rumah sakit (not hospital), telepon (not telefon), bus (not bas), pesawat (not kapal terbang), polisi (not polis), uang (not wang), mau/ingin (not mahu), bisa/bisa (alongside boleh).
• Pronouns: saya/aku (I — aku is informal), kamu/Anda (you — Anda is formal), dia/beliau (he/she), kita/kami (we).
• Use Indonesian Dutch-origin loanwords where common: "gratis" (free), "polisi", "kantor" (office).
• Tone: warm, relatable, modern Indonesian YouTube style — energetic and direct.
• Do NOT use Malaysian loanwords or BM-specific vocabulary.
• Common Indonesian discourse markers: "jadi" (so), "nah" (well), "lho/lah" (emphasis particles).`,
    scriptingNote: "CRITICAL: This is Bahasa Indonesia (BI / Indonesia), NOT Bahasa Melayu. Wrong vocabulary will confuse Indonesian viewers and signal the creator does not understand the market.",
    srtEncoding: "utf-8"
  },
  // ── Mandarin (Simplified Chinese) ────────────────────────────────────────
  {
    code: "zh-CN",
    name: "Mandarin (Simplified)",
    nativeName: "普通话 / 简体中文",
    flag: "🇨🇳",
    edgeTtsVoices: [
      { id: "zh-CN-XiaoxiaoNeural", label: "Xiaoxiao (CN, 女, 温暖)", gender: "F" },
      { id: "zh-CN-YunxiNeural", label: "Yunxi (CN, 男, 活泼)", gender: "M" },
      { id: "zh-CN-YunyangNeural", label: "Yunyang (CN, 男, 新闻播报)", gender: "M" },
      { id: "zh-CN-XiaohanNeural", label: "Xiaohan (CN, 女, 自然)", gender: "F" },
      { id: "zh-TW-HsiaoChenNeural", label: "HsiaoChen (TW, 女, 台湾腔)", gender: "F", accent: "Taiwan" }
    ],
    defaultVoice: "zh-CN-XiaoxiaoNeural",
    promptInstruction: `Write the script in simplified Mandarin Chinese (普通话/简体中文).

LANGUAGE RULES:
• Use natural, spoken Mandarin appropriate for short-form social media (抖音/YouTube Shorts 风格).
• Keep sentences short and punchy — long complex sentences are hard to follow in video.
• Use common spoken expressions: "你知道吗" (did you know), "接下来" (next), "总结一下" (to summarise).
• Avoid overly literary or formal register — conversational tone works best.
• Numbers: use Arabic numerals where natural (5个, 100元).`,
    srtEncoding: "utf-8-bom"
  },
  // ── Tamil ─────────────────────────────────────────────────────────────────
  {
    code: "ta-IN",
    name: "Tamil",
    nativeName: "தமிழ்",
    flag: "🇮🇳",
    edgeTtsVoices: [
      { id: "ta-IN-PallaviNeural", label: "Pallavi (IN, பெண்)", gender: "F" },
      { id: "ta-IN-ValluvarNeural", label: "Valluvar (IN, ஆண்)", gender: "M" },
      { id: "ta-SG-VenbaNeural", label: "Venba (SG, பெண்)", gender: "F", accent: "Singapore" },
      { id: "ta-MY-KaniNeural", label: "Kani (MY, பெண்)", gender: "F", accent: "Malaysia" }
    ],
    defaultVoice: "ta-IN-PallaviNeural",
    promptInstruction: `Write the script in Tamil (தமிழ்).

LANGUAGE RULES:
• Use clear, natural spoken Tamil appropriate for video content.
• Keep narration concise — Tamil text can be longer than English, so shorter sentences read better aloud.
• Use standard literary Tamil for formal segments, colloquial Chennai/Malaysian Tamil for casual segments depending on context.
• Common discourse markers: "அது என்னன்னா" (what that means is), "சரி" (okay), "இதை பாருங்க" (look at this).`,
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
⚠️  ${lang.scriptingNote}` : "",
    `=== END LANGUAGE REQUIREMENT ===`
  ].filter(Boolean);
  return lines.join("\n");
}
async function generateScript(promptText, providerId, apiKey, modelName, cloudflareAccountId) {
  const provider = getProviderById(providerId);
  if (!provider) throw new Error(`Unknown LLM provider: "${providerId}". Check Settings.`);
  const systemPrompt = `You are a professional short-form video scriptwriter.
You always respond with ONLY valid JSON — no markdown code blocks, no explanation text, just the raw JSON object.
The JSON must exactly match the VideoScript schema provided in the user message.`;
  let rawJson = "";
  if (providerId === "anthropic") {
    const client = new Anthropic({ apiKey });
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
    const client = new OpenAI({ apiKey, baseURL });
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
const VSF_FILENAME = "project.vsf";
const FRAME_LOCAL_PORT = 3847;
function buildFrameImportUrl(vsfPath) {
  const encoded = encodeURIComponent(vsfPath);
  return `http://localhost:${FRAME_LOCAL_PORT}/import?vsf=${encoded}`;
}
const FRAME_WEB_URL = "https://cursorfor.video";
function buildVSFProject(params) {
  const outputDirectory = path.dirname(params.videoPath);
  let cumulative = 0;
  const scenes = params.script.scenes.map((scene, i) => {
    const dur = params.audioDurations[i] ?? 5;
    const start = cumulative;
    cumulative += dur;
    return {
      id: scene.id,
      order: scene.order,
      narration: scene.narration,
      overlayText: scene.overlayText,
      imagePrompt: scene.imagePrompt,
      sceneImagePath: params.sceneImagePaths[i],
      sceneAudioPath: params.sceneAudioPaths[i],
      cumulativeStartSec: parseFloat(start.toFixed(3)),
      audioDurationSec: parseFloat(dur.toFixed(3))
    };
  });
  return {
    schema: {
      version: "1.0",
      generator: "VidShortForge",
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    meta: {
      title: params.script.title,
      language: params.language,
      templateId: params.templateId,
      templateName: params.templateName,
      aspectRatio: "9:16",
      totalDurationSec: parseFloat(cumulative.toFixed(3))
    },
    assets: {
      videoPath: params.videoPath,
      srtPath: params.srtPath,
      outputDirectory
    },
    scenes,
    agentContext: {
      scriptTitle: params.script.title,
      language: params.language,
      totalScenes: scenes.length,
      ttsProvider: params.ttsProvider,
      imageProvider: params.imageProvider,
      formData: params.formData
    }
  };
}
function writeVSFFile(project) {
  const vsfPath = path.join(project.assets.outputDirectory, VSF_FILENAME);
  fs.writeFileSync(vsfPath, JSON.stringify(project, null, 2), "utf-8");
  return vsfPath;
}
async function isFrameLocalRunning() {
  try {
    await axios.get(`http://localhost:${FRAME_LOCAL_PORT}/health`, { timeout: 1500 });
    return true;
  } catch {
    return false;
  }
}
async function launchFrame(vsfPath) {
  if (await isFrameLocalRunning()) {
    const url = buildFrameImportUrl(vsfPath);
    await electron.shell.openExternal(url);
    return { mode: "local", url };
  }
  await electron.shell.openExternal(FRAME_WEB_URL);
  return { mode: "web", url: FRAME_WEB_URL };
}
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
        fs.writeFileSync(outputPath, Buffer.concat(chunks));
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
  fs.writeFileSync(tmpTxt, text, "utf-8");
  await new Promise((resolve, reject) => {
    child_process.execFile(
      "python3",
      ["-m", "edge_tts", "--voice", voice, "--file", tmpTxt, "--write-media", outputPath],
      { timeout: 3e4 },
      (err) => {
        try {
          fs.unlinkSync(tmpTxt);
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
  const client = new OpenAI({ apiKey });
  const validVoices = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"];
  const safeVoice = validVoices.includes(voice) ? voice : "nova";
  const response = await client.audio.speech.create({
    model: "tts-1",
    voice: safeVoice,
    input: text,
    response_format: "mp3",
    speed: 1.05
  });
  fs.writeFileSync(outputPath, Buffer.from(await response.arrayBuffer()));
}
async function synthesizeElevenLabs(text, outputPath, voiceId, apiKey) {
  const response = await axios.post(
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
  fs.writeFileSync(outputPath, Buffer.from(response.data));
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
  fs.writeFileSync(outputPath, silence);
}
function getApp() {
  return require("electron").app;
}
const MAX_ENTRIES = 500;
const entries = [];
function logDir() {
  try {
    const d = path.join(getApp().getPath("userData"), "logs");
    fs.mkdirSync(d, { recursive: true });
    return d;
  } catch {
    const d = path.join(require("os").tmpdir(), "vsf-logs");
    fs.mkdirSync(d, { recursive: true });
    return d;
  }
}
function todayFile() {
  const date = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  return path.join(logDir(), `vsf-${date}.log`);
}
function write(entry) {
  entries.push(entry);
  if (entries.length > MAX_ENTRIES) entries.shift();
  try {
    fs.appendFileSync(todayFile(), JSON.stringify(entry) + "\n", "utf-8");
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
    entry.message = `${message} — HTTP ${status ?? "no-response"}`;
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
      entry.meta.diagnosis = "Payment Required — check API credits or switch to a free provider (Pollinations / Edge-TTS / Groq)";
    } else if (status === 401) {
      entry.meta.diagnosis = "Unauthorized — API key is missing, wrong, or revoked";
    } else if (status === 429) {
      entry.meta.diagnosis = "Rate limited — too many requests, wait a moment or switch provider";
    } else if (status === 403) {
      entry.meta.diagnosis = "Forbidden — API key may not have permission for this endpoint";
    }
  } else if (err instanceof Error) {
    entry.detail = err.stack ?? err.message;
    entry.meta = { ...meta, errorMessage: err.message };
  } else {
    entry.detail = String(err);
  }
  write(entry);
}
function getRecentLogs(limit = 200) {
  return entries.slice(-limit);
}
function clearLogs() {
  entries.length = 0;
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
function pruneOldLogs() {
  try {
    const dir = logDir();
    const files = fs.readdirSync(dir).filter((f) => f.startsWith("vsf-") && f.endsWith(".log"));
    const cutoff = new Date(Date.now() - 3 * 24 * 60 * 60 * 1e3).toISOString().slice(0, 10);
    files.filter((f) => f.slice(4, 14) < cutoff).forEach((f) => {
      try {
        fs.unlinkSync(path.join(dir, f));
      } catch {
      }
    });
  } catch {
  }
}
const TAG = "image";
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
      hint = " → Pollinations queue full (free tier: 1 concurrent request per IP). The app will retry automatically.";
    } else if (status === 402) {
      hint = " → Payment required: check API credits.";
    } else if (status === 401) {
      hint = " → Invalid or missing API key.";
    } else if (status === 429) {
      hint = " → Rate limited. Wait a moment.";
    } else if (status === 403) {
      hint = " → API key lacks permission for this endpoint.";
    }
    return new Error(
      `[${provider}] HTTP ${status} from ${url}${hint}` + (body ? `
API response: ${body}` : "")
    );
  }
  return err instanceof Error ? err : new Error(String(err));
}
const POLLINATIONS_MAX_RETRIES = 20;
const POLLINATIONS_BASE_DELAY = 8e3;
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
      const response = await axios.get(fullUrl, {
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
        warn(TAG, `Retrying in ${Math.round(delay / 1e3)}s…`);
        await sleep(delay);
        continue;
      }
      fs.writeFileSync(outputPath, Buffer.from(response.data));
      info(TAG, `Pollinations OK (attempt ${attempt}) — ${response.data.length} bytes`);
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
  if (!apiKey) throw new Error("[openai-dalle3] No OpenAI API key. Settings → Image Generation.");
  info(TAG, "DALL-E 3 request");
  try {
    const client = new OpenAI({ apiKey });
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
    const img = await axios.get(imageUrl, { responseType: "arraybuffer", timeout: 6e4 });
    fs.writeFileSync(outputPath, Buffer.from(img.data));
    info(TAG, "DALL-E 3 OK");
  } catch (err) {
    logError(TAG, "DALL-E 3 failed", err);
    if (err.isAxiosError) throw extractAxiosError(err, "openai-dalle3", "https://api.openai.com/v1/images/generations");
    throw err;
  }
}
async function generateFalFlux(prompt, outputPath, apiKey, modelPath) {
  if (!apiKey) throw new Error(`[fal.ai] No fal.ai API key. Settings → Image Generation.`);
  info(TAG, `fal.ai ${modelPath} request`);
  const queueUrl = `https://queue.fal.run/${modelPath}`;
  try {
    const submit = await axios.post(
      queueUrl,
      { prompt, image_size: { width: 608, height: 1080 }, num_inference_steps: modelPath.includes("schnell") ? 4 : 28, num_images: 1, enable_safety_checker: true },
      { headers: { Authorization: `Key ${apiKey}`, "Content-Type": "application/json" } }
    );
    const requestId = submit.data.request_id;
    const statusBase = `https://queue.fal.run/${modelPath}/requests/${requestId}`;
    for (let i = 0; i < 60; i++) {
      await sleep(2e3);
      const s = await axios.get(`${statusBase}/status`, { headers: { Authorization: `Key ${apiKey}` } });
      if (s.data.status === "COMPLETED") break;
      if (s.data.status === "FAILED") throw new Error(`fal.ai job failed: ${JSON.stringify(s.data)}`);
    }
    const result = await axios.get(statusBase, { headers: { Authorization: `Key ${apiKey}` } });
    const imageUrl = result.data.images?.[0]?.url;
    if (!imageUrl) throw new Error("fal.ai returned no image URL");
    const img = await axios.get(imageUrl, { responseType: "arraybuffer", timeout: 6e4 });
    fs.writeFileSync(outputPath, Buffer.from(img.data));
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
    const response = await axios.post(
      url,
      { prompt, num_steps: 4 },
      { headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, responseType: "arraybuffer" }
    );
    fs.writeFileSync(outputPath, Buffer.from(response.data));
    info(TAG, "Cloudflare AI OK");
  } catch (err) {
    logError(TAG, "Cloudflare AI failed", err);
    throw extractAxiosError(err, "cloudflare-ai", url);
  }
}
async function generateImage(imagePrompt, outputPath, provider, openAiKey, falApiKey, cloudflareApiKey, cloudflareAccountId) {
  const prompt = wrapPrompt(imagePrompt);
  info(TAG, `generateImage — provider: ${provider}`, { promptLen: imagePrompt.length });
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
if (ffmpegStatic) {
  Ffmpeg.setFfmpegPath(ffmpegStatic);
}
const OUTPUT_WIDTH = 1080;
const OUTPUT_HEIGHT = 1920;
async function assembleVideo(scenes, outputPath, onProgress) {
  const tmpDir = path.join(os.tmpdir(), "vidshortforge", `job_${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  try {
    const clipPaths = [];
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      const clipPath = path.join(tmpDir, `clip_${i}.mp4`);
      await renderSceneClip(scene, clipPath);
      clipPaths.push(clipPath);
      onProgress?.((i + 1) / scenes.length * 90);
    }
    await concatenateClips(clipPaths, outputPath, tmpDir);
    onProgress?.(100);
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
    }
  }
}
function renderSceneClip(scene, clipPath) {
  return new Promise((resolve, reject) => {
    const scaleFilter = `scale=${OUTPUT_WIDTH}:${OUTPUT_HEIGHT}:force_original_aspect_ratio=increase,crop=${OUTPUT_WIDTH}:${OUTPUT_HEIGHT},setsar=1`;
    const overlayFilter = scene.overlayText ? `,drawtext=text='${escapeDrawtext(scene.overlayText)}':fontcolor=white:fontsize=52:box=1:boxcolor=black@0.55:boxborderw=14:x=(w-text_w)/2:y=h-250:line_spacing=8:borderw=2:bordercolor=black@0.8` : "";
    Ffmpeg().input(scene.imagePath).inputOptions(["-loop", "1"]).input(scene.audioPath).videoFilter(scaleFilter + overlayFilter).outputOptions([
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
    const fileListPath = path.join(tmpDir, "filelist.txt");
    const fileListContent = clipPaths.map((p) => `file '${p.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`).join("\n");
    fs.writeFileSync(fileListPath, fileListContent);
    Ffmpeg().input(fileListPath).inputOptions(["-f", "concat", "-safe", "0"]).outputOptions(["-c copy", "-movflags +faststart"]).output(outputPath).on("end", () => resolve()).on("error", (err) => reject(new Error(`FFmpeg concat error: ${err.message}`))).run();
  });
}
function escapeDrawtext(text) {
  return text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/:/g, "\\:").replace(/\[/g, "\\[").replace(/\]/g, "\\]").replace(/\n/g, " ").slice(0, 80);
}
function getAudioDuration(audioPath) {
  return new Promise((resolve) => {
    Ffmpeg.ffprobe(audioPath, (err, metadata) => {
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
  fs.writeFileSync(srtPath, content, "utf-8");
  return srtPath;
}
function buildASSHeader() {
  return `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
Collisions: Normal

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,52,&H00FFFFFF,&H000000FF,&H00000000,&HAA000000,-1,0,0,0,100,100,0,0,1,3,1,2,30,30,160,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
}
function toASSTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.round(seconds % 1 * 100);
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}
function buildASSFile(scenes, audioDurations, tmpDir) {
  let ass = buildASSHeader();
  let t = 0;
  scenes.forEach((scene, i) => {
    const duration = audioDurations[i] ?? 5;
    const start = t;
    const end = t + duration - 0.1;
    t += duration;
    const text = scene.narration.replace(/\{/g, "\\{").replace(/\}/g, "\\}").replace(/\n/g, "\\N");
    ass += `Dialogue: 0,${toASSTime(start)},${toASSTime(end)},Default,,0,0,0,,${text}
`;
  });
  const assPath = path.join(tmpDir, "subtitles.ass");
  fs.writeFileSync(assPath, ass, "utf-8");
  return assPath;
}
async function burnSubtitles(inputVideoPath, outputVideoPath, scenes, audioDurations, tmpDir) {
  const assPath = buildASSFile(scenes, audioDurations, tmpDir);
  const escapedPath = assPath.replace(/\\/g, "/").replace(/:/g, "\\:");
  return new Promise((resolve, reject) => {
    Ffmpeg(inputVideoPath).videoFilters(`ass='${escapedPath}'`).outputOptions(["-c:a copy"]).output(outputVideoPath).on("end", () => resolve()).on("error", (err) => reject(new Error(`Subtitle burn failed: ${err.message}`))).run();
  });
}
function getCustomTemplate(id) {
  try {
    const p = path.join(electron.app.getPath("userData"), "custom-templates.json");
    if (!fs.existsSync(p)) return null;
    const all = JSON.parse(fs.readFileSync(p, "utf-8"));
    return all.find((t) => t.id === id) ?? null;
  } catch {
    return null;
  }
}
function emitStep(win, step) {
  win?.webContents.send("generate:step", step);
}
function registerGenerateIpc() {
  electron.ipcMain.handle("generate:video", async (event, req) => {
    const win = electron.BrowserWindow.fromWebContents(event.sender);
    const step = (id, status, label, detail, error) => emitStep(win, { id, status, label, detail, error });
    try {
      const llmProvider = getSelectedProvider();
      const llmModel = getSelectedModel();
      const llmApiKey = getProviderApiKey(llmProvider) ?? "";
      const cloudflareId = getStoredSetting("cloudflareAccountId") ?? void 0;
      const imageProvider = getImageProvider();
      const openAiKey = getProviderApiKey("openai") ?? "";
      const falApiKey = getStoredSetting("falApiKey") ?? "";
      const cfImageKey = getStoredSetting("cloudflareImageApiKey") ?? "";
      const ttsProvider = getTtsProvider();
      const ttsVoice = getTtsVoice();
      const ttsKey = ttsProvider === "elevenlabs" ? getStoredSetting("elevenLabsApiKey") ?? "" : ttsProvider === "openai-tts" ? openAiKey : "";
      const language = getStoredSetting("language") ?? "en";
      const subtitleMode = getStoredSetting("subtitleMode") ?? "srt";
      const outputDir = getStoredSetting("outputDirectory")?.trim() || path.join(electron.app.getPath("videos"), "VidShortForge");
      fs.mkdirSync(outputDir, { recursive: true });
      const jobDir = path.join(os.tmpdir(), "vidshortforge", `job_${Date.now()}`);
      fs.mkdirSync(jobDir, { recursive: true });
      const noKeyProviders = ["ovhcloud", "llm7", "ollama-local", "lmstudio"];
      if (!noKeyProviders.includes(llmProvider) && !llmApiKey) {
        return { success: false, error: "No LLM API key configured. Open Settings → LLM → enter your API key." };
      }
      if (imageProvider === "openai-dalle3" && !openAiKey) {
        return { success: false, error: "DALL-E 3 requires an OpenAI API key. Go to Settings → Image Generation → enter your OpenAI key, or switch to Pollinations (free, no key)." };
      }
      if ((imageProvider === "fal-flux-schnell" || imageProvider === "fal-flux-pro") && !falApiKey) {
        return { success: false, error: "fal.ai Flux requires a fal.ai API key. Go to Settings → Image Generation → enter your fal.ai key, or switch to Pollinations (free, no key)." };
      }
      if (imageProvider === "cloudflare-ai" && (!cfImageKey || !cloudflareId)) {
        return { success: false, error: "Cloudflare AI Images requires a Cloudflare API token and Account ID. Go to Settings → Image Generation, or switch to Pollinations (free, no key)." };
      }
      if (ttsProvider === "openai-tts" && !openAiKey) {
        return { success: false, error: "OpenAI TTS requires an OpenAI API key. Go to Settings → TTS, or switch to Edge-TTS (free, no key)." };
      }
      if (ttsProvider === "elevenlabs" && !ttsKey) {
        return { success: false, error: "ElevenLabs requires an API key. Go to Settings → TTS → enter your ElevenLabs key, or switch to Edge-TTS (free)." };
      }
      const builtIn = getTemplateById(req.templateId);
      const custom = builtIn ? null : getCustomTemplate(req.templateId);
      if (!builtIn && !custom) {
        return { success: false, error: `Unknown template: "${req.templateId}"` };
      }
      const template = builtIn ?? {
        buildScriptPrompt: (formData) => buildPromptFromCustomTemplate(
          custom,
          formData
        )
      };
      step("script", "active", "Generating script…", language !== "en" ? `Language: ${getLanguage(language).nativeName}` : void 0);
      const basePrompt = template.buildScriptPrompt(req.formData);
      const languageBlock = buildLanguageInstruction(language);
      const fullPrompt = `${languageBlock}

${basePrompt}`;
      let script;
      try {
        script = await generateScript(fullPrompt, llmProvider, llmApiKey, llmModel, cloudflareId);
      } catch (err) {
        step("script", "error", "Script generation failed", void 0, String(err));
        return { success: false, error: `Script failed: ${err}` };
      }
      step("script", "done", "Script ready", `${script.scenes.length} scenes · ${getLanguage(language).name}`);
      step("images", "active", "Generating scene images…", `0 / ${script.scenes.length}`);
      const imageDelay = imageProvider === "pollinations" ? 3e3 : 0;
      const imagePaths = [];
      for (let i = 0; i < script.scenes.length; i++) {
        if (imageDelay > 0 && i > 0) await new Promise((r) => setTimeout(r, imageDelay));
        step("images", "active", "Generating scene images…", `${i + 1} / ${script.scenes.length}`);
        const imgPath = path.join(jobDir, `scene_${i}.jpg`);
        try {
          await generateImage(
            script.scenes[i].imagePrompt,
            imgPath,
            imageProvider,
            openAiKey,
            falApiKey,
            cfImageKey,
            cloudflareId
          );
          imagePaths.push(imgPath);
        } catch (err) {
          step("images", "error", "Image generation failed", `Scene ${i + 1}`, String(err));
          return { success: false, error: `Image failed at scene ${i + 1}: ${err}` };
        }
      }
      step("images", "done", "Images ready", `${script.scenes.length} scenes`);
      step("audio", "active", "Generating voiceover…", `0 / ${script.scenes.length}`);
      const audioPaths = [];
      const audioDurations = [];
      const effectiveVoice = ttsProvider === "elevenlabs" ? getStoredSetting("elevenLabsVoiceId") ?? ttsVoice : ttsVoice;
      for (let i = 0; i < script.scenes.length; i++) {
        step("audio", "active", "Generating voiceover…", `${i + 1} / ${script.scenes.length}`);
        const audioPath = path.join(jobDir, `scene_${i}.mp3`);
        try {
          await synthesizeSpeech(
            script.scenes[i].narration,
            audioPath,
            ttsProvider,
            effectiveVoice,
            ttsKey
          );
          const dur = await getAudioDuration(audioPath);
          audioDurations.push(dur);
          audioPaths.push(audioPath);
        } catch (err) {
          step("audio", "error", "TTS failed", `Scene ${i + 1}`, String(err));
          return { success: false, error: `TTS failed at scene ${i + 1}: ${err}` };
        }
      }
      step("audio", "done", "Voiceover ready", `${script.scenes.length} clips`);
      let srtPath;
      if (subtitleMode === "none") {
        step("subtitles", "skipped", "Subtitles skipped");
      } else {
        step("subtitles", "active", "Generating subtitles…");
        try {
          const langObj = getLanguage(language);
          const srtContent = buildSRT(script.scenes, audioDurations);
          const tmpVideoPath = path.join(jobDir, "raw.mp4");
          const safeTitle2 = (script.title || "video").replace(/[^a-zA-Z0-9 \-_一-鿿؀-ۿ஀-௿]/g, "").replace(/\s+/g, "_").slice(0, 60);
          const timestamp2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
          const outputFile = `${safeTitle2}_${language}_${timestamp2}.mp4`;
          const outputPath2 = path.join(outputDir, outputFile);
          step("assembly", "active", "Assembling video…");
          const sceneAssets2 = script.scenes.map((s, i) => ({
            imagePath: imagePaths[i],
            audioPath: audioPaths[i],
            overlayText: s.overlayText || void 0
          }));
          await assembleVideo(sceneAssets2, tmpVideoPath);
          step("assembly", "done", "Base video assembled");
          if (subtitleMode === "srt") {
            srtPath = writeSRTFile(srtContent, outputPath2, langObj.srtEncoding);
            fs.copyFileSync(tmpVideoPath, outputPath2);
            step("subtitles", "done", "SRT subtitle file saved", path.basename(srtPath));
          } else if (subtitleMode === "burned") {
            await burnSubtitles(tmpVideoPath, outputPath2, script.scenes, audioDurations, jobDir);
            srtPath = writeSRTFile(srtContent, outputPath2, langObj.srtEncoding);
            step("subtitles", "done", "Subtitles burned into video");
          }
          const vsfProject = buildVSFProject({
            script,
            videoPath: outputPath2,
            srtPath,
            language,
            templateId: req.templateId,
            templateName: req.templateId,
            ttsProvider,
            imageProvider,
            formData: req.formData,
            sceneImagePaths: imagePaths,
            sceneAudioPaths: audioPaths,
            audioDurations
          });
          const vsfPath = writeVSFFile(vsfProject);
          step("complete", "done", "Done!", outputPath2);
          try {
            fs.rmSync(jobDir, { recursive: true, force: true });
          } catch {
          }
          return { success: true, videoPath: outputPath2, srtPath, vsfPath, script };
        } catch (err) {
          step("subtitles", "error", "Subtitle step failed", void 0, String(err));
          return { success: false, error: `Subtitle failed: ${err}` };
        }
      }
      step("assembly", "active", "Assembling video…");
      const safeTitle = (script.title || "video").replace(/[^a-zA-Z0-9 \-_一-鿿]/g, "").replace(/\s+/g, "_").slice(0, 60);
      const timestamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      const outputPath = path.join(outputDir, `${safeTitle}_${language}_${timestamp}.mp4`);
      const sceneAssets = script.scenes.map((s, i) => ({
        imagePath: imagePaths[i],
        audioPath: audioPaths[i],
        overlayText: s.overlayText || void 0
      }));
      try {
        await assembleVideo(sceneAssets, outputPath, (pct) => {
          step("assembly", "active", "Assembling video…", `${Math.round(pct)}%`);
        });
      } catch (err) {
        step("assembly", "error", "Assembly failed", void 0, String(err));
        return { success: false, error: `Assembly failed: ${err}` };
      }
      step("assembly", "done", "Video ready!");
      const vsfProject2 = buildVSFProject({
        script,
        videoPath: outputPath,
        srtPath: void 0,
        language,
        templateId: req.templateId,
        templateName: req.templateId,
        ttsProvider,
        imageProvider,
        formData: req.formData,
        sceneImagePaths: imagePaths,
        sceneAudioPaths: audioPaths,
        audioDurations
      });
      const vsfPath2 = writeVSFFile(vsfProject2);
      step("complete", "done", "Done!", outputPath);
      try {
        fs.rmSync(jobDir, { recursive: true, force: true });
      } catch {
      }
      return { success: true, videoPath: outputPath, vsfPath: vsfPath2, script };
    } catch (err) {
      return { success: false, error: `Unexpected error: ${err}` };
    }
  });
  electron.ipcMain.handle("generate:openVideo", async (_event, p) => electron.shell.openPath(p));
  electron.ipcMain.handle("generate:revealFile", async (_event, p) => electron.shell.showItemInFolder(p));
  electron.ipcMain.handle("frame:open", async (_event, vsfPath) => launchFrame(vsfPath));
}
function getStorePath() {
  return path.join(electron.app.getPath("userData"), "custom-templates.json");
}
function readTemplates() {
  const p = getStorePath();
  if (!fs.existsSync(p)) return [];
  try {
    return JSON.parse(fs.readFileSync(p, "utf-8"));
  } catch {
    return [];
  }
}
function writeTemplates(templates) {
  fs.writeFileSync(getStorePath(), JSON.stringify(templates, null, 2), "utf-8");
}
function generateId() {
  return `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
const VIDEO_SCRIPT_SCHEMA = `{
  "title": "Short video title",
  "totalEstimatedDuration": 55,
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "text spoken by TTS narrator — 20–40 words, punchy and engaging",
      "imagePrompt": "detailed description for AI image generation, vertical 9:16 composition, vibrant social media aesthetic",
      "overlayText": "1–5 word text shown on screen, or empty string"
    }
  ]
}`;
async function generatePromptWithAI(templateName, templateDescription, category, fields, targetDurationSec) {
  const providerId = getSelectedProvider();
  const model = getSelectedModel();
  const apiKey = getProviderApiKey(providerId) ?? "";
  const provider = getProviderById(providerId);
  if (!apiKey || !provider) {
    throw new Error("No LLM API key configured. Please open Settings first.");
  }
  const fieldDescriptions = fields.map((f) => `  - {{${f.key}}} → "${f.label}" (${f.type}${f.required ? ", required" : ""})`).join("\n");
  const systemPrompt = `You are an expert YouTube Shorts scriptwriter helping users create video template prompts.
You write concise, effective LLM prompts that produce engaging short-form video scripts.
Return ONLY the raw prompt string — no JSON wrapper, no markdown, no explanation.`;
  const userMessage = `Create a script prompt template for this video template:

Name: ${templateName}
Description: ${templateDescription}
Category: ${category}
Target duration: ~${targetDurationSec} seconds
Fields available (use these as {{placeholder}} variables):
${fieldDescriptions}

The prompt template must:
1. Use {{fieldKey}} placeholders for all form fields above
2. Specify a ${targetDurationSec}-second YouTube Shorts video (5–7 scenes)
3. Instruct the LLM to return ONLY valid JSON matching this exact schema:
${VIDEO_SCRIPT_SCHEMA}

4. Give clear scene structure guidance appropriate for the "${category}" category
5. Include "vertical 9:16 composition for mobile" in the image prompt guidance
6. End the prompt with: "Return ONLY the JSON object. No markdown, no explanation."

Write the complete prompt template now:`;
  if (providerId === "anthropic") {
    const client2 = new Anthropic({ apiKey });
    const msg = await client2.messages.create({
      model,
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }]
    });
    return msg.content[0].text.trim();
  }
  let baseURL = provider.baseUrl;
  if (provider.requiresAccountId) {
    const cfId = getStoredSetting("cloudflareAccountId") ?? "";
    baseURL = baseURL.replace("{account_id}", cfId);
  }
  const client = new OpenAI({ apiKey, baseURL });
  const completion = await client.chat.completions.create({
    model,
    max_tokens: 1500,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage }
    ]
  });
  return (completion.choices[0]?.message?.content ?? "").trim();
}
function registerTemplatesIpc() {
  electron.ipcMain.handle("templates:list", () => {
    return readTemplates();
  });
  electron.ipcMain.handle("templates:save", (_event, template) => {
    const templates = readTemplates();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    if (template.id) {
      const idx = templates.findIndex((t) => t.id === template.id);
      if (idx >= 0) {
        templates[idx] = { ...templates[idx], ...template };
        writeTemplates(templates);
        return templates[idx];
      }
    }
    const newTemplate = {
      id: generateId(),
      name: template.name ?? "Untitled Template",
      description: template.description ?? "",
      category: template.category ?? "custom",
      emoji: template.emoji ?? "🎬",
      aspectRatio: "9:16",
      targetDurationSec: template.targetDurationSec ?? 55,
      fields: template.fields ?? [],
      scriptPromptTemplate: template.scriptPromptTemplate ?? "",
      createdAt: now,
      source: template.source ?? "user",
      libraryId: template.libraryId
    };
    templates.push(newTemplate);
    writeTemplates(templates);
    return newTemplate;
  });
  electron.ipcMain.handle("templates:delete", (_event, id) => {
    const templates = readTemplates().filter((t) => t.id !== id);
    writeTemplates(templates);
  });
  electron.ipcMain.handle(
    "templates:generatePrompt",
    async (_event, name, description, category, fields, targetDurationSec) => {
      try {
        const prompt = await generatePromptWithAI(
          name,
          description,
          category,
          fields,
          targetDurationSec
        );
        return { prompt };
      } catch (err) {
        return { error: String(err) };
      }
    }
  );
  electron.ipcMain.handle(
    "templates:installFromLibrary",
    (_event, libraryTemplate) => {
      const templates = readTemplates();
      const existing = templates.findIndex((t) => t.libraryId === libraryTemplate.libraryId);
      if (existing >= 0) return templates[existing];
      const toInstall = {
        ...libraryTemplate,
        id: generateId(),
        source: "library",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      templates.push(toInstall);
      writeTemplates(templates);
      return toInstall;
    }
  );
}
function registerLogsIpc() {
  electron.ipcMain.handle("logs:get", () => getRecentLogs(300));
  electron.ipcMain.handle("logs:clear", () => {
    clearLogs();
  });
}
function createWindow() {
  const win = new electron.BrowserWindow({
    width: 1100,
    height: 820,
    minWidth: 900,
    minHeight: 700,
    show: false,
    backgroundColor: "#09090c",
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.on("ready-to-show", () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => {
    electron.shell.openExternal(url);
    return { action: "deny" };
  });
  if (is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    win.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    win.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
  return win;
}
electron.app.whenReady().then(() => {
  electronApp.setAppUserModelId("com.vidshortforge");
  electron.app.on("browser-window-created", (_, window) => {
    optimizer.watchWindowShortcuts(window);
  });
  pruneOldLogs();
  info("app", `VidShortForge started — userData: ${electron.app.getPath("userData")}`);
  registerSettingsIpc();
  registerGenerateIpc();
  registerTemplatesIpc();
  registerLogsIpc();
  createWindow();
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") electron.app.quit();
});
