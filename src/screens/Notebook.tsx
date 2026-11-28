import { useState } from "react"
import { Play, Trash2, Volume2, BookOpen, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { speak } from "@/lib/oris"
import { today, type OrisData } from "@/lib/storage"
import { ScreenHeader } from "@/components/Shell"

export function Notebook({ data, update }: { data: OrisData; update: (fn: (d: OrisData) => OrisData) => void }) {
  const [tab, setTab] = useState("mistakes")
  const todayCount = data.mistakes.filter((m) => m.date === today()).length

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader
        eyebrow="Auto saved · local only"
        title="Notebook"
        right={
          <Dialog>
            <DialogTrigger render={<Button variant="ghost" size="icon" aria-label="Clear notebook" />}>
              <Trash2 size={17} />
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Clear everything?</DialogTitle>
                <DialogDescription>
                  Mistakes and saved words will be deleted from this device. This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => update((d) => ({ ...d, mistakes: [], words: [] }))}>
                  Yes, clear
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-3 gap-2 px-5">
        {[
          { label: "Today", value: todayCount, icon: Sparkles },
          { label: "Fixes", value: data.mistakes.length, icon: Volume2 },
          { label: "Words", value: data.words.length, icon: BookOpen },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="ceramic-card p-3">
            <Icon size={15} className="text-muted-foreground" />
            <p className="mt-2 font-heading text-2xl font-semibold">{value}</p>
            <p className="mono-label mt-0.5 !text-[9px]">{label}</p>
          </div>
        ))}
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-5 flex min-h-0 flex-1 flex-col px-5">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="mistakes">Mistakes</TabsTrigger>
          <TabsTrigger value="words">Saved words</TabsTrigger>
        </TabsList>

        <TabsContent value="mistakes" className="no-scrollbar mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pb-6">
          {data.mistakes.length === 0 && (
            <div className="ceramic-card mt-6 p-8 text-center">
              <Sparkles className="mx-auto text-muted-foreground" size={22} />
              <p className="mt-3 font-heading font-semibold">Koi mistake nahi mili</p>
              <p className="mt-1 text-[13px] text-muted-foreground">Voice Studio mein baat karo — corrections yahin aa jayenge.</p>
            </div>
          )}
          {data.mistakes.map((item) => (
            <div key={item.id} className="ceramic-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="mono-label !text-[9px]">You said</p>
                  <p className="mt-1 text-[14px] line-through" style={{ color: "var(--mistake)" }}>{item.said}</p>
                  <p className="mono-label mt-3 !text-[9px]">Better way</p>
                  <p className="mt-1 font-heading text-[16px] font-semibold" style={{ color: "var(--emerald)" }}>{item.better}</p>
                  <p className="mt-2 text-[12px] text-muted-foreground">{item.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speak(item.better, 0.8)}
                  aria-label={`Play ${item.better}`}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border tactile"
                >
                  <Play size={15} />
                </button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="words" className="no-scrollbar mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pb-6">
          {data.words.length === 0 && (
            <div className="ceramic-card mt-6 p-8 text-center">
              <BookOpen className="mx-auto text-muted-foreground" size={22} />
              <p className="mt-3 font-heading font-semibold">Abhi koi word nahi</p>
              <p className="mt-1 text-[13px] text-muted-foreground">Call ke beech kisi word ka matlab poochho — yahan save ho jayega.</p>
            </div>
          )}
          {data.words.map((item) => (
            <div key={item.id} className="ceramic-card flex items-center gap-3 p-4">
              <button
                type="button"
                onClick={() => speak(item.word, 0.8)}
                aria-label={`Play ${item.word}`}
                className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border tactile"
              >
                <Volume2 size={15} />
              </button>
              <div className="min-w-0">
                <p className="font-heading text-[16px] font-semibold">{item.word}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">{item.meaning}</p>
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
