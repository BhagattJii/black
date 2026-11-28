"use client"

// Sourced from 21st.dev — "Voice Orb" by sarmaasis (Caliper UI, MIT).
// Adapted to Oris monochrome hardware styling and a controlled state model.
import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

export type OrbMode = "idle" | "listening" | "speaking"

const BARS = 28

interface VoiceOrbProps {
  mode: OrbMode
  onToggle?: () => void
  level?: number
  className?: string
}

export function VoiceOrb({ mode, onToggle, level = 0, className }: VoiceOrbProps) {
  const root = useRef<HTMLDivElement>(null)
  const levelRef = useRef(level)
  levelRef.current = level

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    let smoothed = 0
    const start = performance.now()

    const loop = (now: number) => {
      const t = (now - start) / 1000
      const target =
        mode === "idle"
          ? 0
          : Math.max(levelRef.current, mode === "listening" ? 0.28 + 0.22 * Math.abs(Math.sin(t * 2.3)) : 0.4 + 0.3 * Math.abs(Math.sin(t * 4.1)))
      smoothed += ((reduce ? (mode === "idle" ? 0 : 0.35) : target) - smoothed) * 0.12
      el.style.setProperty("--lvl", smoothed.toFixed(3))
      for (let i = 0; i < BARS; i++) {
        const wave = Math.abs(Math.sin(t * (mode === "speaking" ? 6 : 3) + i * 0.55)) * 0.7 + 0.3
        el.style.setProperty(`--b${i}`, (0.08 + smoothed * wave * 0.92).toFixed(3))
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [mode])

  return (
    <div
      ref={root}
      className={cn("relative flex h-[210px] w-[210px] items-center justify-center [--lvl:0]", className)}
    >
      <span className="orb-ring absolute h-[190px] w-[190px] rounded-full border border-border" />
      <span className="orb-ring absolute h-[160px] w-[160px] rounded-full border border-border opacity-60 [animation-delay:300ms]" />
      <button
        type="button"
        onClick={onToggle}
        aria-label={mode === "listening" ? "Stop listening" : "Start listening"}
        className="relative flex h-[132px] w-[132px] items-center justify-center rounded-full border border-border tactile"
        style={{
          background: "radial-gradient(circle at 32% 26%, var(--card), var(--muted))",
          boxShadow: "inset -8px -10px 24px rgba(0,0,0,0.10), inset 6px 8px 20px rgba(255,255,255,0.35), 0 18px 34px rgba(0,0,0,0.18)",
        }}
      >
        <span
          className="absolute inset-[12px] rounded-full border transition-colors duration-200"
          style={{
            borderColor: mode === "listening" ? "var(--emerald)" : "var(--ring)",
            opacity: 0.35 + Number(mode === "idle" ? 0 : 0.5),
            transform: "scale(calc(0.92 + var(--lvl) * 0.08))",
          }}
        />
        <span className="mono-label relative z-10" style={{ color: mode === "listening" ? "var(--emerald)" : undefined }}>
          {mode === "listening" ? "Listening" : mode === "speaking" ? "Speaking" : "Tap to talk"}
        </span>
      </button>
      <div className="absolute -bottom-2 flex h-8 items-end gap-[2px]" aria-hidden="true">
        {Array.from({ length: BARS }, (_, i) => (
          <span
            key={i}
            className="w-[2px] rounded-full"
            style={{
              height: `calc(3px + var(--b${i}) * 24px)`,
              background: mode === "listening" ? "var(--emerald)" : "var(--text-faint)",
              opacity: 0.7,
            }}
          />
        ))}
      </div>
    </div>
  )
}
