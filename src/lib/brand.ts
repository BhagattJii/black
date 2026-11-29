interface BrandConfig {
  version?: number
  name: string
  tagline?: string
  colors?: {
    light?: Record<string, string>
    dark?: Record<string, string>
  }
}

const URL = "https://raw.githubusercontent.com/BhagattJii/vajrak/main/public/brand.json"
const CACHE_KEY = "vajrak.brand"

function apply(config: BrandConfig) {
  document.title = `${config.name} — Voice companion`
  document.querySelectorAll("[data-brand-name]").forEach((element) => {
    element.textContent = `${config.name} · Voice companion`
  })

  let style = document.getElementById("vajrak-brand") as HTMLStyleElement | null
  if (!style) {
    style = document.createElement("style")
    style.id = "vajrak-brand"
    document.head.appendChild(style)
  }
  const declarations = (values?: Record<string, string>) =>
    Object.entries(values ?? {})
      .map(([key, value]) => `--${key}: ${value};`)
      .join(" ")
  style.textContent = `:root { ${declarations(config.colors?.light)} } .dark { ${declarations(config.colors?.dark)} }`
}

export function initBrand() {
  try {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) apply(JSON.parse(cached) as BrandConfig)
  } catch {
    // ignore broken cache
  }
  void fetch(`${URL}?t=${Date.now()}`)
    .then((response) => (response.ok ? response.json() : null))
    .then((config: BrandConfig | null) => {
      if (!config?.name) return
      localStorage.setItem(CACHE_KEY, JSON.stringify(config))
      apply(config)
    })
    .catch(() => {
      // offline: keep cached or built-in branding
    })
}
