"use client"

import { useState } from "react"
import { Search, Users, TrendingUp, Sparkles, Check, BookOpen } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useApp } from "@/lib/app-context"

export function ExploreScreen() {
  const { publicClubs, genres, currentUser, navigate, joinClub } = useApp()
  const [search, setSearch] = useState("")
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null)
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set())

  const filtered = publicClubs.filter((c) => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())
    const matchGenre = !selectedGenre || c.genre === selectedGenre
    return matchSearch && matchGenre
  })

  const trending = [...publicClubs].sort((a, b) => b.memberCount - a.memberCount).slice(0, 3)

  function handleJoin(clubId: string) {
    joinClub(clubId)
    setJoinedIds((prev) => new Set(prev).add(clubId))
  }

  return (
    <div className="flex flex-col gap-5 px-4 pb-28 pt-6">
      <div className="animate-fade-down">
        <h1 className="font-serif text-2xl font-bold text-foreground">Explorar</h1>
        <p className="text-sm text-muted-foreground mt-1">Descubra clubes e encontre sua galera</p>
      </div>

      {/* Search bar premium */}
      <div className="relative animate-fade-up delay-100">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar clubes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-2xl pl-11 py-6 bg-card border-border shadow-sm focus:shadow-md focus:border-primary/30 transition-all"
        />
      </div>

      {/* Genre pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 no-scrollbar animate-fade-up delay-150">
        <button
          onClick={() => setSelectedGenre(null)}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 ${
            !selectedGenre ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "bg-card text-muted-foreground border border-border"
          }`}
        >
          Todos
        </button>
        {genres.slice(0, 8).map((g) => (
          <button
            key={g}
            onClick={() => setSelectedGenre(selectedGenre === g ? null : g)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 ${
              selectedGenre === g ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "bg-card text-muted-foreground border border-border"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Trending section */}
      {trending.length > 0 && (
        <div className="animate-fade-up delay-200">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
              <TrendingUp className="h-3.5 w-3.5 text-primary" />
            </div>
            <h2 className="font-serif text-base font-bold text-foreground">Em Alta</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
            {trending.map((club, i) => (
              <button
                key={club.id}
                onClick={() => handleJoin(club.id)}
                className={`flex w-44 shrink-0 flex-col overflow-hidden rounded-2xl bg-card border border-border text-left shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.97] animate-slide-in-right`}
                style={{ animationDelay: `${200 + i * 100}ms` }}
              >
                <div className="relative flex h-24 items-center justify-center text-3xl" style={{ backgroundColor: club.coverColor }}>
                  <span className="drop-shadow-md">{club.emoji}</span>
                  {/* Decorative circle */}
                  <div className="absolute -bottom-3 -right-3 h-12 w-12 rounded-full bg-card/10" />
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-bold text-card-foreground truncate">{club.name}</h3>
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />{club.memberCount} membros
                  </div>
                  <Badge variant="secondary" className="mt-2 text-[10px] rounded-full">{club.genre}</Badge>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Match de clubes */}
      {currentUser && (
        <div className="rounded-2xl bg-primary/5 p-4 border border-primary/10 animate-fade-up delay-300">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <h3 className="text-sm font-bold text-foreground">Match pra voce</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-3">Baseado nos seus generos favoritos:</p>
          <div className="flex gap-2 flex-wrap">
            {publicClubs.slice(0, 2).map((c) => (
              <Badge key={c.id} variant="outline" className="text-xs rounded-full py-1 px-3">{c.emoji} {c.name}</Badge>
            ))}
          </div>
        </div>
      )}

      {/* Lista de clubes */}
      <div className="animate-fade-up delay-400">
        <h2 className="mb-3 font-serif text-base font-bold text-foreground">Clubes Abertos</h2>
        <div className="flex flex-col gap-3">
          {filtered.map((club, i) => {
            const hasJoined = joinedIds.has(club.id)
            return (
              <div
                key={club.id}
                className={`flex items-center gap-3.5 rounded-2xl bg-card p-4 border border-border shadow-sm transition-all duration-200 hover:shadow-md animate-fade-up`}
                style={{ animationDelay: `${400 + i * 60}ms` }}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm" style={{ backgroundColor: club.coverColor + "20" }}>
                  {club.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-card-foreground truncate">{club.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-1">{club.description}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Users className="h-3 w-3" />{club.memberCount}
                    </span>
                    <Badge variant="secondary" className="text-[10px] px-2 py-0 rounded-full">{club.genre}</Badge>
                  </div>
                </div>
                {hasJoined ? (
                  <Button size="sm" variant="outline" className="rounded-full text-xs shrink-0 gap-1" disabled>
                    <Check className="h-3 w-3" />Entrou
                  </Button>
                ) : (
                  <Button size="sm" className="rounded-full text-xs shrink-0 shadow-sm shadow-primary/10" onClick={() => handleJoin(club.id)}>
                    Entrar
                  </Button>
                )}
              </div>
            )
          })}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-16">
              <BookOpen className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Nenhum clube encontrado.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
