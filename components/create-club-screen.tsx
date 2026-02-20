"use client"

import { useState } from "react"
import {
  ArrowLeft, Globe, Lock, Vote, Dice5, Crown, Copy, Check,
  BookOpen, ChevronRight, Sparkles, PartyPopper,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useApp } from "@/lib/app-context"
import type { SelectionMethod, ClubPrivacy } from "@/lib/types"

export function CreateClubScreen() {
  const { genres, navigate, createClub } = useApp()
  const [step, setStep] = useState(1)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [genre, setGenre] = useState("")
  const [privacy, setPrivacy] = useState<ClubPrivacy>("private")
  const [method, setMethod] = useState<SelectionMethod>("vote")
  const [maxSuggestions, setMaxSuggestions] = useState("3")
  const [created, setCreated] = useState(false)
  const [inviteCode, setInviteCode] = useState("")
  const [copied, setCopied] = useState(false)

  function handleCreate() {
    const code = createClub({ name: name.trim(), description: description.trim(), genre, privacy, method, maxSuggestions: parseInt(maxSuggestions) || 3 })
    setInviteCode(code)
    setCreated(true)
  }

  function handleCopy() {
    navigator.clipboard.writeText(inviteCode).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleShare() {
    const text = `Entre no meu clube "${name}" no Clubinho! Codigo: ${inviteCode}`
    if (navigator.share) { navigator.share({ title: name, text }).catch(() => {}) }
    else { handleCopy() }
  }

  // Success screen
  if (created) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 bg-background">
        <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-primary/10 animate-bounce-in">
          <PartyPopper className="h-12 w-12 text-primary" />
        </div>
        <div className="text-center animate-fade-up delay-200">
          <h1 className="font-serif text-2xl font-bold text-foreground">Clube criado!</h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">Compartilhe o codigo de convite com a galera</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-card px-6 py-5 border border-border shadow-lg animate-scale-in delay-300">
          <span className="font-mono text-2xl font-bold tracking-[0.2em] text-foreground">{inviteCode}</span>
          <button onClick={handleCopy} className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted transition-all active:scale-90">
            {copied ? <Check className="h-4 w-4 text-primary animate-bounce-in" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
          </button>
        </div>
        <div className="flex flex-col gap-3 w-full max-w-sm animate-fade-up delay-400">
          <Button onClick={handleShare} className="w-full rounded-2xl py-6 shadow-md shadow-primary/15">Compartilhar Link</Button>
          <Button variant="outline" onClick={() => navigate({ type: "home" })} className="w-full rounded-2xl py-6">Ir para o Inicio</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col pb-28">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-4 animate-fade-down">
        <button
          onClick={() => step === 1 ? navigate({ type: "home" }) : setStep(1)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-card border border-border shadow-sm transition-transform active:scale-90"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-4 w-4 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-serif text-lg font-bold text-foreground">Criar Clube</h1>
          <p className="text-xs text-muted-foreground">Passo {step} de 2</p>
        </div>
        <div className="flex gap-1.5">
          <div className={`h-1.5 w-10 rounded-full transition-all duration-500 ${step >= 1 ? "bg-primary" : "bg-muted"}`} />
          <div className={`h-1.5 w-10 rounded-full transition-all duration-500 ${step >= 2 ? "bg-primary" : "bg-muted"}`} />
        </div>
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="flex flex-col gap-5 px-4 pt-2 page-enter">
          <div className="animate-fade-up delay-100">
            <label className="mb-2 block text-sm font-semibold text-foreground">Nome do Clube</label>
            <Input placeholder="Ex: Leitores Noturnos" value={name} onChange={(e) => setName(e.target.value)} className="rounded-2xl py-6 text-base" autoFocus />
          </div>
          <div className="animate-fade-up delay-150">
            <label className="mb-2 block text-sm font-semibold text-foreground">Descricao</label>
            <Textarea placeholder="Conta um pouco sobre o clube..." value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-2xl min-h-[100px]" rows={3} />
          </div>
          <div className="animate-fade-up delay-200">
            <label className="mb-2 block text-sm font-semibold text-foreground">Genero principal</label>
            <div className="flex flex-wrap gap-2">
              {genres.slice(0, 8).map((g) => (
                <button
                  key={g}
                  onClick={() => setGenre(genre === g ? "" : g)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    genre === g ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "bg-card text-muted-foreground border border-border"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={() => setStep(2)} disabled={!name.trim()} className="mt-3 rounded-2xl py-6 shadow-md shadow-primary/15 animate-fade-up delay-300">
            Proximo <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="flex flex-col gap-5 px-4 pt-2 page-enter">
          <div className="animate-fade-up delay-100">
            <label className="mb-2.5 block text-sm font-semibold text-foreground">Privacidade</label>
            <div className="flex gap-3">
              {[
                { value: "private" as ClubPrivacy, icon: Lock, label: "Privado", desc: "Apenas convidados" },
                { value: "public" as ClubPrivacy, icon: Globe, label: "Publico", desc: "Qualquer pessoa" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setPrivacy(opt.value)}
                  className={`flex flex-1 items-center gap-3 rounded-2xl p-4 border transition-all duration-200 active:scale-[0.98] ${
                    privacy === opt.value ? "bg-primary/5 border-primary shadow-sm" : "bg-card border-border"
                  }`}
                >
                  <opt.icon className={`h-5 w-5 ${privacy === opt.value ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-foreground">{opt.label}</p>
                    <p className="text-[10px] text-muted-foreground">{opt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="animate-fade-up delay-200">
            <label className="mb-2.5 block text-sm font-semibold text-foreground">Como escolher o livro do mes?</label>
            <div className="flex flex-col gap-2.5">
              {[
                { value: "vote" as SelectionMethod, icon: Vote, label: "Votacao", desc: "Membros votam e o mais votado ganha" },
                { value: "raffle" as SelectionMethod, icon: Dice5, label: "Sorteio", desc: "Sorteio aleatorio entre as sugestoes" },
                { value: "leader" as SelectionMethod, icon: Crown, label: "Lider decide", desc: "O lider escolhe o livro do mes" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setMethod(opt.value)}
                  className={`flex items-center gap-3.5 rounded-2xl p-4 border transition-all duration-200 active:scale-[0.98] ${
                    method === opt.value ? "bg-primary/5 border-primary shadow-sm" : "bg-card border-border"
                  }`}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    method === opt.value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  }`}>
                    <opt.icon className="h-5 w-5" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-sm font-semibold text-foreground">{opt.label}</p>
                    <p className="text-[10px] text-muted-foreground">{opt.desc}</p>
                  </div>
                  {method === opt.value && <Badge className="text-[10px] rounded-full">Selecionado</Badge>}
                </button>
              ))}
            </div>
          </div>

          <div className="animate-fade-up delay-300">
            <label className="mb-2 block text-sm font-semibold text-foreground">Sugestoes por pessoa</label>
            <div className="flex gap-2.5">
              {["1", "2", "3", "5"].map((n) => (
                <button
                  key={n}
                  onClick={() => setMaxSuggestions(n)}
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold transition-all duration-200 active:scale-90 ${
                    maxSuggestions === n ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "bg-card text-muted-foreground border border-border"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <Button onClick={handleCreate} className="mt-3 rounded-2xl py-6 shadow-md shadow-primary/15 animate-fade-up delay-400">
            <Sparkles className="mr-2 h-4 w-4" />Criar Clube
          </Button>
        </div>
      )}
    </div>
  )
}
