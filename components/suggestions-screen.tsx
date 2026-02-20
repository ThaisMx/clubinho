"use client"

import { useState, useRef } from "react"
import {
  ArrowLeft, BookOpen, ThumbsUp, Dice5, Plus, X, Sparkles, Trophy, ChevronRight,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useApp } from "@/lib/app-context"
import type { BookSuggestion } from "@/lib/types"

interface SuggestionsScreenProps { clubId: string }

export function SuggestionsScreen({ clubId }: SuggestionsScreenProps) {
  const { clubs, navigate, addSuggestion, toggleVote, runRaffle, advanceStage } = useApp()
  const club = clubs.find((c) => c.id === clubId)
  const cycle = club?.currentCycle
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [showRaffleResult, setShowRaffleResult] = useState(false)
  const [raffleWinner, setRaffleWinner] = useState<BookSuggestion | null>(null)
  const [isRaffling, setIsRaffling] = useState(false)
  const [raffleDisplay, setRaffleDisplay] = useState<string>("")
  const titleRef = useRef<HTMLInputElement>(null)

  if (!club || !cycle) return null

  const isVoting = cycle.stage === "voting"
  const isSuggesting = cycle.stage === "suggestions"
  const isRaffleMethod = cycle.selectionMethod === "raffle"

  function handleAddSuggestion() {
    if (!title.trim()) return
    addSuggestion(clubId, title.trim(), author.trim())
    setTitle(""); setAuthor(""); setShowForm(false)
  }

  function handleRaffle() {
    if (cycle!.suggestions.length === 0) return
    setIsRaffling(true); setShowRaffleResult(false)
    let count = 0
    const sug = cycle!.suggestions
    const interval = setInterval(() => {
      const random = sug[Math.floor(Math.random() * sug.length)]
      setRaffleDisplay(random.book.title)
      count++
      if (count > 15) {
        clearInterval(interval)
        const winner = runRaffle(clubId)
        if (winner) { setRaffleWinner(winner); setRaffleDisplay(winner.book.title) }
        setIsRaffling(false); setShowRaffleResult(true)
      }
    }, 120)
  }

  const sorted = [...(cycle.suggestions || [])].sort((a, b) => b.votes - a.votes)

  return (
    <div className="flex flex-col pb-28">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-4 animate-fade-down">
        <button
          onClick={() => navigate({ type: "club", clubId })}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-card border border-border shadow-sm transition-transform active:scale-90"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-4 w-4 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-serif text-lg font-bold text-foreground">{isVoting ? "Votacao" : "Sugestoes"}</h1>
          <p className="text-xs text-muted-foreground">{cycle.theme || club.genre} - {cycle.month}</p>
        </div>
        {isRaffleMethod && (
          <Badge variant="secondary" className="gap-1 rounded-full"><Dice5 className="h-3 w-3" />Sorteio</Badge>
        )}
      </div>

      {/* Raffle animation */}
      {isRaffling && (
        <div className="mx-4 mb-4 overflow-hidden rounded-2xl bg-primary p-8 text-center shadow-xl shadow-primary/30 animate-scale-in">
          <Dice5 className="mx-auto mb-3 h-12 w-12 text-primary-foreground animate-spin-slow" />
          <p className="text-sm text-primary-foreground/80">Sorteando...</p>
          <h2 className="mt-2 font-serif text-xl font-bold text-primary-foreground animate-pulse-soft">{raffleDisplay}</h2>
        </div>
      )}

      {/* Raffle result */}
      {showRaffleResult && raffleWinner && !isRaffling && (
        <div className="mx-4 mb-4 overflow-hidden rounded-2xl bg-primary p-8 text-center shadow-xl shadow-primary/30 animate-bounce-in">
          <Trophy className="mx-auto mb-3 h-12 w-12 text-primary-foreground" />
          <p className="text-sm text-primary-foreground/80">Livro sorteado!</p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-primary-foreground">{raffleWinner.book.title}</h2>
          <p className="mt-1 text-sm text-primary-foreground/70">{raffleWinner.book.author}</p>
          <Button variant="secondary" className="mt-5 rounded-xl shadow-md" onClick={() => navigate({ type: "club", clubId })}>
            Ver Clube <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Suggestion list */}
      <div className="flex flex-col gap-2.5 px-4">
        {sorted.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-16 animate-fade-up">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <BookOpen className="h-8 w-8 text-muted-foreground/40" />
            </div>
            <p className="text-sm text-muted-foreground">Nenhuma sugestao ainda. Seja o primeiro!</p>
          </div>
        )}
        {sorted.map((suggestion, index) => (
          <div
            key={suggestion.id}
            className={`flex items-center gap-3.5 rounded-2xl bg-card p-3.5 border border-border shadow-sm transition-all duration-200 hover:shadow-md animate-fade-up`}
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div className="relative">
              <div className="flex h-16 w-12 items-center justify-center rounded-xl shadow-sm" style={{ backgroundColor: suggestion.book.cover }}>
                <BookOpen className="h-4 w-4 text-card" />
              </div>
              {isVoting && index === 0 && sorted[0].votes > 0 && (
                <div className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-md animate-bounce-in">1</div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-card-foreground truncate">{suggestion.book.title}</p>
              <p className="text-xs text-muted-foreground">{suggestion.book.author} - por {suggestion.suggestedBy}</p>
            </div>
            {isVoting && (
              <button
                onClick={() => toggleVote(clubId, suggestion.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-3.5 py-2 transition-all duration-200 active:scale-90 ${
                  suggestion.hasVoted ? "bg-primary/10 text-primary shadow-inner" : "bg-muted text-muted-foreground"
                }`}
              >
                <ThumbsUp className={`h-4 w-4 transition-transform ${suggestion.hasVoted ? "fill-primary scale-110" : ""}`} />
                <span className="text-xs font-bold">{suggestion.votes}</span>
              </button>
            )}
            {isSuggesting && (
              <Badge variant="outline" className="text-xs rounded-full">{suggestion.votes} votos</Badge>
            )}
          </div>
        ))}
      </div>

      {/* New suggestion form */}
      {showForm && (
        <div className="mx-4 mt-4 rounded-2xl bg-card p-5 border border-border shadow-lg animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-card-foreground">Nova Sugestao</h3>
            <button onClick={() => setShowForm(false)} className="rounded-full p-1 hover:bg-muted transition-colors">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="flex flex-col gap-3">
            <Input ref={titleRef} placeholder="Titulo do livro" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl" autoFocus />
            <Input placeholder="Autor(a)" value={author} onChange={(e) => setAuthor(e.target.value)} className="rounded-xl" onKeyDown={(e) => { if (e.key === "Enter") handleAddSuggestion() }} />
            <Button onClick={handleAddSuggestion} disabled={!title.trim()} className="rounded-xl shadow-md shadow-primary/15">
              <Sparkles className="mr-2 h-4 w-4" />Sugerir
            </Button>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 px-4 pt-5 animate-fade-up delay-200">
        {isSuggesting && !showForm && (
          <Button onClick={() => setShowForm(true)} className="flex-1 rounded-2xl py-6 shadow-md shadow-primary/15">
            <Plus className="mr-2 h-4 w-4" />Sugerir Livro
          </Button>
        )}
        {isVoting && !isRaffleMethod && sorted.length > 0 && (
          <Button onClick={() => advanceStage(clubId)} variant="outline" className="flex-1 rounded-2xl py-6">Encerrar Votacao</Button>
        )}
        {(isSuggesting || isVoting) && isRaffleMethod && sorted.length > 0 && (
          <Button onClick={handleRaffle} variant="outline" className="flex-1 rounded-2xl py-6" disabled={isRaffling}>
            <Dice5 className="mr-2 h-4 w-4" />Sortear
          </Button>
        )}
      </div>
    </div>
  )
}
