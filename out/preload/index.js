"use strict";
const electron = require("electron");
const api = {
  // ── Settings ───────────────────────────────────────────────────────────────
  getSetting: (key) => electron.ipcRenderer.invoke("settings:get", key),
  setSetting: (key, value) => electron.ipcRenderer.invoke("settings:set", key, value),
  // ── Video generation ───────────────────────────────────────────────────────
  generateVideo: (req) => electron.ipcRenderer.invoke("generate:video", req),
  onGenerationStep: (cb) => {
    const handler = (_event, step) => cb(step);
    electron.ipcRenderer.on("generate:step", handler);
    return () => electron.ipcRenderer.removeListener("generate:step", handler);
  },
  // ── Utilities ──────────────────────────────────────────────────────────────
  selectOutputDirectory: () => electron.ipcRenderer.invoke("settings:selectOutputDir"),
  openVideoFile: (filePath) => electron.ipcRenderer.invoke("generate:openVideo", filePath),
  revealInExplorer: (filePath) => electron.ipcRenderer.invoke("generate:revealFile", filePath),
  // ── Frame integration ──────────────────────────────────────────────────────
  openInFrame: (vsfPath) => electron.ipcRenderer.invoke("frame:open", vsfPath),
  // ── Custom templates ───────────────────────────────────────────────────────
  listCustomTemplates: () => electron.ipcRenderer.invoke("templates:list"),
  saveCustomTemplate: (template) => electron.ipcRenderer.invoke("templates:save", template),
  deleteCustomTemplate: (id) => electron.ipcRenderer.invoke("templates:delete", id),
  generateTemplatePrompt: (name, description, category, fields, targetDurationSec) => electron.ipcRenderer.invoke("templates:generatePrompt", name, description, category, fields, targetDurationSec),
  installLibraryTemplate: (template) => electron.ipcRenderer.invoke("templates:installFromLibrary", template),
  // Logs
  getLogs: () => electron.ipcRenderer.invoke("logs:get"),
  clearLogs: () => electron.ipcRenderer.invoke("logs:clear")
};
electron.contextBridge.exposeInMainWorld("api", api);
