# Oris

A free, open-source AI English-speaking voice companion for Indian beginners. No login, no cloud database — everything the app learns stays on the device.

Built from the **Oris Voice UI Design** screens in Stitch (4 screens × monochrome black/white).

## The four screens

1. **Quick Setup** — 30-second profile: name, daily life, comfort level, companion style, Hindi/English mix.
2. **Voice Studio** — flagship call screen with a tactile monochrome orb, live captions (English / Hinglish / both), helper pills and a real mic button.
3. **Mistake Notebook** — daily stats, "you said vs better way" cards with audio playback, and saved words.
4. **Memory & Settings** — editable memory chips, mix/speed sliders, correction strictness, dark/light mode, local backup/reset.

## Stack

- React 19 + TypeScript + Vite (PWA, one codebase for every device with a browser)
- Tailwind CSS v4 + shadcn/ui, with component sources from 21st.dev, Kibo UI, Cult UI, React Bits
- Animate UI for shadcn primitive motion, Libraries.dev `voice-glow` for the mic-reactive beam
- Local storage (LocalStorage) for profile, memory, mistakes and vocabulary
- Browser Speech Recognition + Speech Synthesis for the working voice loop

No backend is required to run the local companion. The reply engine in `src/lib/oris.ts` is a deterministic, offline-friendly demo companion (friendly Hinglish corrections, word meanings, memory capture). A free-tier AI API can be wired into the same function later without changing the UI.

## Run locally

```bash
npm install
npm run dev
```

Open the printed `localhost` URL. Microphone access needs `localhost` or HTTPS.

```bash
npm run build   # type-check + production build
```

## Data & privacy

All data lives in `localStorage` under `oris.v1`. Settings → Backup exports a JSON file; Restore imports it; Reset clears everything. Nothing is uploaded.

## Design source

Stitch project: https://stitch.google.com/projects/15108541578013195919

Open source — MIT.
