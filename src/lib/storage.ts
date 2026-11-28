export type Level = "zero" | "some" | "comfortable"
export type Companion = "friendly" | "patient" | "witty"
export type Theme = "dark" | "light"
export type Strictness = "gentle" | "balanced" | "strict"
export type CaptionMode = "both" | "english" | "hinglish"

export interface Profile {
  name: string
  dailyLife: string
  level: Level
  companion: Companion
}

export interface Settings {
  theme: Theme
  hindiRatio: number
  voiceSpeed: number
  strictness: Strictness
  captions: CaptionMode
}

export interface MemoryItem {
  id: string
  label: string
  value: string
}

export interface Mistake {
  id: string
  said: string
  better: string
  note: string
  date: string
}

export interface SavedWord {
  id: string
  word: string
  meaning: string
  date: string
}

export interface OrisData {
  profile: Profile | null
  settings: Settings
  memory: MemoryItem[]
  mistakes: Mistake[]
  words: SavedWord[]
}

const KEY = "oris.v1"

export const defaultSettings: Settings = {
  theme: "dark",
  hindiRatio: 70,
  voiceSpeed: 0.9,
  strictness: "gentle",
  captions: "both",
}

const initial: OrisData = {
  profile: null,
  settings: defaultSettings,
  memory: [],
  mistakes: [],
  words: [],
}

function read(): OrisData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return structuredClone(initial)
    const parsed = JSON.parse(raw) as Partial<OrisData>
    return {
      profile: parsed.profile ?? null,
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
      memory: parsed.memory ?? [],
      mistakes: parsed.mistakes ?? [],
      words: parsed.words ?? [],
    }
  } catch {
    return structuredClone(initial)
  }
}

function write(data: OrisData) {
  localStorage.setItem(KEY, JSON.stringify(data))
  window.dispatchEvent(new CustomEvent("oris:change"))
}

export const store = {
  get: read,
  update(fn: (data: OrisData) => OrisData) {
    const next = fn(read())
    write(next)
    return next
  },
  reset() {
    write(structuredClone(initial))
  },
  export() {
    return JSON.stringify(read(), null, 2)
  },
  import(json: string) {
    const parsed = JSON.parse(json) as OrisData
    if (!parsed || typeof parsed !== "object") throw new Error("Invalid backup")
    write({
      profile: parsed.profile ?? null,
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
      memory: parsed.memory ?? [],
      mistakes: parsed.mistakes ?? [],
      words: parsed.words ?? [],
    })
  },
}

export const uid = () => Math.random().toString(36).slice(2, 9)
export const today = () => new Date().toISOString().slice(0, 10)
