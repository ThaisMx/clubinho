"use client"

import { BookOpen, Clock, ChevronRight, Flame, Target } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useApp } from "@/lib/app-context"

export function ReadingTabScreen() {
  const { clubs, myProgress, readHistory, navigate } = useApp()
  const activeReadings = clubs.filter((c) => c.currentCycle?.stage === "reading" && c.currentCycle?.selectedBook)

  return (
    <div className="flex flex-col gap-5 px-4 pb-28 pt-6">
      <div className="animate-fade-down">
        <h1 className="font-serif text-2xl font-bold text-foreground">Lendo Agora</h1>
        <p className="text-sm text-muted-foreground mt-1">Suas leituras ativas e historico</p>
      </div>

      {/* Weekly goal card */}
      <div className="rounded-2xl bg-card p-5 border border-border shadow-sm animate-fade-up delay-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
              <Target className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-bold text-foreground">Meta Semanal</span>
          </div>
          <span className="text-sm font-bold text-primary">{myProgress.weeklyRead}/{myProgress.weeklyGoal} pag</span>
        </div>
        <Progress value={Math.min(100, Math.round((myProgress.weeklyRead / myProgress.weeklyGoal) * 100))} className="h-3 rounded-full" />
        <div className="flex items-center gap-2 mt-2">
          <Flame className="h-3.5 w-3.5 text-primary animate-streak-glow" />
          <span className="text-xs text-muted-foreground">
            {Math.round((myProgress.weeklyRead / myProgress.weeklyGoal) * 100) >= 100
              ? "Meta atingida! Continue assim!"
              : `Faltam ${myProgress.weeklyGoal - myProgress.weeklyRead} paginas`}
          </span>
        </div>
      </div>

      {/* Active readings */}
      {activeReadings.length > 0 && (
        <div className="animate-fade-up delay-200">
          <h2 className="mb-3 font-serif text-base font-bold text-foreground">Em andamento</h2>
          <div className="flex flex-col gap-3">
            {activeReadings.map((club, i) => {
              const book = club.currentCycle!.selectedBook!
              const member = club.members.find((m) => m.userId === "u1")
              const progress = member?.progress || 0
              return (
                <button
                  key={club.id}
                  onClick={() => navigate({ type: "reading-panel", clubId: club.id })}
                  className={`w-full text-left animate-fade-up`}
                  style={{ animationDelay: `${200 + i * 80}ms` }}
                >
                  <div className="flex items-center gap-3.5 rounded-2xl bg-card p-4 border border-border shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.98] group">
                    <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded-xl shadow-md transition-transform group-hover:scale-105" style={{ backgroundColor: book.cover }}>
                      <BookOpen className="h-5 w-5 text-card" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-card-foreground truncate">{book.title}</p>
                      <p className="text-xs text-muted-foreground">{book.author}</p>
                      <div className="mt-2.5 flex items-center gap-2">
                        <Progress value={progress} className="h-2 flex-1" />
                        <span className="text-xs font-bold text-primary">{progress}%</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge variant="secondary" className="text-[10px] px-2 py-0.5 rounded-full">{club.name}</Badge>
                        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock className="h-2.5 w-2.5" />{club.currentCycle!.daysLeft}d
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {activeReadings.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-16 animate-fade-up delay-200">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <BookOpen className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">Nenhuma leitura ativa</p>
            <p className="text-xs text-muted-foreground mt-1">Entre num clube e comece a ler!</p>
          </div>
        </div>
      )}

      {/* Read history */}
      <div className="animate-fade-up delay-300">
        <h2 className="mb-3 font-serif text-base font-bold text-foreground">Lidos recentemente</h2>
        <div className="flex flex-col gap-2">
          {readHistory.map((h, i) => (
            <div key={h.id} className={`flex items-center gap-3.5 rounded-2xl bg-card p-3.5 border border-border shadow-sm animate-fade-up`} style={{ animationDelay: `${300 + i * 60}ms` }}>
              <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm" style={{ backgroundColor: h.cover }}>
                <BookOpen className="h-3.5 w-3.5 text-card" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-card-foreground truncate">{h.title}</p>
                <p className="text-xs text-muted-foreground">{h.author} - {h.readIn}</p>
              </div>
              <div className="flex items-center text-xs text-primary font-medium">{"*".repeat(Math.round(h.rating))}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
