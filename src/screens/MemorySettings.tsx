import { useRef, useState } from "react"
import { Download, Upload, RotateCcw, Pencil, Plus, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { store, type OrisData, type Settings, type Strictness } from "@/lib/storage"
import { ScreenHeader } from "@/components/Shell"
import { APP_VERSION } from "@/lib/version"
import {
  checkForUpdate,
  downloadAndInstall,
  isNativeApp,
  openInstallSettings,
  type UpdateInfo,
} from "@/lib/updater"

export function MemorySettings({
  data,
  update,
  setSettings,
  updateInfo,
  setUpdateInfo,
}: {
  data: OrisData
  update: (fn: (d: OrisData) => OrisData) => void
  setSettings: (patch: Partial<Settings>) => void
  updateInfo: UpdateInfo | null
  setUpdateInfo: (info: UpdateInfo | null) => void
}) {
  const [editing, setEditing] = useState<{ id: string; label: string; value: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [checking, setChecking] = useState(false)
  const [installing, setInstalling] = useState(false)
  const [progress, setProgress] = useState(0)
  const [notice, setNotice] = useState("")

  const downloadBackup = () => {
    const blob = new Blob([store.export()], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "vajrak-backup.json"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader eyebrow="Your device · your data" title="Memory & tuning" />

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 pb-8">
        <section>
          <div className="mb-2 flex items-center justify-between">
            <p className="mono-label">What Vajrak remembers</p>
            <Dialog>
              <DialogTrigger render={<button type="button" className="flex items-center gap-1 text-[12px] text-muted-foreground" />}>
                <Plus size={14} /> Add
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add a memory</DialogTitle></DialogHeader>
                <div className="space-y-3 py-2">
                  <Input
                    placeholder="Label, e.g. Exam"
                    value={editing?.label ?? ""}
                    onChange={(e) => setEditing({ id: `new-${Date.now()}`, label: e.target.value, value: editing?.value ?? "" })}
                  />
                  <Input
                    placeholder="Value, e.g. NEET in May"
                    value={editing?.value ?? ""}
                    onChange={(e) => setEditing({ id: editing?.id ?? `new-${Date.now()}`, label: editing?.label ?? "", value: e.target.value })}
                  />
                </div>
                <DialogFooter>
                  <Button
                    onClick={() => {
                      if (editing?.label && editing.value) {
                        update((d) => ({ ...d, memory: [...d.memory, { id: editing.id, label: editing.label, value: editing.value }] }))
                        setEditing(null)
                      }
                    }}
                  >
                    Save
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.memory.length === 0 && <p className="text-[13px] text-muted-foreground">Abhi kuch nahi — baat karte waqt apne aap save hoga.</p>}
            {data.memory.map((item) => (
              <Dialog key={item.id}>
                <DialogTrigger
                  render={
                    <button
                      type="button"
                      onClick={() => setEditing({ ...item })}
                      className="flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5 text-[12px] tactile"
                    />
                  }
                >
                  <span className="mono-label text-[9px]!">{item.label}</span>
                  {item.value}
                  <Pencil size={11} className="text-muted-foreground" />
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Edit memory</DialogTitle></DialogHeader>
                  <div className="space-y-3 py-2">
                    <Input value={editing?.label ?? ""} onChange={(e) => setEditing((s) => (s ? { ...s, label: e.target.value } : s))} />
                    <Input value={editing?.value ?? ""} onChange={(e) => setEditing((s) => (s ? { ...s, value: e.target.value } : s))} />
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => update((d) => ({ ...d, memory: d.memory.filter((m) => m.id !== item.id) }))}
                    >
                      Delete
                    </Button>
                    <Button
                      onClick={() => {
                        update((d) => ({
                          ...d,
                          memory: d.memory.map((m) => (m.id === item.id ? { ...m, label: editing?.label ?? m.label, value: editing?.value ?? m.value } : m)),
                        }))
                        setEditing(null)
                      }}
                    >
                      <Check size={15} className="mr-1" /> Save
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </section>

        <section className="ceramic-card space-y-5 p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm font-semibold">Hindi / English mix</span>
              <span className="mono-label">{data.settings.hindiRatio}% HINDI</span>
            </div>
            <Slider
              value={[data.settings.hindiRatio]}
              onValueChange={(v) => setSettings({ hindiRatio: Array.isArray(v) ? Number(v[0]) : Number(v) })}
              min={0}
              max={100}
              step={10}
            />
          </div>
          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm font-semibold">Voice speed</span>
              <span className="mono-label">{data.settings.voiceSpeed.toFixed(1)}X</span>
            </div>
            <Slider
              value={[data.settings.voiceSpeed]}
              onValueChange={(v) => setSettings({ voiceSpeed: Array.isArray(v) ? Number(v[0]) : Number(v) })}
              min={0.6}
              max={1.3}
              step={0.1}
            />
          </div>
          <div className="border-t border-border pt-4 space-y-2">
            <span className="font-heading text-sm font-semibold">Correction strictness</span>
            <Tabs
              value={data.settings.strictness}
              onValueChange={(v) => setSettings({ strictness: v as Strictness })}
            >
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="gentle">Gentle</TabsTrigger>
                <TabsTrigger value="balanced">Balanced</TabsTrigger>
                <TabsTrigger value="strict">Strict</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </section>

        <section className="ceramic-card flex items-center justify-between p-4">
          <div>
            <p className="font-heading text-sm font-semibold">Dark mode</p>
            <p className="mt-0.5 text-[12px] text-muted-foreground">Obsidian black / pure white</p>
          </div>
          <Switch
            checked={data.settings.theme === "dark"}
            onCheckedChange={(checked) => setSettings({ theme: checked ? "dark" : "light" })}
          />
        </section>

        <section className="ceramic-card space-y-3 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-heading text-sm font-semibold">App updates</p>
              <p className="mono-label mt-1">CURRENT · {APP_VERSION}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={checking}
              onClick={async () => {
                setChecking(true)
                setNotice("")
                const found = await checkForUpdate()
                setUpdateInfo(found)
                setNotice(found ? "" : "You are on the latest version.")
                setChecking(false)
              }}
            >
              {checking ? "Checking…" : "Check now"}
            </Button>
          </div>

          {updateInfo ? (
            <div className="space-y-3 rounded-xl border border-border bg-secondary p-3">
              <div>
                <p className="font-heading text-sm font-semibold" style={{ color: "var(--emerald)" }}>
                  Version {updateInfo.version} available
                </p>
                <p className="mono-label mt-1">
                  {(updateInfo.size / 1048576).toFixed(1)} MB · {isNativeApp() ? "INSTALL HERE" : "WEB PREVIEW"}
                </p>
              </div>
              {installing && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${progress}%`, background: "var(--emerald)" }}
                  />
                </div>
              )}
              {isNativeApp() ? (
                <div className="flex flex-col gap-2">
                  <Button
                    size="sm"
                    disabled={installing}
                    onClick={async () => {
                      setInstalling(true)
                      setProgress(0)
                      setNotice("")
                      try {
                        await downloadAndInstall(updateInfo, setProgress)
                        setNotice("Downloading installed — follow the Android prompt to finish.")
                      } catch (error) {
                        setNotice(error instanceof Error ? error.message : "Update failed")
                      } finally {
                        setInstalling(false)
                      }
                    }}
                  >
                    {installing ? `Downloading ${progress}%` : "Download & install"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      void openInstallSettings().catch((error: unknown) =>
                        setNotice(error instanceof Error ? error.message : "Could not open settings"),
                      )
                    }}
                    className="text-left text-[12px] text-muted-foreground underline"
                  >
                    Allow install permission
                  </button>
                </div>
              ) : (
                <p className="text-[12px] text-muted-foreground">
                  Install the APK once; future updates arrive inside the app.
                </p>
              )}
            </div>
          ) : (
            <p className="text-[13px] text-muted-foreground">You are up to date.</p>
          )}
          {notice && <p className="text-[12px] text-muted-foreground">{notice}</p>}
        </section>

        <section className="space-y-2">
          <p className="mono-label">Local data</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="tactile" onClick={downloadBackup}>
              <Download size={15} className="mr-2" /> Backup
            </Button>
            <Button variant="outline" className="tactile" onClick={() => fileRef.current?.click()}>
              <Upload size={15} className="mr-2" /> Restore
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                void file.text().then((text) => store.import(text))
              }}
            />
          </div>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" className="tactile w-full" style={{ color: "var(--mistake)" }} />}>
              <RotateCcw size={15} className="mr-2" /> Reset everything
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reset Vajrak?</DialogTitle>
                <DialogDescription>Profile, memory, mistakes and words will be erased from this device.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="destructive" onClick={() => store.reset()}>Yes, reset</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>
      </div>
    </div>
  )
}
