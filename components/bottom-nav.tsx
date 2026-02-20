"use client"

import { Home, Compass, BookOpen, User } from "lucide-react"
import { useApp } from "@/lib/app-context"

const navItems = [
  { id: "home" as const, label: "Inicio", icon: Home },
  { id: "explore" as const, label: "Explorar", icon: Compass },
  { id: "reading-tab" as const, label: "Lendo", icon: BookOpen },
  { id: "profile" as const, label: "Perfil", icon: User },
]

export function BottomNav() {
  const { screen, navigate } = useApp()
  const activeTab = screen.type

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 animate-slide-up">
      <div className="mx-auto max-w-lg">
        <div className="mx-3 mb-3 rounded-2xl border border-border bg-card/80 glass shadow-xl shadow-black/5">
          <div className="flex items-center justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            {navItems.map((item) => {
              const isActive =
                activeTab === item.id ||
                (item.id === "home" &&
                  ["club", "suggestions", "reading-panel", "create-club"].includes(activeTab))

              return (
                <button
                  key={item.id}
                  onClick={() => navigate({ type: item.id })}
                  className="relative flex flex-col items-center gap-0.5 rounded-xl px-5 py-2 transition-all duration-200 active:scale-90"
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                >
                  {/* Active indicator dot */}
                  {isActive && (
                    <div className="absolute -top-0.5 left-1/2 h-1 w-5 -translate-x-1/2 rounded-full bg-primary animate-scale-in" />
                  )}
                  <item.icon
                    className={`h-5 w-5 transition-all duration-200 ${
                      isActive
                        ? "text-primary stroke-[2.5px] scale-110"
                        : "text-muted-foreground stroke-[1.5px]"
                    }`}
                  />
                  <span
                    className={`text-[10px] transition-colors duration-200 ${
                      isActive ? "font-bold text-primary" : "font-medium text-muted-foreground"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
