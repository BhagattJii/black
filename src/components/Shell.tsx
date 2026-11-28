import type { ReactNode } from "react"
import { Mic2, NotebookPen, Settings2, UserRoundPlus } from "lucide-react"
import { cn } from "@/lib/utils"

export type Screen = "setup" | "studio" | "notebook" | "settings"

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh justify-center bg-[color:var(--background)] sm:py-6">
      <div className="relative flex min-h-svh w-full max-w-[430px] flex-col overflow-hidden border-border bg-background sm:min-h-0 sm:h-[880px] sm:rounded-[36px] sm:border sm:shadow-2xl">
        {children}
      </div>
    </div>
  )
}

export function ScreenHeader({
  eyebrow,
  title,
  right,
}: {
  eyebrow: string
  title: string
  right?: ReactNode
}) {
  return (
    <header className="flex items-start justify-between px-5 pt-6 pb-4">
      <div>
        <p className="mono-label">{eyebrow}</p>
        <h1 className="mt-1 font-heading text-[26px] leading-8 font-semibold tracking-[-0.5px]">{title}</h1>
      </div>
      {right}
    </header>
  )
}

const navItems: { id: Screen; label: string; icon: typeof Mic2 }[] = [
  { id: "studio", label: "Studio", icon: Mic2 },
  { id: "notebook", label: "Notebook", icon: NotebookPen },
  { id: "settings", label: "Settings", icon: Settings2 },
]

export function BottomNav({
  screen,
  onNavigate,
  onSetup,
}: {
  screen: Screen
  onNavigate: (screen: Screen) => void
  onSetup?: () => void
}) {
  return (
    <nav className="mt-auto flex shrink-0 items-center justify-around border-t border-border bg-card/80 px-3 pt-2 pb-3 backdrop-blur-sm">
      {onSetup && <SetupNav onSetup={onSetup} />}
      {navItems.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onNavigate(id)}
          className={cn(
            "flex min-w-[72px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 transition-colors",
            screen === id ? "text-foreground" : "text-muted-foreground",
          )}
        >
          <Icon size={19} strokeWidth={screen === id ? 2.2 : 1.7} />
          <span className="mono-label text-[9px]!">{label}</span>
        </button>
      ))}
    </nav>
  )
}

export function SetupNav({ onSetup }: { onSetup: () => void }) {
  return (
    <button
      type="button"
      onClick={onSetup}
      className="flex min-w-[72px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-muted-foreground"
    >
      <UserRoundPlus size={19} strokeWidth={1.7} />
      <span className="mono-label text-[9px]!">Setup</span>
    </button>
  )
}
