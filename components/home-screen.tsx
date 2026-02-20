"use client"

import { Flame, ChevronRight, Plus, BookOpen, Users, Clock, Sparkles } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useApp } from "@/lib/app-context"

export function HomeScreen() {
  const { currentUser, clubs, myProgress, stageLabels, navigate } = useApp()
  if (!currentUser) return null

  const activeClub = clubs.find((c) => c.currentCycle?.stage === "reading")
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite"

  return (
    <div className="flex flex-col gap-5 px-4 pb-28 pt-6">
      {/* Header com saudacao e streak */}
      <header className="flex items-center justify-between animate-fade-down">
        <div>
          <p className="text-sm text-muted-foreground">{greeting},</p>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            {currentUser.name.split(" ")[0]}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {/* Streak badge animated */}
          <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-2 animate-streak-glow">
            <Flame className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-primary">
              {currentUser.streak}
            </span>
          </div>
          <Avatar
            className="h-10 w-10 cursor-pointer border-2 border-primary shadow-md shadow-primary/10 transition-transform hover:scale-105 active:scale-95"
            onClick={() => navigate({ type: "profile" })}
          >
            {currentUser.avatarUrl ? (
              <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
            ) : (
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-bold">
                {currentUser.avatar}
              </AvatarFallback>
            )}
          </Avatar>
        </div>
      </header>

      {/* Card de leitura atual -- hero card */}
      {activeClub?.currentCycle?.selectedBook && (
        <button
          onClick={() => navigate({ type: "reading-panel", clubId: activeClub.id })}
          className="w-full text-left animate-fade-up delay-100"
        >
          <div className="overflow-hidden rounded-2xl shadow-lg shadow-primary/10 border border-border relative group">
            {/* Background color strip */}
            <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundColor: activeClub.currentCycle.selectedBook.cover }} />
            <div className="relative flex gap-4 p-5">
              <div
                className="flex h-32 w-22 shrink-0 items-center justify-center rounded-xl shadow-md transition-transform group-hover:scale-105 group-active:scale-95"
                style={{ backgroundColor: activeClub.currentCycle.selectedBook.cover }}
              >
                <BookOpen className="h-8 w-8 text-card" />
              </div>
              <div className="flex flex-1 flex-col justify-between py-0.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                      Lendo agora
                    </span>
                    <Sparkles className="h-3 w-3 text-primary animate-pulse-soft" />
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-bold text-foreground leading-tight">
                    {activeClub.currentCycle.selectedBook.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {activeClub.currentCycle.selectedBook.author}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 mt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Pag. {myProgress.currentPage}/{myProgress.totalPages}
                    </span>
                    <span className="text-sm font-bold text-primary">
                      {myProgress.percentage}%
                    </span>
                  </div>
                  <div className="relative">
                    <Progress value={myProgress.percentage} className="h-2.5 rounded-full" />
                  </div>
                </div>
              </div>
              <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
            </div>
            <div className="flex items-center gap-2 border-t border-border/50 bg-muted/30 px-5 py-2.5">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {activeClub.currentCycle.daysLeft} dias restantes no ciclo
              </span>
            </div>
          </div>
        </button>
      )}

      {/* Stats rapidas */}
      <div className="grid grid-cols-3 gap-3 animate-fade-up delay-200">
        {[
          { value: currentUser.booksRead, label: "Livros lidos", color: "text-foreground" },
          { value: clubs.length, label: "Clubes", color: "text-foreground" },
          { value: currentUser.streak, label: "Streak", color: "text-primary" },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className={`flex flex-col items-center gap-1 rounded-2xl bg-card p-3.5 border border-border shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] ${i === 0 ? "" : i === 1 ? "" : ""}`}
          >
            <span className={`text-xl font-bold ${stat.color}`}>{stat.value}</span>
            <span className="text-[10px] text-muted-foreground font-medium">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Titulo da secao de clubes */}
      <div className="flex items-center justify-between animate-fade-up delay-300">
        <h2 className="font-serif text-lg font-bold text-foreground">
          Seus Clubes
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ type: "create-club" })}
          className="text-primary rounded-xl gap-1 hover:bg-primary/10"
        >
          <Plus className="h-4 w-4" />
          Criar
        </Button>
      </div>

      {/* Lista de clubes com stagger */}
      <div className="flex flex-col gap-3">
        {clubs.map((club, i) => (
          <button
            key={club.id}
            onClick={() => navigate({ type: "club", clubId: club.id })}
            className={`w-full text-left animate-fade-up`}
            style={{ animationDelay: `${350 + i * 80}ms` }}
          >
            <div className="flex items-center gap-3.5 rounded-2xl bg-card p-4 shadow-sm border border-border transition-all duration-200 hover:shadow-md hover:border-primary/20 active:scale-[0.98] press">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm"
                style={{ backgroundColor: club.coverColor + "20" }}
              >
                {club.emoji}
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-card-foreground">
                    {club.name}
                  </h3>
                  {club.currentCycle && (
                    <Badge variant="secondary" className="text-[10px] px-2 py-0.5 rounded-full">
                      {stageLabels[club.currentCycle.stage]}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {club.memberCount}
                  </span>
                  <span>{club.currentCycle?.theme || club.genre}</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
            </div>
          </button>
        ))}

        {clubs.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-16 animate-fade-up">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <BookOpen className="h-8 w-8 text-muted-foreground/40" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">Nenhum clube ainda</p>
              <p className="text-xs text-muted-foreground mt-1">Crie o seu ou explore os publicos</p>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate({ type: "explore" })}
              className="rounded-xl"
            >
              Explorar clubes
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
