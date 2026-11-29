export const APP_VERSION =
  (import.meta.env.VITE_APP_VERSION as string | undefined)?.trim() || "0.1.0"

export const REPO_OWNER = "BhagattJii"
export const REPO_NAME = "vajrak"
export const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`
