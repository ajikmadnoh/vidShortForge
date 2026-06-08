# VidShortForge ↔ Frame Integration

## How it works today

Every generated video creates a `project.vsf` file (JSON) next to the MP4.
The **"Polish in Frame"** button in the result panel:

1. Checks if Frame is running locally at `http://localhost:3847`
2. If yes → opens `http://localhost:3847/import?vsf=/absolute/path/project.vsf`
3. If no  → opens `https://cursorfor.video` in the browser as a fallback

---

## The `.vsf` file format

```json
{
  "schema": {
    "version": "1.0",
    "generator": "VidShortForge",
    "generatedAt": "2026-06-08T12:00:00.000Z"
  },
  "meta": {
    "title": "5 Cybersecurity Tools Every IT Pro Needs",
    "language": "en",
    "templateId": "it-cybersec-edu",
    "templateName": "IT & Cybersecurity Short",
    "aspectRatio": "9:16",
    "totalDurationSec": 52.4
  },
  "assets": {
    "videoPath": "C:/Users/.../Videos/VidShortForge/video_en_2026-06-08.mp4",
    "srtPath":   "C:/Users/.../Videos/VidShortForge/video_en_2026-06-08.srt",
    "outputDirectory": "C:/Users/.../Videos/VidShortForge"
  },
  "scenes": [
    {
      "id": "scene_1",
      "order": 1,
      "narration": "Did you know most breaches start with a tool you already have access to?",
      "overlayText": "Most breaches",
      "imagePrompt": "dark cybersecurity aesthetic, warning alert screen, red neon tones...",
      "sceneImagePath": "C:/Users/AppData/Temp/vidshortforge/job_123/scene_0.jpg",
      "sceneAudioPath": "C:/Users/AppData/Temp/vidshortforge/job_123/scene_0.mp3",
      "cumulativeStartSec": 0,
      "audioDurationSec": 6.2
    }
  ],
  "agentContext": {
    "scriptTitle": "5 Cybersecurity Tools...",
    "language": "en",
    "totalScenes": 6,
    "ttsProvider": "edge-tts",
    "imageProvider": "pollinations",
    "formData": {
      "topic": "Top 5 free cybersecurity tools",
      "keyPoint1": "Nmap for network scanning",
      ...
    }
  }
}
```

---

## What Frame needs to implement

### 1. Import endpoint (local dev server)

```
GET http://localhost:3847/import?vsf=/absolute/path/to/project.vsf
```

Frame should:
- Read and parse the JSON file
- Load `assets.videoPath` as the base timeline track
- Build clips from `scenes[]` using `cumulativeStartSec` + `audioDurationSec` for in/out points
- Import `assets.srtPath` as a subtitle track (if present)
- Populate the **Frame Video Agent** chat context with `agentContext` so the AI knows:
  - What the video is about (`scriptTitle`, `language`)
  - Each scene's narration text (for re-dubbing suggestions, caption edits)
  - Which template and form data generated it

### 2. File association (optional, for drag-and-drop)

Register `.vsf` as a known MIME type / file extension in the Frame desktop app.
Double-clicking a `.vsf` file opens Frame and imports the project.

### 3. Re-generation hooks (future)

When Frame's AI suggests "regenerate scene 3 image with a different style", it can:
- Read `scenes[2].imagePrompt` as the starting point
- Call back to VidShortForge's local API (if running) to generate a new image
- Replace the clip in the timeline

### 4. Export handoff (future, round-trip)

After editing in Frame, export an updated `.vsf` back to VidShortForge so the
user can re-render with the edited timeline.

---

## Port / protocol

| Service | Port |
|---|---|
| Frame local dev | `3847` |
| VidShortForge (future local API) | `3848` |

VidShortForge checks `http://localhost:3847/health` before attempting to open Frame.
Frame should return `200 OK` from `/health` when it's ready.

---

## Status

| Feature | VidShortForge | Frame |
|---|---|---|
| Write `.vsf` project file | ✅ Done | — |
| "Polish in Frame" button | ✅ Done | — |
| Local server detection | ✅ Done | ❌ Needs: `/health` + `/import?vsf=` |
| Web fallback | ✅ Done | — |
| `.vsf` import timeline | — | ❌ Needs building |
| Video Agent context injection | — | ❌ Needs building |
| File association (.vsf) | — | ❌ Needs building |
