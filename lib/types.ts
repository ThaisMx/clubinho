// ========================================
// Tipos principais do Clubinho
// ========================================

export type Role = "leader" | "co-leader" | "member"
export type CycleStage = "theme" | "suggestions" | "voting" | "reading" | "discussion"
export type SelectionMethod = "vote" | "raffle" | "leader"
export type ClubPrivacy = "public" | "private"

export interface User {
  id: string
  name: string
  email: string
  password: string     // Em producao, nunca armazenar texto puro
  avatar: string       // Iniciais
  avatarUrl?: string   // URL da foto (base64 ou blob)
  streak: number       // Dias seguidos lendo
  booksRead: number
  clubsJoined: number
  favoriteGenres: string[]
  badges: Badge[]
}

export interface Badge {
  id: string
  name: string
  icon: string       // Nome do icone Lucide
  description: string
  unlockedAt?: string
}

export interface Club {
  id: string
  name: string
  description: string
  coverColor: string  // Cor de fundo do cover
  emoji: string       // Emoji representativo
  privacy: ClubPrivacy
  memberCount: number
  genre: string
  inviteCode: string
  currentCycle?: Cycle
  members: ClubMember[]
}

export interface ClubMember {
  userId: string
  name: string
  avatar: string
  avatarUrl?: string
  role: Role
  progress: number   // porcentagem 0-100
}

export interface Cycle {
  id: string
  month: string         // "Fevereiro 2026"
  theme: string
  stage: CycleStage
  selectionMethod: SelectionMethod
  maxSuggestionsPerPerson: number
  selectedBook?: Book
  suggestions: BookSuggestion[]
  deadline: string      // ISO date
  daysLeft: number
}

export interface Book {
  id: string
  title: string
  author: string
  cover: string        // Cor placeholder
  pages: number
  genre: string
  rating?: number
}

export interface BookSuggestion {
  id: string
  book: Book
  suggestedBy: string  // User name
  votes: number
  hasVoted: boolean
}

export interface Discussion {
  id: string
  author: string
  avatar: string
  avatarUrl?: string
  content: string
  spoiler: boolean
  chapter?: string
  likes: number
  replies: DiscussionReply[]
  createdAt: string
}

export interface DiscussionReply {
  id: string
  author: string
  avatar: string
  avatarUrl?: string
  content: string
  createdAt: string
}

export interface Quote {
  id: string
  text: string
  page: number
  savedBy: string
  likes: number
}

export interface ReadingProgress {
  userId: string
  currentPage: number
  totalPages: number
  percentage: number
  weeklyGoal: number
  weeklyRead: number
  lastCheckIn: string
}

// Estado de navegacao do app
export type Screen =
  | { type: "login" }
  | { type: "home" }
  | { type: "club"; clubId: string }
  | { type: "suggestions"; clubId: string }
  | { type: "reading-panel"; clubId: string }
  | { type: "explore" }
  | { type: "reading-tab" }
  | { type: "create-club" }
  | { type: "profile" }
