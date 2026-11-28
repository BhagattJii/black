import { registerPlugin } from "@capacitor/core"

export interface OrisUpdaterPlugin {
  install(options: { path: string }): Promise<{ started: boolean }>
  openUnknownSources(): Promise<{ opened: boolean }>
}

export const OrisUpdater = registerPlugin<OrisUpdaterPlugin>("OrisUpdater")
