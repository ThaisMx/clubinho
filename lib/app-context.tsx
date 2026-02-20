"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import type {
  User,
  Club,
  Discussion,
  Quote,
  ReadingProgress,
  BookSuggestion,
  Screen,
  CycleStage,
  SelectionMethod,
  ClubPrivacy,
  ClubMember,
  DiscussionReply,
  Badge,
} from "./types"
import {
  clubs as initialClubs,
  publicClubs as initialPublicClubs,
  discussions as initialDiscussions,
  quotes as initialQuotes,
  myProgress as initialProgress,
  genres,
  readHistory as initialHistory,
  allBadges,
  stageLabels,
  stageDescriptions,
} from "./mock-data"

// ========================================
// Estado global do app
// ========================================
interface AppState {
  // Auth
  isAuthenticated: boolean
  currentUser: User | null
  // Navegacao
  screen: Screen
  // Dados
  clubs: Club[]
  publicClubs: Club[]
  discussions: Discussion[]
  quotes: Quote[]
  myProgress: ReadingProgress
  readHistory: typeof initialHistory
  // Referencia
  genres: string[]
  allBadges: Badge[]
  stageLabels: Record<string, string>
  stageDescriptions: Record<string, string>
}

interface AppActions {
  // Auth
  register: (data: {
    name: string
    email: string
    password: string
    avatar: string
    avatarUrl?: string
  }) => { success: boolean; error?: string }
  loginWithEmail: (email: string, password: string) => { success: boolean; error?: string }
  logout: () => void
  updateProfile: (name: string, avatar: string, avatarUrl?: string) => void
  // Navegacao
  navigate: (screen: Screen) => void
  // Clubes
  createClub: (data: {
    name: string
    description: string
    genre: string
    privacy: ClubPrivacy
    method: SelectionMethod
    maxSuggestions: number
  }) => string // retorna inviteCode
  joinClub: (clubId: string) => void
  leaveClub: (clubId: string) => void
  // Sugestoes
  addSuggestion: (clubId: string, title: string, author: string) => void
  toggleVote: (clubId: string, suggestionId: string) => void
  runRaffle: (clubId: string) => BookSuggestion | null
  // Ciclo
  advanceStage: (clubId: string) => void
  // Progresso
  updateReadingProgress: (page: number) => void
  // Discussoes
  addDiscussion: (content: string, spoiler: boolean, chapter?: string) => void
  addReply: (discussionId: string, content: string) => void
  toggleLikeDiscussion: (discussionId: string) => void
  // Quotes
  addQuote: (text: string, page: number) => void
  toggleLikeQuote: (quoteId: string) => void
}

type AppContextType = AppState & AppActions

const AppContext = createContext<AppContextType | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}

// ========================================
// Provider
// ========================================
export function AppProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([])
  const [screen, setScreen] = useState<Screen>({ type: "home" })
  const [clubsState, setClubs] = useState<Club[]>(initialClubs)
  const [publicClubsState, setPublicClubs] = useState<Club[]>(initialPublicClubs)
  const [discussionsState, setDiscussions] = useState<Discussion[]>(initialDiscussions)
  const [quotesState, setQuotes] = useState<Quote[]>(initialQuotes)
  const [progressState, setProgress] = useState<ReadingProgress>(initialProgress)
  const [historyState] = useState(initialHistory)

  // ---- Auth ----
  const register = useCallback((data: {
    name: string
    email: string
    password: string
    avatar: string
    avatarUrl?: string
  }): { success: boolean; error?: string } => {
    const emailLower = data.email.toLowerCase().trim()
    // Verifica se email ja existe
    const exists = registeredUsers.find((u) => u.email === emailLower)
    if (exists) {
      return { success: false, error: "Este email ja esta cadastrado." }
    }
    const user: User = {
      id: `u-${Date.now()}`,
      name: data.name.trim(),
      email: emailLower,
      password: data.password, // Em producao, usar hash (bcrypt)
      avatar: data.avatar,
      avatarUrl: data.avatarUrl,
      streak: 0,
      booksRead: 0,
      clubsJoined: 0,
      favoriteGenres: [],
      badges: [],
    }
    setRegisteredUsers((prev) => [...prev, user])
    setCurrentUser(user)
    setIsAuthenticated(true)
    return { success: true }
  }, [registeredUsers])

  const loginWithEmail = useCallback((email: string, password: string): { success: boolean; error?: string } => {
    const emailLower = email.toLowerCase().trim()
    const found = registeredUsers.find((u) => u.email === emailLower)
    if (!found) {
      return { success: false, error: "Nenhuma conta encontrada com este email." }
    }
    if (found.password !== password) {
      return { success: false, error: "Senha incorreta. Tente novamente." }
    }
    setCurrentUser(found)
    setIsAuthenticated(true)
    return { success: true }
  }, [registeredUsers])

  const logout = useCallback(() => {
    setCurrentUser(null)
    setIsAuthenticated(false)
    setScreen({ type: "home" })
  }, [])

  const updateProfile = useCallback(
    (name: string, avatar: string, avatarUrl?: string) => {
      setCurrentUser((prev) =>
        prev ? { ...prev, name, avatar, avatarUrl } : prev
      )
    },
    []
  )

  // ---- Navegacao ----
  const navigate = useCallback((next: Screen) => {
    setScreen(next)
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  // ---- Clubes ----
  const createClub = useCallback(
    (data: {
      name: string
      description: string
      genre: string
      privacy: ClubPrivacy
      method: SelectionMethod
      maxSuggestions: number
    }) => {
      const inviteCode =
        "CLUB" +
        Math.random().toString(36).substring(2, 6).toUpperCase()
      const newClub: Club = {
        id: `c-${Date.now()}`,
        name: data.name,
        description: data.description,
        coverColor: `hsl(${Math.random() * 360}, 50%, 40%)`,
        emoji: ["📚", "📖", "🔥", "🌟", "🎯", "💡"][
          Math.floor(Math.random() * 6)
        ],
        privacy: data.privacy,
        memberCount: 1,
        genre: data.genre || "Geral",
        inviteCode,
        members: [
          {
            userId: currentUser?.id || "u1",
            name: currentUser?.name || "Voce",
            avatar: currentUser?.avatar || "VO",
            avatarUrl: currentUser?.avatarUrl,
            role: "leader",
            progress: 0,
          },
        ],
        currentCycle: {
          id: `cy-${Date.now()}`,
          month: new Date().toLocaleDateString("pt-BR", {
            month: "long",
            year: "numeric",
          }),
          theme: "",
          stage: "suggestions",
          selectionMethod: data.method,
          maxSuggestionsPerPerson: data.maxSuggestions,
          deadline: new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000
          ).toISOString(),
          daysLeft: 30,
          suggestions: [],
        },
      }
      setClubs((prev) => [newClub, ...prev])
      return inviteCode
    },
    [currentUser]
  )

  const joinClub = useCallback(
    (clubId: string) => {
      const member: ClubMember = {
        userId: currentUser?.id || "u1",
        name: currentUser?.name || "Voce",
        avatar: currentUser?.avatar || "VO",
        avatarUrl: currentUser?.avatarUrl,
        role: "member",
        progress: 0,
      }
      // Tenta nos clubes do usuario
      setClubs((prev) => {
        const exists = prev.find((c) => c.id === clubId)
        if (exists) {
          return prev.map((c) =>
            c.id === clubId
              ? {
                  ...c,
                  members: [...c.members, member],
                  memberCount: c.memberCount + 1,
                }
              : c
          )
        }
        // Move de publicos para meus clubes
        const pub = publicClubsState.find((c) => c.id === clubId)
        if (pub) {
          const joined = {
            ...pub,
            members: [member],
            memberCount: pub.memberCount + 1,
          }
          setPublicClubs((p) => p.filter((c) => c.id !== clubId))
          return [...prev, joined]
        }
        return prev
      })
    },
    [currentUser, publicClubsState]
  )

  const leaveClub = useCallback(
    (clubId: string) => {
      setClubs((prev) =>
        prev.map((c) =>
          c.id === clubId
            ? {
                ...c,
                members: c.members.filter(
                  (m) => m.userId !== (currentUser?.id || "u1")
                ),
                memberCount: Math.max(0, c.memberCount - 1),
              }
            : c
        )
      )
    },
    [currentUser]
  )

  // ---- Sugestoes ----
  const addSuggestion = useCallback(
    (clubId: string, title: string, author: string) => {
      setClubs((prev) =>
        prev.map((c) => {
          if (c.id !== clubId || !c.currentCycle) return c
          const newSuggestion: BookSuggestion = {
            id: `s-${Date.now()}`,
            book: {
              id: `bk-${Date.now()}`,
              title: title.trim(),
              author: author.trim() || "Desconhecido",
              cover: `hsl(${Math.random() * 360}, 40%, 45%)`,
              pages: 200 + Math.floor(Math.random() * 300),
              genre: c.genre,
            },
            suggestedBy: currentUser?.name || "Voce",
            votes: 0,
            hasVoted: false,
          }
          return {
            ...c,
            currentCycle: {
              ...c.currentCycle,
              suggestions: [newSuggestion, ...c.currentCycle.suggestions],
            },
          }
        })
      )
    },
    [currentUser]
  )

  const toggleVote = useCallback((clubId: string, suggestionId: string) => {
    setClubs((prev) =>
      prev.map((c) => {
        if (c.id !== clubId || !c.currentCycle) return c
        return {
          ...c,
          currentCycle: {
            ...c.currentCycle,
            suggestions: c.currentCycle.suggestions.map((s) =>
              s.id === suggestionId
                ? {
                    ...s,
                    votes: s.hasVoted ? s.votes - 1 : s.votes + 1,
                    hasVoted: !s.hasVoted,
                  }
                : s
            ),
          },
        }
      })
    )
  }, [])

  const runRaffle = useCallback(
    (clubId: string): BookSuggestion | null => {
      const club = clubsState.find((c) => c.id === clubId)
      if (!club?.currentCycle?.suggestions.length) return null
      const sug = club.currentCycle.suggestions
      const winner = sug[Math.floor(Math.random() * sug.length)]
      // Seta o livro vencedor e avanca para "reading"
      setClubs((prev) =>
        prev.map((c) => {
          if (c.id !== clubId || !c.currentCycle) return c
          return {
            ...c,
            currentCycle: {
              ...c.currentCycle,
              selectedBook: winner.book,
              stage: "reading" as CycleStage,
            },
          }
        })
      )
      return winner
    },
    [clubsState]
  )

  // ---- Ciclo ----
  const advanceStage = useCallback((clubId: string) => {
    const order: CycleStage[] = [
      "theme",
      "suggestions",
      "voting",
      "reading",
      "discussion",
    ]
    setClubs((prev) =>
      prev.map((c) => {
        if (c.id !== clubId || !c.currentCycle) return c
        const idx = order.indexOf(c.currentCycle.stage)
        const next = order[Math.min(idx + 1, order.length - 1)]
        // Se avancando para reading via votacao, selecionar o mais votado
        let selectedBook = c.currentCycle.selectedBook
        if (next === "reading" && !selectedBook) {
          const sorted = [...c.currentCycle.suggestions].sort(
            (a, b) => b.votes - a.votes
          )
          if (sorted[0]) selectedBook = sorted[0].book
        }
        return {
          ...c,
          currentCycle: { ...c.currentCycle, stage: next, selectedBook },
        }
      })
    )
  }, [])

  // ---- Progresso ----
  const updateReadingProgress = useCallback(
    (page: number) => {
      setProgress((prev) => {
        const pct = Math.round((page / prev.totalPages) * 100)
        const pagesRead = Math.max(0, page - prev.currentPage)
        return {
          ...prev,
          currentPage: page,
          percentage: Math.min(100, pct),
          weeklyRead: prev.weeklyRead + pagesRead,
          lastCheckIn: new Date().toISOString().split("T")[0],
        }
      })
      // Atualiza progresso no membro do clube
      setClubs((prev) =>
        prev.map((c) => {
          if (!c.currentCycle?.selectedBook) return c
          const totalPages = c.currentCycle.selectedBook.pages
          return {
            ...c,
            members: c.members.map((m) =>
              m.userId === (currentUser?.id || "u1")
                ? { ...m, progress: Math.min(100, Math.round((page / totalPages) * 100)) }
                : m
            ),
          }
        })
      )
    },
    [currentUser]
  )

  // ---- Discussoes ----
  const addDiscussion = useCallback(
    (content: string, spoiler: boolean, chapter?: string) => {
      const newDisc: Discussion = {
        id: `d-${Date.now()}`,
        author: currentUser?.name || "Voce",
        avatar: currentUser?.avatar || "VO",
        avatarUrl: currentUser?.avatarUrl,
        content,
        spoiler,
        chapter,
        likes: 0,
        replies: [],
        createdAt: new Date().toISOString(),
      }
      setDiscussions((prev) => [newDisc, ...prev])
    },
    [currentUser]
  )

  const addReply = useCallback(
    (discussionId: string, content: string) => {
      const reply: DiscussionReply = {
        id: `r-${Date.now()}`,
        author: currentUser?.name || "Voce",
        avatar: currentUser?.avatar || "VO",
        avatarUrl: currentUser?.avatarUrl,
        content,
        createdAt: new Date().toISOString(),
      }
      setDiscussions((prev) =>
        prev.map((d) =>
          d.id === discussionId
            ? { ...d, replies: [...d.replies, reply] }
            : d
        )
      )
    },
    [currentUser]
  )

  const toggleLikeDiscussion = useCallback((discussionId: string) => {
    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === discussionId ? { ...d, likes: d.likes + 1 } : d
      )
    )
  }, [])

  // ---- Quotes ----
  const addQuote = useCallback(
    (text: string, page: number) => {
      const newQ: Quote = {
        id: `q-${Date.now()}`,
        text,
        page,
        savedBy: currentUser?.name || "Voce",
        likes: 0,
      }
      setQuotes((prev) => [newQ, ...prev])
    },
    [currentUser]
  )

  const toggleLikeQuote = useCallback((quoteId: string) => {
    setQuotes((prev) =>
      prev.map((q) =>
        q.id === quoteId ? { ...q, likes: q.likes + 1 } : q
      )
    )
  }, [])

  const value: AppContextType = {
    // State
    isAuthenticated,
    currentUser,
    screen,
    clubs: clubsState,
    publicClubs: publicClubsState,
    discussions: discussionsState,
    quotes: quotesState,
    myProgress: progressState,
    readHistory: historyState,
    genres,
    allBadges,
    stageLabels,
    stageDescriptions,
    // Actions
    register,
    loginWithEmail,
    logout,
    updateProfile,
    navigate,
    createClub,
    joinClub,
    leaveClub,
    addSuggestion,
    toggleVote,
    runRaffle,
    advanceStage,
    updateReadingProgress,
    addDiscussion,
    addReply,
    toggleLikeDiscussion,
    addQuote,
    toggleLikeQuote,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
