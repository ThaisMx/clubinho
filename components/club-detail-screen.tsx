"use client"

import { useState } from "react"
import {
  ArrowLeft, Share2, Settings, Users, BookOpen, Clock, CheckCircle2,
  MessageCircle, Crown, Shield, ChevronRight, Sparkles,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useApp } from "@/lib/app-context"
import type { CycleStage } from "@/lib/types"

interface ClubDetailScreenProps { clubId: string }

const stageOrder: CycleStage[] = ["theme", "suggestions", "voting", "reading", "discussion"]
const stageIcons: Record<CycleStage, React.ReactNode> = {
  theme: <Settings className="h-3.5 w-3.5" />,
  suggestions: <BookOpen className="h-3.5 w-3.5" />,
  voting: <CheckCircle2 className="h-3.5 w-3.5" />,
  reading: <BookOpen className="h-3.5 w-3.5" />,
  discussion: <MessageCircle className="h-3.5 w-3.5" />,
}

export function ClubDetailScreen({ clubId }: ClubDetailScreenProps) {
  const { clubs, readHistory, stageLabels, stageDescriptions, navigate, advanceStage, currentUser } = useApp()
  const club = clubs.find((c) => c.id === clubId)
  const [activeTab, setActiveTab] = useState("feed")
  const [shared, setShared] = useState(false)

  if (!club) return null

  const cycle = club.currentCycle
  const currentStageIndex = cycle ? stageOrder.indexOf(cycle.stage) : -1
  const isLeader = club.members.find((m) => m.userId === currentUser?.id)?.role === "leader"

  function handleShare() {
    const text = `Entre no clube "${club!.name}" no Clubinho! Codigo: ${club!.inviteCode}`
    if (navigator.share) { navigator.share({ title: club!.name, text }).catch(() => {}) }
    else { navigator.clipboard.writeText(text).catch(() => {}) }
    setShared(true)
    setTimeout(() => setShared(false), 2000)
  }

  function getCTA() {
    if (!cycle) return null
    const configs: Record<string, { icon: React.ReactNode; text: string; target: "suggestions" | "reading-panel" }> = {
      suggestions: { icon: <BookOpen className="mr-2 h-4 w-4" />, text: "Sugerir Livros", target: "suggestions" },
      voting: { icon: <CheckCircle2 className="mr-2 h-4 w-4" />, text: "Votar no Livro do Mes", target: "suggestions" },
      reading: { icon: <BookOpen className="mr-2 h-4 w-4" />, text: "Acompanhar Leitura", target: "reading-panel" },
      discussion: { icon: <MessageCircle className="mr-2 h-4 w-4" />, text: "Participar da Discussao", target: "reading-panel" },
    }
    const cfg = configs[cycle.stage]
    if (!cfg) return null
    return (
      <Button
        className="w-full rounded-2xl py-6 text-sm font-semibold shadow-md shadow-primary/15 transition-all hover:shadow-lg active:scale-[0.98]"
        onClick={() => navigate({ type: cfg.target, clubId })}
      >
        {cfg.icon}{cfg.text}
        <ChevronRight className="ml-auto h-4 w-4" />
      </Button>
    )
  }

  const roleIcons: Record<string, React.ReactNode> = {
    leader: <Crown className="h-3 w-3 text-primary" />,
    "co-leader": <Shield className="h-3 w-3 text-accent" />,
  }

  return (
    <div className="flex flex-col pb-28">
      {/* Header cover com blur overlay */}
      <div className="relative overflow-hidden" style={{ backgroundColor: club.coverColor }}>
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-card/5" />
        <div className="absolute -bottom-16 -left-10 h-32 w-32 rounded-full bg-card/5" />

        <div className="relative px-4 pb-7 pt-4">
          <div className="flex items-center justify-between animate-fade-down">
            <button
              onClick={() => navigate({ type: "home" })}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-card/15 glass transition-transform active:scale-90"
              aria-label="Voltar"
            >
              <ArrowLeft className="h-4 w-4 text-card" />
            </button>
            <div className="flex gap-2">
              <button
                onClick={handleShare}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-card/15 glass transition-all active:scale-90"
                aria-label="Compartilhar"
              >
                {shared ? <CheckCircle2 className="h-4 w-4 text-card animate-bounce-in" /> : <Share2 className="h-4 w-4 text-card" />}
              </button>
              {isLeader && (
                <button
                  onClick={() => advanceStage(clubId)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-card/15 glass transition-all active:scale-90"
                  aria-label="Avancar etapa"
                >
                  <Settings className="h-4 w-4 text-card" />
                </button>
              )}
            </div>
          </div>
          <div className="mt-5 animate-fade-up">
            <span className="text-4xl drop-shadow-md">{club.emoji}</span>
            <h1 className="mt-3 font-serif text-2xl font-bold text-card drop-shadow-sm">
              {club.name}
            </h1>
            <p className="mt-1.5 text-sm text-card/80 leading-relaxed">{club.description}</p>
            <div className="mt-3 flex items-center gap-2">
              <Badge variant="secondary" className="bg-card/15 text-card border-0 glass rounded-full">
                <Users className="mr-1 h-3 w-3" />{club.memberCount} membros
              </Badge>
              <Badge variant="secondary" className="bg-card/15 text-card border-0 glass rounded-full">
                {club.genre}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Stepper do ciclo */}
      {cycle && (
        <div className="px-4 py-5 animate-fade-up delay-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">
              {cycle.month} {cycle.theme ? `- ${cycle.theme}` : ""}
            </h3>
            <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted rounded-full px-2.5 py-1">
              <Clock className="h-3 w-3" />{cycle.daysLeft}d
            </span>
          </div>
          {/* Progress steps */}
          <div className="flex items-center gap-1">
            {stageOrder.map((stage, i) => {
              const isPast = i < currentStageIndex
              const isCurrent = i === currentStageIndex
              return (
                <div key={stage} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
                    isCurrent ? "bg-primary text-primary-foreground shadow-md shadow-primary/25 scale-110" :
                    isPast ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                  }`}>
                    {stageIcons[stage]}
                    {isCurrent && <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" style={{ animationDuration: "2s" }} />}
                  </div>
                  <span className={`text-[9px] text-center leading-tight ${
                    isCurrent ? "font-bold text-primary" : "text-muted-foreground"
                  }`}>
                    {stageLabels[stage]}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-primary/5 px-3 py-2.5 border border-primary/10">
            <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
            <p className="text-xs text-muted-foreground">{stageDescriptions[cycle.stage]}</p>
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="px-4 pb-3 animate-fade-up delay-200">{getCTA()}</div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="px-4 animate-fade-up delay-300">
        <TabsList className="w-full rounded-xl bg-muted/60">
          <TabsTrigger value="feed" className="flex-1 text-xs rounded-lg data-[state=active]:shadow-sm">Feed</TabsTrigger>
          <TabsTrigger value="members" className="flex-1 text-xs rounded-lg data-[state=active]:shadow-sm">Membros</TabsTrigger>
          <TabsTrigger value="history" className="flex-1 text-xs rounded-lg data-[state=active]:shadow-sm">Historico</TabsTrigger>
        </TabsList>

        <TabsContent value="feed" className="mt-4 flex flex-col gap-3">
          {cycle?.selectedBook && (
            <div className="flex items-center gap-3.5 rounded-2xl bg-card p-4 border border-border shadow-sm">
              <div className="flex h-16 w-12 items-center justify-center rounded-xl shadow-sm" style={{ backgroundColor: cycle.selectedBook.cover }}>
                <BookOpen className="h-5 w-5 text-card" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">Livro do mes</p>
                <p className="text-sm font-bold text-card-foreground mt-0.5">{cycle.selectedBook.title}</p>
                <p className="text-xs text-muted-foreground">{cycle.selectedBook.author}</p>
              </div>
            </div>
          )}
          {cycle?.suggestions && cycle.suggestions.length > 0 && (
            <div className="rounded-2xl bg-card p-4 border border-border shadow-sm">
              <h4 className="text-sm font-semibold text-card-foreground mb-3">Sugestoes ({cycle.suggestions.length})</h4>
              {cycle.suggestions.slice(0, 3).map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
                  <div>
                    <p className="text-sm text-card-foreground font-medium">{s.book.title}</p>
                    <p className="text-xs text-muted-foreground">por {s.suggestedBy}</p>
                  </div>
                  <Badge variant="outline" className="text-xs rounded-full">{s.votes} votos</Badge>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="members" className="mt-4 flex flex-col gap-2">
          {club.members.map((m, i) => (
            <div key={m.userId} className={`flex items-center gap-3 rounded-2xl bg-card p-3.5 border border-border shadow-sm animate-fade-up`} style={{ animationDelay: `${i * 60}ms` }}>
              <Avatar className="h-10 w-10 border border-border">
                {m.avatarUrl ? <AvatarImage src={m.avatarUrl} alt={m.name} /> :
                  <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">{m.avatar}</AvatarFallback>}
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-card-foreground">{m.name}</span>
                  {roleIcons[m.role]}
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <Progress value={m.progress} className="h-1.5 flex-1" />
                  <span className="text-[10px] font-medium text-primary">{m.progress}%</span>
                </div>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="history" className="mt-4 flex flex-col gap-3">
          {readHistory.filter((h) => h.club === club.name).map((h) => (
            <div key={h.id} className="flex items-center gap-3 rounded-2xl bg-card p-3.5 border border-border shadow-sm">
              <div className="flex h-14 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: h.cover }}>
                <BookOpen className="h-3.5 w-3.5 text-card" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-card-foreground">{h.title}</p>
                <p className="text-xs text-muted-foreground">{h.author} - {h.readIn}</p>
              </div>
              <div className="flex items-center text-xs text-primary font-medium">
                {"*".repeat(Math.round(h.rating))}
              </div>
            </div>
          ))}
          {readHistory.filter((h) => h.club === club.name).length === 0 && (
            <p className="py-12 text-center text-sm text-muted-foreground">Nenhum livro lido ainda neste clube.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
