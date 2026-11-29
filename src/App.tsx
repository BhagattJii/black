import { useCallback, useEffect, useState } from "react"
import { BottomNav, PhoneFrame, type Screen } from "@/components/Shell"
import { QuickSetup } from "@/screens/QuickSetup"
import { VoiceStudio } from "@/screens/VoiceStudio"
import { Notebook } from "@/screens/Notebook"
import { MemorySettings } from "@/screens/MemorySettings"
import { store, type OrisData, type Profile, type Settings } from "@/lib/storage"
import { checkForUpdate, type UpdateInfo } from "@/lib/updater"
import { initBrand } from "@/lib/brand"

export default function App() {
  const [data, setData] = useState<OrisData>(() => store.get())
  const [screen, setScreen] = useState<Screen>(() => (store.get().profile ? "studio" : "setup"))
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null)

  useEffect(() => {
    const onChange = () => setData(store.get())
    window.addEventListener("oris:change", onChange)
    return () => window.removeEventListener("oris:change", onChange)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", data.settings.theme === "dark")
  }, [data.settings.theme])

  useEffect(() => {
    void checkForUpdate().then(setUpdateInfo)
    initBrand()
  }, [])

  const update = useCallback((fn: (d: OrisData) => OrisData) => {
    setData(store.update(fn))
  }, [])

  const setSettings = useCallback(
    (patch: Partial<Settings>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
    [update],
  )

  const finishSetup = (profile: Profile, hindiRatio: number) => {
    update((d) => ({ ...d, profile, settings: { ...d.settings, hindiRatio } }))
    setScreen("studio")
  }

  return (
    <PhoneFrame>
      {screen === "setup" && <QuickSetup settings={data.settings} onDone={finishSetup} />}

      {screen !== "setup" && screen === "studio" && (
        <VoiceStudio
          data={data}
          update={update}
          setSettings={setSettings}
          updateAvailable={!!updateInfo}
        />
      )}
      {screen !== "setup" && screen === "notebook" && <Notebook data={data} update={update} />}
      {screen !== "setup" && screen === "settings" && (
        <MemorySettings
          data={data}
          update={update}
          setSettings={setSettings}
          updateInfo={updateInfo}
          setUpdateInfo={setUpdateInfo}
        />
      )}

      {screen !== "setup" && (
        <BottomNav screen={screen} onNavigate={setScreen} onSetup={() => setScreen("setup")} />
      )}
    </PhoneFrame>
  )
}
