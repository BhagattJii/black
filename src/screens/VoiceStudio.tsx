"use client"

import { useEffect, useRef, useState } from "react"
import { Mic, MicOff, Volume2, Languages, WandSparkles, Play } from "lucide-react"
import { VoiceBeam, useMicrophone } from "voice-glow"
import { VoiceOrb, type OrbMode } from "@/components/VoiceOrb"
import { SpeechBubble } from "@/components/ui/speech-bubble"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Pill } from "@/components/kibo-ui/pill"
import { companionReply, speak, stopSpeaking, type Reply } from "@/lib/oris"
import { uid, today, type CaptionMode, type OrisData, type Settings } from "@/lib/storage"

const demoTurns = [
  "Yesterday I go to office",
  "I am knowing him",
  "What is the meaning of deadline?",
  "I like commuting by metro",
]

export function VoiceStudio({
  data,
  update,
  setSettings,
  updateAvailable = false,
}: {
  data: OrisData
  update: (fn: (d: OrisData) => OrisData) => void
  setSettings: (patch: Partial<Settings>) => void
  updateAvailable?: boolean
}) {
  const [mode, setMode] = useState<OrbMode>("idle")
  const [transcript, setTranscript] = useState("")
  const [reply, setReply] = useState<Reply | null>(null)
  const [turn, setTurn] = useState(0)
  const [meter, setMeter] = useState(0)
  const recognitionRef = useRef<any>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const processedRef = useRef(false)
  const mic = useMicrophone()

  useEffect(() => {
    setReply({
      english: `Hey ${data.profile?.name ?? "friend"}, I am here. Tap the mic and tell me about your day.`,
      hinglish: `${data.profile?.name ?? "Bhai"}, main yahaan hoon. Mic dabao aur din ke baare mein batao.`,
    })
    return () => {
      recognitionRef.current?.stop?.()
      if (timerRef.current) clearTimeout(timerRef.current)
      if (watchdogRef.current) clearTimeout(watchdogRef.current)
      stopSpeaking()
    }
  }, [])

  const processUtterance = (raw: string) => {
    const text = raw.trim()
    if (!text) return
    processedRef.current = true
    if (watchdogRef.current) clearTimeout(watchdogRef.current)
    watchdogRef.current = null
    setTranscript(text)
    const answer = companionReply(text, data.profile, data.settings.strictness, data.memory, turn)
    setReply(answer)
    setTurn((t) => t + 1)

    update((d) => ({
      ...d,
      mistakes: answer.correction
        ? [
            {
              id: uid(),
              said: answer.correction.said,
              better: answer.correction.better,
              note: answer.correction.note,
              date: today(),
            },
            ...d.mistakes,
          ]
        : d.mistakes,
      words: answer.word
        ? [{ id: uid(), word: answer.word.word, meaning: answer.word.meaning, date: today() }, ...d.words.filter((w) => w.word !== answer.word?.word)]
        : d.words,
      memory:
        answer.memory && !d.memory.some((m) => m.label === answer.memory?.label)
          ? [...d.memory, { id: uid(), label: answer.memory.label, value: answer.memory.value }]
          : d.memory,
    }))

    speak(answer.english, data.settings.voiceSpeed)
    setMode("speaking")
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setMode("idle"), 4200)
  }

  const toggleMic = () => {
    if (mode === "listening") {
      recognitionRef.current?.stop?.()
      mic.stop()
      setMeter(0)
      setMode("idle")
      return
    }
    stopSpeaking()
    processedRef.current = false
    setTranscript("")
    setMode("listening")
    void mic.start()

    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (Ctor) {
      const recognition = new Ctor()
      recognition.lang = "en-IN"
      recognition.continuous = false
      recognition.interimResults = false
      recognition.onresult = (event: any) => {
        const text = event.results?.[0]?.[0]?.transcript ?? ""
        if (text) processUtterance(text)
      }
      const finishListening = () => {
        if (watchdogRef.current) clearTimeout(watchdogRef.current)
        watchdogRef.current = null
        mic.stop()
        if (!processedRef.current) setMode("idle")
      }
      recognition.onend = finishListening
      recognition.onerror = finishListening
      recognitionRef.current = recognition
      recognition.start()
      // Some browsers expose SpeechRecognition but have no speech service.
      watchdogRef.current = setTimeout(() => {
        if (!processedRef.current) {
          recognition.stop()
          processUtterance(demoTurns[turn % demoTurns.length])
        }
      }, 2400)
    } else {
      // Browser without SpeechRecognition: deterministic local demo line.
      timerRef.current = setTimeout(() => processUtterance(demoTurns[turn % demoTurns.length]), 1800)
    }
  }

  const helper = (kind: "meaning" | "slower" | "correct") => {
    if (kind === "meaning") processUtterance("What is the meaning of deadline?")
    else if (kind === "correct") processUtterance("Yesterday I go to office")
    else if (reply) speak(reply.english, 0.6)
  }

  const caption = reply
    ? data.settings.captions === "english"
      ? reply.english
      : data.settings.captions === "hinglish"
        ? reply.hinglish
        : `${reply.english}\n${reply.hinglish}`
    : ""

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between px-5 pt-6 pb-2">
        <div>
          <p className="mono-label" data-brand-name>Vajrak · Voice companion</p>
          <p className="mt-1 font-heading text-lg font-semibold">{data.profile?.name ?? "Friend"}</p>
        </div>
        <Pill className="border-border bg-muted text-muted-foreground">
          <span
            className="size-1.5 rounded-full"
            style={{
              background:
                updateAvailable || mode === "listening" ? "var(--emerald)" : "var(--text-faint)",
            }}
          />
          {updateAvailable ? "UPDATE READY" : mode === "listening" ? "LISTENING" : "LOCAL ONLY"}
        </Pill>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-5">
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 py-2">
          <VoiceBeam
            colorVariant="mono"
            theme={data.settings.theme}
            strength={0.32}
            active={mode === "listening"}
            level={mode === "listening" ? 0.45 : 0}
            onLevel={setMeter}
            className="rounded-full"
          >
            <div className="flex justify-center rounded-full">
              <VoiceOrb mode={mode} onToggle={toggleMic} level={meter} />
            </div>
          </VoiceBeam>
          <p className="mono-label text-center">
            {mode === "listening" ? "GO AHEAD · I AM LISTENING" : "TAP THE ORB TO TALK"}
          </p>
        </div>

        <div className="space-y-3 pb-4">
          <div className="flex items-center justify-between">
            <span className="mono-label">Live captions</span>
            <Tabs
              value={data.settings.captions}
              onValueChange={(v) => setSettings({ captions: v as CaptionMode })}
            >
              <TabsList className="h-8 bg-muted">
                <TabsTrigger value="both" className="mono-label text-[9px]! px-2">Both</TabsTrigger>
                <TabsTrigger value="english" className="mono-label text-[9px]! px-2">EN</TabsTrigger>
                <TabsTrigger value="hinglish" className="mono-label text-[9px]! px-2">HIN</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="ceramic-card px-4 py-4">
            {transcript && (
              <p className="mb-3 border-b border-border pb-3 text-[13px] text-muted-foreground">
                <span className="mono-label mr-2">YOU</span>
                {transcript}
              </p>
            )}
            <SpeechBubble className="mr-0 w-full" showCursor={mode === "speaking"}>
              {caption.split("\n").map((line, i) => (
                <span key={i} className={i > 0 ? "mt-1 block text-[11px] leading-4 opacity-70" : "block"}>
                  {line}
                </span>
              ))}
            </SpeechBubble>
            {reply?.correction && (
              <div className="mt-3 flex items-start gap-2 rounded-lg px-3 py-2" style={{ background: "var(--mistake-tint)" }}>
                <WandSparkles size={15} className="mt-0.5 shrink-0" style={{ color: "var(--mistake)" }} />
                <p className="text-[12px]" style={{ color: "var(--mistake)" }}>
                  <span className="font-semibold">Better:</span> {reply.correction.better} — {reply.correction.note}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="shrink-0 space-y-3 border-t border-border px-5 py-3">
        <div className="flex gap-2">
          <button type="button" onClick={() => helper("meaning")} className="tactile rounded-full">
            <Pill className="border-border bg-secondary gap-1.5 py-2 text-[12px]">
              <Languages size={13} /> Explain meaning
            </Pill>
          </button>
          <button type="button" onClick={() => helper("slower")} className="tactile rounded-full">
            <Pill className="border-border bg-secondary gap-1.5 py-2 text-[12px]">
              <Volume2 size={13} /> Speak slower
            </Pill>
          </button>
          <button type="button" onClick={() => helper("correct")} className="tactile rounded-full">
            <Pill className="border-border bg-secondary gap-1.5 py-2 text-[12px]">
              <Play size={13} /> Correct me
            </Pill>
          </button>
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="mono-label max-w-[170px] leading-4">
            {transcript ? "SAATH NICHE SAVE HO GAYA" : "MISTAKES SAVE HOTI HAIN"}
          </p>
          <button
            type="button"
            onClick={toggleMic}
            aria-label={mode === "listening" ? "Stop microphone" : "Start microphone"}
            className="flex size-16 items-center justify-center rounded-full border border-border tactile"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            {mode === "listening" ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
        </div>
      </div>
    </div>
  )
}
