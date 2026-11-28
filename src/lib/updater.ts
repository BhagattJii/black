import { Capacitor } from "@capacitor/core"
import { Directory, Filesystem } from "@capacitor/filesystem"
import { OrisUpdater } from "@/plugins/oris-updater"
import { APP_VERSION, LATEST_RELEASE_API } from "./version"

export interface UpdateInfo {
  version: string
  url: string
  size: number
  notes: string
}

const clean = (value: string) => value.replace(/^v/i, "").trim()

function isNewer(remote: string, current: string) {
  const a = clean(remote).split(/[.\-]/).map((part) => parseInt(part, 10) || 0)
  const b = clean(current).split(/[.\-]/).map((part) => parseInt(part, 10) || 0)
  const length = Math.max(a.length, b.length)
  for (let i = 0; i < length; i++) {
    if ((a[i] ?? 0) > (b[i] ?? 0)) return true
    if ((a[i] ?? 0) < (b[i] ?? 0)) return false
  }
  return false
}

export async function checkForUpdate(): Promise<UpdateInfo | null> {
  try {
    const response = await fetch(LATEST_RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
    })
    if (!response.ok) return null
    const release = await response.json()
    const version = clean(release.tag_name ?? "")
    if (!version || !isNewer(version, APP_VERSION)) return null
    const asset = (release.assets ?? []).find((item: { name: string }) => item.name.endsWith(".apk"))
    if (!asset) return null
    return {
      version,
      url: asset.browser_download_url as string,
      size: (asset.size as number) ?? 0,
      notes: (release.body as string) ?? "",
    }
  } catch {
    return null
  }
}

export const isNativeApp = () => Capacitor.isNativePlatform()

export async function downloadAndInstall(
  info: UpdateInfo,
  onProgress: (percent: number) => void,
): Promise<void> {
  if (!isNativeApp()) throw new Error("APK updates can only be installed inside the app")

  const path = `oris-${info.version}.apk`
  const listener = await Filesystem.addListener("progress", (progress) => {
    if (progress.contentLength > 0) {
      onProgress(Math.round((progress.bytes / progress.contentLength) * 100))
    }
  })
  try {
    await Filesystem.downloadFile({
      url: info.url,
      path,
      directory: Directory.External,
      progress: true,
      recursive: true,
    })
    onProgress(100)
  } finally {
    await listener.remove()
  }

  await OrisUpdater.install({ path })
}

export async function openInstallSettings() {
  await OrisUpdater.openUnknownSources()
}
