"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "./types"
import type { Session } from "@supabase/supabase-js"

interface AuthContextType {
  user: User | null
  session: Session | null
  isLoading: boolean
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}

function mapProfileToUser(profile: Record<string, unknown>, email: string): User {
  return {
    id: profile.id as string,
    name: (profile.name as string) || "Usuário",
    email,
    avatar: (profile.avatar as string) || "??",
    avatarUrl: profile.avatar_url as string | undefined,
    streak: (profile.streak as number) ?? 0,
    booksRead: (profile.books_read as number) ?? 0,
    clubsJoined: (profile.clubs_joined as number) ?? 0,
    favoriteGenres: (profile.favorite_genres as string[]) ?? [],
    badges: [], // TODO: buscar badges
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  const fetchProfile = useCallback(async (userId: string, email: string) => {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single()

    if (error || !profile) {
      setUser({
        id: userId,
        name: email.split("@")[0],
        email,
        avatar: "??",
        streak: 0,
        booksRead: 0,
        clubsJoined: 0,
        favoriteGenres: [],
        badges: [],
      })
      return
    }

    setUser(mapProfileToUser(profile, email))
  }, [supabase])

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      await fetchProfile(session.user.id, session.user.email!)
    }
  }, [session, fetchProfile])

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session)

      if (session?.user) {
        await fetchProfile(session.user.id, session.user.email!)
      } else {
        setUser(null)
      }

      setIsLoading(false)
    })

    // Verifica sessao atual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email!).finally(() =>
          setIsLoading(false)
        )
      } else {
        setIsLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase, fetchProfile])

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
    setSession(null)
  }, [supabase])

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        signOut: handleSignOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
