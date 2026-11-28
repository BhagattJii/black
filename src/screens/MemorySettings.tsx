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

export function MemorySettings({
  data,
  update,
  setSettings,
}: {
  data: OrisData
  update: (fn: (d: OrisData) => OrisData) => void
  setSettings: (patch: Partial<Settings>) => void
}) {
  const [editing, setEditing] = useState<{ id: string; label: string; value: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const downloadBackup = () => {
    const blob = new Blob([store.export()], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "oris-backup.json"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader eyebrow="Your device · your data" title="Memory & tuning" />

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 pb-8">
        <section>
          <div className="mb-2 flex items-center justify-between">
            <p className="mono-label">What Oris remembers</p>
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
                  <span className="mono-label !text-[9px]">{item.label}</span>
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
                <DialogTitle>Reset Oris?</DialogTitle>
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
