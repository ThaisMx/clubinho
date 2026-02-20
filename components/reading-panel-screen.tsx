"use client"

import { useState } from "react"
import {
  ArrowLeft, BookOpen, MessageCircle, Quote as QuoteIcon, Target,
  ChevronDown, ChevronUp, Heart, AlertTriangle, Send, Plus, X, CheckCircle2,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useApp } from "@/lib/app-context"

interface ReadingPanelScreenProps { clubId: string }

export function ReadingPanelScreen({ clubId }: ReadingPanelScreenProps) {
  const {
    clubs, discussions, quotes, myProgress, currentUser, navigate,
    updateReadingProgress, addDiscussion, addReply, toggleLikeDiscussion, addQuote, toggleLikeQuote,
  } = useApp()
  const club = clubs.find((c) => c.id === clubId)
  const book = club?.currentCycle?.selectedBook
  const [activeTab, setActiveTab] = useState("progress")
  const [pageInput, setPageInput] = useState("")
  const [expandedDiscussion, setExpandedDiscussion] = useState<string | null>(null)
  const [revealedSpoilers, setRevealedSpoilers] = useState<Set<string>>(new Set())
  const [newComment, setNewComment] = useState("")
  const [isSpoiler, setIsSpoiler] = useState(false)
  const [chapterInput, setChapterInput] = useState("")
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState("")
  const [showQuoteForm, setShowQuoteForm] = useState(false)
  const [quoteText, setQuoteText] = useState("")
  const [quotePage, setQuotePage] = useState("")
  const [checkInSuccess, setCheckInSuccess] = useState(false)

  if (!club || !book) return null

  const percentage = Math.round((myProgress.currentPage / book.pages) * 100)
  const weeklyProgress = Math.round((myProgress.weeklyRead / myProgress.weeklyGoal) * 100)

  function handleCheckIn() {
    const page = parseInt(pageInput)
    if (!isNaN(page) && page >= 0 && page <= book!.pages) {
      updateReadingProgress(page)
      setPageInput("")
      setCheckInSuccess(true)
      setTimeout(() => setCheckInSuccess(false), 2000)
    }
  }

  function handleAddComment() {
    if (!newComment.trim()) return
    addDiscussion(newComment.trim(), isSpoiler, chapterInput || undefined)
    setNewComment(""); setIsSpoiler(false); setChapterInput("")
  }

  function handleReply(discussionId: string) {
    if (!replyText.trim()) return
    addReply(discussionId, replyText.trim())
    setReplyText(""); setReplyingTo(null)
  }

  function handleAddQuote() {
    if (!quoteText.trim()) return
    addQuote(quoteText.trim(), parseInt(quotePage) || 0)
    setQuoteText(""); setQuotePage(""); setShowQuoteForm(false)
  }

  function toggleSpoiler(id: string) {
    setRevealedSpoilers((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next })
  }

  return (
    <div className="flex flex-col pb-28">
      {/* Book hero header */}
      <div className="relative overflow-hidden" style={{ backgroundColor: book.cover }}>
        <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-card/5" />
        <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-card/5" />
        <div className="relative px-4 pb-8 pt-4">
          <button
            onClick={() => navigate({ type: "club", clubId })}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-card/15 glass transition-transform active:scale-90 animate-fade-down"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-4 w-4 text-card" />
          </button>
          <div className="mt-5 flex gap-4 animate-fade-up delay-100">
            <div className="flex h-28 w-20 items-center justify-center rounded-xl bg-card/20 shadow-lg">
              <BookOpen className="h-8 w-8 text-card" />
            </div>
            <div className="flex-1">
              <h1 className="font-serif text-xl font-bold text-card leading-tight drop-shadow-sm">{book.title}</h1>
              <p className="text-sm text-card/80 mt-1">{book.author}</p>
              <p className="mt-1.5 text-xs text-card/60">{book.pages} paginas - {book.genre}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 py-5 animate-fade-up delay-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-foreground">Seu progresso</span>
          <span className="text-lg font-bold text-primary">{percentage}%</span>
        </div>
        <Progress value={percentage} className="h-3 rounded-full" />
        <p className="mt-1.5 text-xs text-muted-foreground">Pagina {myProgress.currentPage} de {book.pages}</p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="px-4 animate-fade-up delay-300">
        <TabsList className="w-full rounded-xl bg-muted/60">
          <TabsTrigger value="progress" className="flex-1 text-xs rounded-lg gap-1 data-[state=active]:shadow-sm">
            <Target className="h-3.5 w-3.5" />Progresso
          </TabsTrigger>
          <TabsTrigger value="discussions" className="flex-1 text-xs rounded-lg gap-1 data-[state=active]:shadow-sm">
            <MessageCircle className="h-3.5 w-3.5" />Chat
          </TabsTrigger>
          <TabsTrigger value="quotes" className="flex-1 text-xs rounded-lg gap-1 data-[state=active]:shadow-sm">
            <QuoteIcon className="h-3.5 w-3.5" />Quotes
          </TabsTrigger>
        </TabsList>

        {/* Progress tab */}
        <TabsContent value="progress" className="mt-4 flex flex-col gap-4">
          {/* Check-in card */}
          <div className="rounded-2xl bg-card p-5 border border-border shadow-sm">
            <h3 className="text-sm font-bold text-card-foreground mb-3">Check-in de leitura</h3>
            <div className="flex gap-2.5">
              <Input
                type="number"
                placeholder={`Pagina atual (max ${book.pages})`}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                className="rounded-xl"
                min={0} max={book.pages}
                onKeyDown={(e) => { if (e.key === "Enter") handleCheckIn() }}
              />
              <Button onClick={handleCheckIn} className="rounded-xl shrink-0 shadow-sm" disabled={!pageInput}>
                {checkInSuccess ? <><CheckCircle2 className="mr-1.5 h-4 w-4" />Salvo!</> : "Salvar"}
              </Button>
            </div>
            {checkInSuccess && (
              <p className="mt-2.5 text-xs text-primary font-semibold animate-bounce-in">Progresso atualizado!</p>
            )}
          </div>

          {/* Weekly goal */}
          <div className="rounded-2xl bg-card p-5 border border-border shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-card-foreground">Meta Semanal</h3>
              <Badge variant="secondary" className="text-xs rounded-full">{myProgress.weeklyRead}/{myProgress.weeklyGoal} pag.</Badge>
            </div>
            <Progress value={Math.min(100, weeklyProgress)} className="h-2.5 rounded-full" />
            <p className="mt-2 text-xs text-muted-foreground">
              {weeklyProgress >= 100 ? "Meta atingida esta semana!" : `Faltam ${myProgress.weeklyGoal - myProgress.weeklyRead} paginas para a meta.`}
            </p>
          </div>

          {/* Member ranking */}
          <div className="rounded-2xl bg-card p-5 border border-border shadow-sm">
            <h3 className="text-sm font-bold text-card-foreground mb-3">Progresso do Clube</h3>
            {[...club.members].sort((a, b) => b.progress - a.progress).map((m, i) => (
              <div key={m.userId} className={`flex items-center gap-3 py-2.5 border-b border-border/50 last:border-0 animate-fade-up`} style={{ animationDelay: `${i * 50}ms` }}>
                <span className={`text-xs font-bold w-5 text-center ${i === 0 ? "text-primary" : "text-muted-foreground"}`}>{i + 1}</span>
                <Avatar className="h-8 w-8 border border-border">
                  {m.avatarUrl ? <AvatarImage src={m.avatarUrl} alt={m.name} /> :
                    <AvatarFallback className="bg-secondary text-secondary-foreground text-[10px] font-bold">{m.avatar}</AvatarFallback>}
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-card-foreground">{m.name}</span>
                    <span className="text-xs font-bold text-primary">{m.progress}%</span>
                  </div>
                  <Progress value={m.progress} className="mt-1.5 h-1.5" />
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Discussions tab */}
        <TabsContent value="discussions" className="mt-4 flex flex-col gap-3">
          <div className="rounded-2xl bg-card p-4 border border-border shadow-sm">
            <Textarea
              placeholder="Compartilhe seus pensamentos..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="rounded-xl text-sm min-h-[60px] border-0 bg-muted/50 focus-visible:ring-1"
              rows={2}
            />
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSpoiler(!isSpoiler)}
                  className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] font-semibold transition-all active:scale-95 ${
                    isSpoiler ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <AlertTriangle className="h-3 w-3" />Spoiler
                </button>
                <Input placeholder="Cap." value={chapterInput} onChange={(e) => setChapterInput(e.target.value)} className="h-7 w-16 rounded-lg px-2 text-[10px]" />
              </div>
              <Button size="sm" className="rounded-xl h-8 px-4 shadow-sm" disabled={!newComment.trim()} onClick={handleAddComment}>
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {discussions.map((d, i) => {
            const isExpanded = expandedDiscussion === d.id
            const isSpoilerHidden = d.spoiler && !revealedSpoilers.has(d.id)
            return (
              <div key={d.id} className={`rounded-2xl bg-card p-4 border border-border shadow-sm animate-fade-up`} style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <Avatar className="h-8 w-8 border border-border">
                    {d.avatarUrl ? <AvatarImage src={d.avatarUrl} alt={d.author} /> :
                      <AvatarFallback className="bg-secondary text-secondary-foreground text-[10px] font-bold">{d.avatar}</AvatarFallback>}
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-card-foreground">{d.author}</span>
                      {d.chapter && <Badge variant="outline" className="text-[10px] px-1.5 py-0 rounded-full">{d.chapter}</Badge>}
                    </div>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">
                    {new Date(d.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                  </span>
                </div>

                {isSpoilerHidden ? (
                  <button onClick={() => toggleSpoiler(d.id)} className="flex items-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-xs text-destructive w-full transition-all active:scale-[0.98]">
                    <AlertTriangle className="h-3.5 w-3.5" />Conteudo com spoiler - toque para revelar
                  </button>
                ) : (
                  <p className="text-sm text-card-foreground leading-relaxed">
                    {d.spoiler && <Badge variant="destructive" className="mr-1.5 text-[10px] px-1.5 py-0 rounded-full">SPOILER</Badge>}
                    {d.content}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-4">
                  <button onClick={() => toggleLikeDiscussion(d.id)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-all active:scale-90">
                    <Heart className={`h-3.5 w-3.5 transition-colors ${d.likes > 0 ? "text-primary" : ""}`} />{d.likes}
                  </button>
                  <button onClick={() => setReplyingTo(replyingTo === d.id ? null : d.id)} className="text-xs text-muted-foreground hover:text-primary transition-colors">Responder</button>
                  {d.replies.length > 0 && (
                    <button onClick={() => setExpandedDiscussion(isExpanded ? null : d.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                      <MessageCircle className="h-3.5 w-3.5" />{d.replies.length}
                      {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    </button>
                  )}
                </div>

                {replyingTo === d.id && (
                  <div className="mt-3 flex gap-2 animate-fade-up">
                    <Input placeholder="Sua resposta..." value={replyText} onChange={(e) => setReplyText(e.target.value)} className="rounded-xl text-xs h-9" autoFocus onKeyDown={(e) => { if (e.key === "Enter") handleReply(d.id) }} />
                    <Button size="sm" className="rounded-xl h-9 px-3 shadow-sm" disabled={!replyText.trim()} onClick={() => handleReply(d.id)}>
                      <Send className="h-3 w-3" />
                    </Button>
                  </div>
                )}

                {isExpanded && (
                  <div className="mt-3 flex flex-col gap-2.5 border-l-2 border-primary/20 pl-3 animate-fade-up">
                    {d.replies.map((r) => (
                      <div key={r.id} className="flex gap-2.5">
                        <Avatar className="h-6 w-6 shrink-0 border border-border">
                          {r.avatarUrl ? <AvatarImage src={r.avatarUrl} alt={r.author} /> :
                            <AvatarFallback className="bg-muted text-muted-foreground text-[8px] font-bold">{r.avatar}</AvatarFallback>}
                        </Avatar>
                        <div>
                          <span className="text-[10px] font-bold text-card-foreground">{r.author}</span>
                          <p className="text-xs text-muted-foreground mt-0.5">{r.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </TabsContent>

        {/* Quotes tab */}
        <TabsContent value="quotes" className="mt-4 flex flex-col gap-3">
          {showQuoteForm ? (
            <div className="rounded-2xl bg-card p-5 border border-border shadow-lg animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-card-foreground">Nova Quote</h3>
                <button onClick={() => setShowQuoteForm(false)} className="rounded-full p-1 hover:bg-muted transition-colors"><X className="h-4 w-4 text-muted-foreground" /></button>
              </div>
              <Textarea placeholder="Digite o trecho do livro..." value={quoteText} onChange={(e) => setQuoteText(e.target.value)} className="rounded-xl text-sm min-h-[80px]" rows={3} />
              <div className="flex gap-2.5 mt-3">
                <Input type="number" placeholder="Pagina" value={quotePage} onChange={(e) => setQuotePage(e.target.value)} className="rounded-xl w-24" />
                <Button onClick={handleAddQuote} disabled={!quoteText.trim()} className="flex-1 rounded-xl shadow-sm">Salvar</Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setShowQuoteForm(true)} className="rounded-2xl py-5">
              <Plus className="mr-2 h-4 w-4" />Adicionar Quote
            </Button>
          )}

          {quotes.map((q, i) => (
            <div key={q.id} className={`rounded-2xl bg-card p-5 border border-border shadow-sm animate-fade-up`} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex gap-3">
                <QuoteIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary/30" />
                <p className="font-serif text-sm italic text-card-foreground leading-relaxed">{q.text}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground">Pag. {q.page} - {q.savedBy}</span>
                <button onClick={() => toggleLikeQuote(q.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-all active:scale-90">
                  <Heart className={`h-3.5 w-3.5 ${q.likes > 0 ? "text-primary fill-primary/30" : ""}`} />{q.likes}
                </button>
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
