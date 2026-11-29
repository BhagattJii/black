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

## Android APK

GitHub Actions (`.github/workflows/apk.yml`) builds a debug APK on every push to `main` and **automatically publishes the next patch release** with the APK attached. No manual tagging needed.

- Install the latest APK: https://github.com/BhagattJii/oris/releases/latest/download/app-debug.apk
- Release page: https://github.com/BhagattJii/oris/releases/latest
- Local build: `npm run apk:sync && cd android && ./gradlew assembleDebug` (Android SDK + Java 21 required)

### Self-updating app

Install once — after that updates arrive inside the app:

- On launch (and via Settings → App updates) Oris checks the latest GitHub release.
- When a newer tag exists, the app shows the version and size. **Download & install** fetches the APK, shows progress, and hands it to Android's installer.
- A native Capacitor plugin (`OrisUpdaterPlugin`) exposes the install intent; `REQUEST_INSTALL_PACKAGES` and a FileProvider path are declared in the Android manifest. If Android asks, use **Allow install permission** to enable "install unknown apps" for Oris.
- The version embedded in each APK comes from the release tag (`VITE_APP_VERSION`), so no manual version edits are needed.
- Web/localhost previews show the update card but cannot install APKs.

The APK is a Capacitor wrapper around the same PWA — one codebase, no separate device code. Microphone permission is declared in the Android manifest.

## Design source

Stitch project: https://stitch.google.com/projects/15108541578013195919

Open source — MIT.
