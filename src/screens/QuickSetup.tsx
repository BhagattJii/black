import { useState } from "react"
import { ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import SplitText from "@/components/SplitText"
import { Pill } from "@/components/kibo-ui/pill"
import type { Companion, Level, Profile, Settings } from "@/lib/storage"
import { ScreenHeader } from "@/components/Shell"

const levels: { id: Level; title: string; hint: string }[] = [
  { id: "zero", title: "A-B-C-D", hint: "Start from zero. No pressure." },
  { id: "some", title: "Thoda aata hai", hint: "I understand, but freeze while speaking." },
  { id: "comfortable", title: "Bol leta hoon", hint: "I just need more flow." },
]

const companions: { id: Companion; title: string; hint: string }[] = [
  { id: "friendly", title: "Friendly", hint: "Warm and easy" },
  { id: "patient", title: "Patient", hint: "Slow and steady" },
  { id: "witty", title: "Witty", hint: "Thoda masti" },
]

export function QuickSetup({
  settings,
  onDone,
}: {
  settings: Settings
  onDone: (profile: Profile, hindiRatio: number) => void
}) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState("")
  const [dailyLife, setDailyLife] = useState("")
  const [level, setLevel] = useState<Level>("zero")
  const [companion, setCompanion] = useState<Companion>("friendly")
  const [ratio, setRatio] = useState(settings.hindiRatio)

  const canContinue = step === 0 ? name.trim().length > 0 : true

  const finish = () => {
    onDone({ name: name.trim(), dailyLife: dailyLife.trim(), level, companion }, ratio)
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader eyebrow="Quick setup · 30 sec" title="Let's begin." />
      <div className="flex gap-1.5 px-5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1 flex-1 rounded-full transition-colors"
            style={{ background: i <= step ? "var(--foreground)" : "var(--muted)" }}
          />
        ))}
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-6 pt-8">
        {step === 0 && (
          <div className="space-y-7">
            <SplitText
              text="Pehle hum milte hain."
              tag="h2"
              className="font-heading text-[30px] leading-9 font-semibold tracking-[-0.6px]"
              effect="rise"
              trigger="load"
              duration={0.6}
            />
            <div className="space-y-2">
              <Label htmlFor="oris-name">Tumhara naam?</Label>
              <Input
                id="oris-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jaise: Rohan"
                className="ceramic-card h-12 rounded-xl px-4"
                autoComplete="given-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="oris-life">Din kaise hota hai? (optional)</Label>
              <Input
                id="oris-life"
                value={dailyLife}
                onChange={(e) => setDailyLife(e.target.value)}
                placeholder="College, office, ya ghar"
                className="ceramic-card h-12 rounded-xl px-4"
              />
            </div>
            <Pill className="border-border bg-muted text-muted-foreground">LOCAL ONLY · NO LOGIN</Pill>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-heading text-[30px] leading-9 font-semibold tracking-[-0.6px]">English ka level?</h2>
            <p className="text-sm text-muted-foreground">Koi exam nahi hai. Bas itna bata do ki abhi kahan ho.</p>
            <div className="space-y-3">
              {levels.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLevel(item.id)}
                  className="ceramic-card flex w-full items-center justify-between px-4 py-4 text-left transition-transform active:translate-y-0.5"
                >
                  <span>
                    <span className="block font-heading text-base font-semibold">{item.title}</span>
                    <span className="mt-0.5 block text-[13px] text-muted-foreground">{item.hint}</span>
                  </span>
                  {level === item.id && <Check size={18} style={{ color: "var(--emerald)" }} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="font-heading text-[30px] leading-9 font-semibold tracking-[-0.6px]">Saath kaise rahe?</h2>
            <div className="grid grid-cols-3 gap-2">
              {companions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCompanion(item.id)}
                  className="ceramic-card rounded-2xl px-2 py-4 text-center transition-transform active:translate-y-0.5"
                >
                  <span className="block font-heading text-sm font-semibold">{item.title}</span>
                  <span className="mt-1 block text-[11px] text-muted-foreground">{item.hint}</span>
                </button>
              ))}
            </div>
            <div className="ceramic-card space-y-4 p-4">
              <div className="flex items-center justify-between">
                <span className="font-heading text-sm font-semibold">Hindi / English mix</span>
                <span className="mono-label">{ratio}% HINDI</span>
              </div>
              <Slider
                value={[ratio]}
                onValueChange={(v) => setRatio(Array.isArray(v) ? Number(v[0]) : Number(v))}
                min={0}
                max={100}
                step={10}
              />
              <p className="text-[13px] text-muted-foreground">
                Beginners ke liye 70% Hindi theek hai. Jaane ke saath ye apne aap badal jayega.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 border-t border-border px-5 py-4">
        {step > 0 && (
          <Button variant="outline" className="tactile h-12 rounded-full px-6" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
        <Button
          className="tactile h-12 flex-1 rounded-full font-heading font-semibold"
          disabled={!canContinue}
          onClick={() => (step === 2 ? finish() : setStep(step + 1))}
        >
          {step === 2 ? "Start talking" : "Continue"}
          <ArrowRight size={17} className="ml-2" />
        </Button>
      </div>
    </div>
  )
}
