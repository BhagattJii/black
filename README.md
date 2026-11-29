# Vajrak

A free, open-source AI English-speaking voice companion for Indian beginners. No login, no cloud database — everything the app learns stays on the device.

Built from the **Oris Voice UI Design** screens in Stitch (4 screens × monochrome black/white).

## The four screens

1. **Quick Setup** — 30-second profile: name, daily life, comfort level, companion style, Hindi/English mix.
2. **Voice Studio** — flagship call screen with a tactile monochrome orb, live captions (English / Hinglish / both), helper pills and a real mic button.
3. **Mistake Notebook** — daily stats, "you said vs better way" cards with audio playback, and saved words.
4. **Memory & Settings** — editable memory chips, mix/speed sliders, correction strictness, dark/light mode, local backup/reset, app updates.

## Stack

- React 19 + TypeScript + Vite (PWA, one codebase for every device with a browser)
- Tailwind CSS v4 + shadcn/ui, with component sources from 21st.dev, Kibo UI, Cult UI, React Bits
- Animate UI for shadcn primitive motion, Libraries.dev `voice-glow` for the mic-reactive beam
- Capacitor 7 Android wrapper with a native update plugin
- Local storage for profile, memory, mistakes and vocabulary
- Browser Speech Recognition + Speech Synthesis for the working voice loop

No backend is required to run the local companion. The reply engine in `src/lib/oris.ts` is a deterministic, offline-friendly demo companion. A free-tier AI API can be wired into the same function later without changing the UI.

## Data & privacy

All data lives in `localStorage` under `vajrak.v1`-compatible storage (key kept as `oris.v1` for upgrade compatibility). Settings → Backup exports JSON; Restore imports it; Reset clears everything. Nothing is uploaded.

## Android APK

GitHub Actions (`.github/workflows/apk.yml`) builds a debug APK on every push to `main` and **automatically publishes the next patch release** with the APK attached.

- Install the latest APK: https://github.com/BhagattJii/vajrak/releases/latest/download/app-debug.apk
- Release page: https://github.com/BhagattJii/vajrak/releases/latest
- Local build: `npm run apk:sync && cd android && ./gradlew assembleDebug` (Android SDK + Java 21 required)

### Updates

- **UI / colour / name changes:** `public/brand.json` is fetched by the app at launch. Editing it and pushing to `main` updates installed apps **silently at next launch** — no install prompt.
- **Code / native changes:** every push publishes a new release APK. The installed app detects it and offers **Download & install**, then hands over to Android's installer. Android requires a confirmation tap and "install unknown apps" permission for sideloaded APKs; signing the APK does not remove that system prompt (only Play Store distribution does).
- Version embedded in each APK comes from the release tag (`VITE_APP_VERSION`).

## Run locally

```bash
npm install
npm run dev
npm run build       # type-check + production build
npm run test:smoke  # browser smoke test (needs dev server running)
```

Microphone access needs `localhost` or HTTPS.

## Design source

Stitch project: https://stitch.google.com/projects/15108541578013195919

Open source — MIT.
