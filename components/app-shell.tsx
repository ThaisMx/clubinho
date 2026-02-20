"use client"

import { BookOpen } from "lucide-react"
import { useApp } from "@/lib/app-context"
import { BottomNav } from "./bottom-nav"
import { LoginScreen } from "./login-screen"
import { HomeScreen } from "./home-screen"
import { ClubDetailScreen } from "./club-detail-screen"
import { SuggestionsScreen } from "./suggestions-screen"
import { ReadingPanelScreen } from "./reading-panel-screen"
import { ExploreScreen } from "./explore-screen"
import { ReadingTabScreen } from "./reading-tab-screen"
import { CreateClubScreen } from "./create-club-screen"
import { ProfileScreen } from "./profile-screen"

export function AppShell() {
  const { isAuthenticated, isLoading, screen } = useApp()

  if (isLoading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-background">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 animate-pulse">
          <BookOpen className="h-8 w-8 text-primary" />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Carregando...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginScreen />
  }

  function renderScreen() {
    switch (screen.type) {
      case "home":
        return <HomeScreen />
      case "club":
        return <ClubDetailScreen clubId={screen.clubId} />
      case "suggestions":
        return <SuggestionsScreen clubId={screen.clubId} />
      case "reading-panel":
        return <ReadingPanelScreen clubId={screen.clubId} />
      case "explore":
        return <ExploreScreen />
      case "reading-tab":
        return <ReadingTabScreen />
      case "create-club":
        return <CreateClubScreen />
      case "profile":
        return <ProfileScreen />
      default:
        return <HomeScreen />
    }
  }

  const showNav = screen.type !== "create-club"

  return (
    <div className="mx-auto min-h-dvh max-w-lg bg-background relative overflow-hidden">
      <main key={screen.type} className="page-enter">
        {renderScreen()}
      </main>
      {showNav && <BottomNav />}
    </div>
  )
}
