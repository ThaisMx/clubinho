"use client"

import { useState, useRef } from "react"
import {
  Flame, BookOpen, Users, Award, ChevronRight, LogOut, Crown, Shield,
  Star, Camera, Edit3, Check,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useApp } from "@/lib/app-context"

const iconMap: Record<string, React.ReactNode> = {
  Flame: <Flame className="h-4 w-4" />,
  Zap: <Star className="h-4 w-4" />,
  Users: <Users className="h-4 w-4" />,
  MessageCircle: <BookOpen className="h-4 w-4" />,
  BookOpen: <BookOpen className="h-4 w-4" />,
  Crown: <Crown className="h-4 w-4" />,
}

export function ProfileScreen() {
  const { currentUser, clubs, readHistory, allBadges, navigate, logout, updateProfile } = useApp()
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(currentUser?.name || "")
  const fileRef = useRef<HTMLInputElement>(null)
  if (!currentUser) return null

  function getInitials(n: string) {
    return n.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      if (ev.target?.result) updateProfile(currentUser!.name, currentUser!.avatar, ev.target.result as string)
    }
    reader.readAsDataURL(file)
  }

  function handleSaveName() {
    if (editName.trim()) updateProfile(editName.trim(), getInitials(editName), currentUser!.avatarUrl)
    setIsEditing(false)
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-28 pt-6">
      {/* Profile header */}
      <div className="flex flex-col items-center gap-4 animate-fade-up">
        <div className="relative">
          <div className="absolute -inset-3 rounded-full border-2 border-dashed border-primary/20 animate-spin-slow" style={{ animationDuration: "15s" }} />
          <Avatar className="h-24 w-24 border-4 border-primary shadow-xl shadow-primary/15">
            {currentUser.avatarUrl ? (
              <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} className="object-cover" />
            ) : (
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">{currentUser.avatar}</AvatarFallback>
            )}
          </Avatar>
          <button
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all hover:scale-110 active:scale-90"
            aria-label="Trocar foto"
          >
            <Camera className="h-4 w-4" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
        </div>
        <div className="text-center">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="rounded-xl text-center" autoFocus onKeyDown={(e) => { if (e.key === "Enter") handleSaveName() }} />
              <button onClick={handleSaveName} className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md"><Check className="h-4 w-4" /></button>
            </div>
          ) : (
            <div className="flex items-center gap-2 justify-center">
              <h1 className="font-serif text-xl font-bold text-foreground">{currentUser.name}</h1>
              <button onClick={() => { setEditName(currentUser.name); setIsEditing(true) }} className="text-muted-foreground hover:text-primary transition-colors active:scale-90">
                <Edit3 className="h-4 w-4" />
              </button>
            </div>
          )}
          <p className="text-sm text-muted-foreground mt-1">{currentUser.favoriteGenres.slice(0, 2).join(", ")}</p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3 animate-fade-up delay-100">
        {[
          { icon: <BookOpen className="h-5 w-5 text-primary" />, value: currentUser.booksRead, label: "Livros" },
          { icon: <Flame className="h-5 w-5 text-primary animate-streak-glow" />, value: currentUser.streak, label: "Streak" },
          { icon: <Users className="h-5 w-5 text-primary" />, value: clubs.length, label: "Clubes" },
        ].map((s) => (
          <div key={s.label} className="flex flex-col items-center gap-1.5 rounded-2xl bg-card p-4 border border-border shadow-sm">
            {s.icon}
            <span className="text-xl font-bold text-foreground">{s.value}</span>
            <span className="text-[10px] text-muted-foreground font-medium">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Achievements */}
      <div className="animate-fade-up delay-200">
        <h2 className="mb-3 font-serif text-base font-bold text-foreground">Conquistas</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {allBadges.map((badge, i) => {
            const unlocked = !!badge.unlockedAt
            return (
              <div
                key={badge.id}
                className={`flex items-center gap-3 rounded-2xl p-3.5 border transition-all duration-200 ${
                  unlocked ? "bg-card border-border shadow-sm hover:shadow-md" : "bg-muted/30 border-border/50 opacity-50"
                } animate-fade-up`}
                style={{ animationDelay: `${200 + i * 50}ms` }}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  unlocked ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                }`}>
                  {iconMap[badge.icon] || <Award className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-bold truncate ${unlocked ? "text-card-foreground" : "text-muted-foreground"}`}>{badge.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{badge.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent reads */}
      <div className="animate-fade-up delay-300">
        <h2 className="mb-3 font-serif text-base font-bold text-foreground">Ultimas Leituras</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
          {readHistory.map((h, i) => (
            <div key={h.id} className={`flex w-28 shrink-0 flex-col items-center gap-2 animate-slide-in-right`} style={{ animationDelay: `${300 + i * 80}ms` }}>
              <div className="flex h-40 w-28 items-center justify-center rounded-xl shadow-md transition-transform hover:scale-105" style={{ backgroundColor: h.cover }}>
                <BookOpen className="h-6 w-6 text-card" />
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-foreground leading-tight line-clamp-2">{h.title}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{h.readIn}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clubs */}
      <div className="animate-fade-up delay-400">
        <h2 className="mb-3 font-serif text-base font-bold text-foreground">Seus Clubes</h2>
        <div className="flex flex-col gap-2">
          {clubs.map((club) => {
            const member = club.members.find((m) => m.userId === currentUser.id)
            return (
              <button key={club.id} onClick={() => navigate({ type: "club", clubId: club.id })} className="w-full text-left">
                <div className="flex items-center gap-3 rounded-2xl bg-card p-3.5 border border-border shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.98]">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: club.coverColor + "20" }}>{club.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-card-foreground truncate">{club.name}</span>
                      {member?.role === "leader" && <Crown className="h-3 w-3 text-primary shrink-0" />}
                      {member?.role === "co-leader" && <Shield className="h-3 w-3 text-accent shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground">{club.memberCount} membros - {club.genre}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Logout */}
      <Button variant="outline" className="rounded-2xl mt-2 py-6 animate-fade-up delay-500" onClick={logout}>
        <LogOut className="mr-2 h-4 w-4" />Sair da conta
      </Button>
    </div>
  )
}
