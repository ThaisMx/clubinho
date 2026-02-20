import type {
  User,
  Club,
  Discussion,
  Quote,
  ReadingProgress,
  Badge,
} from "./types"

// ========================================
// Usuario atual (logado)
// ========================================
export const currentUser: User = {
  id: "u1",
  name: "Ana Carolina",
  avatar: "AC",
  streak: 12,
  booksRead: 34,
  clubsJoined: 3,
  favoriteGenres: ["Ficcao Literaria", "Fantasia", "Nao-ficcao"],
  badges: [
    {
      id: "b1",
      name: "Devorador",
      icon: "Flame",
      description: "Leu 10 livros no app",
      unlockedAt: "2025-11-01",
    },
    {
      id: "b2",
      name: "Streak Master",
      icon: "Zap",
      description: "7 dias seguidos lendo",
      unlockedAt: "2026-01-15",
    },
    {
      id: "b3",
      name: "Social Reader",
      icon: "Users",
      description: "Participou de 3 clubes",
      unlockedAt: "2026-02-01",
    },
    {
      id: "b4",
      name: "Critico",
      icon: "MessageCircle",
      description: "50 comentarios em discussoes",
      unlockedAt: "2026-02-10",
    },
  ],
}

// ========================================
// Livros
// ========================================
const books = {
  torto: {
    id: "bk1",
    title: "Torto Arado",
    author: "Itamar Vieira Junior",
    cover: "#8B4513",
    pages: 264,
    genre: "Ficcao Literaria",
    rating: 4.5,
  },
  cidade: {
    id: "bk2",
    title: "A Cidade e as Serras",
    author: "Eca de Queiros",
    cover: "#2E8B57",
    pages: 200,
    genre: "Classico",
    rating: 4.2,
  },
  sapiens: {
    id: "bk3",
    title: "Sapiens",
    author: "Yuval Noah Harari",
    cover: "#4169E1",
    pages: 464,
    genre: "Nao-ficcao",
    rating: 4.7,
  },
  hobbit: {
    id: "bk4",
    title: "O Hobbit",
    author: "J.R.R. Tolkien",
    cover: "#8B0000",
    pages: 310,
    genre: "Fantasia",
    rating: 4.8,
  },
  sol: {
    id: "bk5",
    title: "O Sol e para Todos",
    author: "Harper Lee",
    cover: "#DAA520",
    pages: 349,
    genre: "Classico",
    rating: 4.6,
  },
  quarto: {
    id: "bk6",
    title: "Um Quarto So Seu",
    author: "Virginia Woolf",
    cover: "#9370DB",
    pages: 160,
    genre: "Ensaio",
    rating: 4.3,
  },
}

// ========================================
// Clubes
// ========================================
export const clubs: Club[] = [
  {
    id: "c1",
    name: "Leitores Noturnos",
    description:
      "Clube para quem le de madrugada com cafe e gato no colo. Foco em ficcao literaria brasileira e latino-americana.",
    coverColor: "#C4841D",
    emoji: "🌙",
    privacy: "private",
    memberCount: 18,
    genre: "Ficcao Literaria",
    inviteCode: "NOTURNO24",
    members: [
      { userId: "u1", name: "Ana Carolina", avatar: "AC", role: "leader", progress: 72 },
      { userId: "u2", name: "Pedro Santos", avatar: "PS", role: "co-leader", progress: 85 },
      { userId: "u3", name: "Julia Lima", avatar: "JL", role: "member", progress: 45 },
      { userId: "u4", name: "Rafael Costa", avatar: "RC", role: "member", progress: 60 },
      { userId: "u5", name: "Maria Oliveira", avatar: "MO", role: "member", progress: 30 },
    ],
    currentCycle: {
      id: "cy1",
      month: "Fevereiro 2026",
      theme: "Raizes e Identidade",
      stage: "reading",
      selectionMethod: "vote",
      maxSuggestionsPerPerson: 2,
      selectedBook: books.torto,
      deadline: "2026-02-28",
      daysLeft: 8,
      suggestions: [
        {
          id: "s1",
          book: books.torto,
          suggestedBy: "Ana Carolina",
          votes: 12,
          hasVoted: true,
        },
        {
          id: "s2",
          book: books.cidade,
          suggestedBy: "Pedro Santos",
          votes: 8,
          hasVoted: false,
        },
        {
          id: "s3",
          book: books.quarto,
          suggestedBy: "Julia Lima",
          votes: 5,
          hasVoted: false,
        },
      ],
    },
  },
  {
    id: "c2",
    name: "Fantasia & Cafe",
    description:
      "Mundos imaginarios, mapas fantasticos e cafe forte. Venha explorar reinos com a gente.",
    coverColor: "#8B0000",
    emoji: "🐉",
    privacy: "public",
    memberCount: 32,
    genre: "Fantasia",
    inviteCode: "DRAGON26",
    members: [
      { userId: "u1", name: "Ana Carolina", avatar: "AC", role: "member", progress: 40 },
      { userId: "u6", name: "Lucas Mendes", avatar: "LM", role: "leader", progress: 90 },
      { userId: "u7", name: "Camila Rodrigues", avatar: "CR", role: "member", progress: 55 },
    ],
    currentCycle: {
      id: "cy2",
      month: "Fevereiro 2026",
      theme: "Jornadas Epicas",
      stage: "voting",
      selectionMethod: "vote",
      maxSuggestionsPerPerson: 3,
      deadline: "2026-02-22",
      daysLeft: 2,
      suggestions: [
        {
          id: "s4",
          book: books.hobbit,
          suggestedBy: "Lucas Mendes",
          votes: 15,
          hasVoted: true,
        },
        {
          id: "s5",
          book: books.sol,
          suggestedBy: "Camila Rodrigues",
          votes: 10,
          hasVoted: false,
        },
      ],
    },
  },
  {
    id: "c3",
    name: "Mente Aberta",
    description:
      "Nao-ficcao, ensaios e livros que expandem a mente. Discussoes profundas toda semana.",
    coverColor: "#4169E1",
    emoji: "🧠",
    privacy: "public",
    memberCount: 24,
    genre: "Nao-ficcao",
    inviteCode: "MENTE26",
    members: [
      { userId: "u1", name: "Ana Carolina", avatar: "AC", role: "co-leader", progress: 55 },
      { userId: "u8", name: "Fernanda Souza", avatar: "FS", role: "leader", progress: 78 },
    ],
    currentCycle: {
      id: "cy3",
      month: "Fevereiro 2026",
      theme: "Tecnologia e Sociedade",
      stage: "suggestions",
      selectionMethod: "raffle",
      maxSuggestionsPerPerson: 2,
      deadline: "2026-02-25",
      daysLeft: 5,
      suggestions: [
        {
          id: "s6",
          book: books.sapiens,
          suggestedBy: "Fernanda Souza",
          votes: 0,
          hasVoted: false,
        },
      ],
    },
  },
]

// ========================================
// Clubes publicos para explorar
// ========================================
export const publicClubs: Club[] = [
  {
    id: "pc1",
    name: "Classicos Eternos",
    description: "Releituras de classicos da literatura mundial.",
    coverColor: "#DAA520",
    emoji: "📜",
    privacy: "public",
    memberCount: 56,
    genre: "Classicos",
    inviteCode: "CLASSIC",
    members: [],
  },
  {
    id: "pc2",
    name: "Sci-Fi Brasil",
    description: "Ficcao cientifica brasileira e internacional.",
    coverColor: "#00CED1",
    emoji: "🚀",
    privacy: "public",
    memberCount: 41,
    genre: "Ficcao Cientifica",
    inviteCode: "SCIFI26",
    members: [],
  },
  {
    id: "pc3",
    name: "Poesia Viva",
    description: "Poesia contemporanea e classica. Um poema por dia.",
    coverColor: "#DB7093",
    emoji: "🌹",
    privacy: "public",
    memberCount: 29,
    genre: "Poesia",
    inviteCode: "POESIA",
    members: [],
  },
  {
    id: "pc4",
    name: "Dev & Livros",
    description: "Livros sobre programacao, design e produtividade.",
    coverColor: "#2F4F4F",
    emoji: "💻",
    privacy: "public",
    memberCount: 67,
    genre: "Tecnologia",
    inviteCode: "DEVBOOK",
    members: [],
  },
]

// ========================================
// Discussoes do clube "Leitores Noturnos"
// ========================================
export const discussions: Discussion[] = [
  {
    id: "d1",
    author: "Pedro Santos",
    avatar: "PS",
    content:
      "Gente, o capitulo 3 me destruiu emocionalmente. A forma como o Itamar descreve a relacao das irmas com a terra e de uma beleza absurda.",
    spoiler: false,
    chapter: "Cap. 3",
    likes: 8,
    createdAt: "2026-02-18T20:30:00",
    replies: [
      {
        id: "r1",
        author: "Ana Carolina",
        avatar: "AC",
        content: "Sim! Eu chorei feito crianca nessa parte. A escrita dele e visceral.",
        createdAt: "2026-02-18T21:00:00",
      },
      {
        id: "r2",
        author: "Julia Lima",
        avatar: "JL",
        content: "Estou no cap 2 ainda, mas ja sinto que vai ser pesado.",
        createdAt: "2026-02-18T21:15:00",
      },
    ],
  },
  {
    id: "d2",
    author: "Julia Lima",
    avatar: "JL",
    content:
      "Alguem mais esta achando o ritmo do livro lento no inicio? Promete que melhora?",
    spoiler: false,
    likes: 3,
    createdAt: "2026-02-17T15:00:00",
    replies: [
      {
        id: "r3",
        author: "Rafael Costa",
        avatar: "RC",
        content:
          "Confia no processo! Depois do cap 4 voce nao consegue largar.",
        createdAt: "2026-02-17T16:30:00",
      },
    ],
  },
  {
    id: "d3",
    author: "Maria Oliveira",
    avatar: "MO",
    content:
      "SPOILER: A revelacao sobre Bibiana no final do cap 8 me pegou completamente desprevenida.",
    spoiler: true,
    chapter: "Cap. 8",
    likes: 5,
    createdAt: "2026-02-16T22:00:00",
    replies: [],
  },
]

// ========================================
// Quotes salvas
// ========================================
export const quotes: Quote[] = [
  {
    id: "q1",
    text: "Nao era uma terra qualquer, era a terra que nos fazia existir.",
    page: 45,
    savedBy: "Ana Carolina",
    likes: 12,
  },
  {
    id: "q2",
    text: "O silencio entre nos era feito de palavras que ninguem ousava pronunciar.",
    page: 78,
    savedBy: "Pedro Santos",
    likes: 9,
  },
  {
    id: "q3",
    text: "A liberdade nao se conquista, se semeia.",
    page: 156,
    savedBy: "Julia Lima",
    likes: 15,
  },
]

// ========================================
// Progresso de leitura do usuario atual
// ========================================
export const myProgress: ReadingProgress = {
  userId: "u1",
  currentPage: 190,
  totalPages: 264,
  percentage: 72,
  weeklyGoal: 50,
  weeklyRead: 38,
  lastCheckIn: "2026-02-20",
}

// ========================================
// Generos disponiveis
// ========================================
export const genres = [
  "Ficcao Literaria",
  "Fantasia",
  "Nao-ficcao",
  "Classicos",
  "Ficcao Cientifica",
  "Romance",
  "Terror",
  "Poesia",
  "Biografia",
  "Tecnologia",
  "Autoajuda",
  "Historia",
]

// ========================================
// Historico de livros lidos
// ========================================
export const readHistory = [
  { ...books.sapiens, rating: 4.7, readIn: "Janeiro 2026", club: "Mente Aberta" },
  { ...books.hobbit, rating: 4.8, readIn: "Dezembro 2025", club: "Fantasia & Cafe" },
  { ...books.sol, rating: 4.6, readIn: "Novembro 2025", club: "Leitores Noturnos" },
  { ...books.quarto, rating: 4.3, readIn: "Outubro 2025", club: "Leitores Noturnos" },
]

// Badges disponiveis para desbloquear
export const allBadges: Badge[] = [
  ...currentUser.badges,
  {
    id: "b5",
    name: "Maratonista",
    icon: "BookOpen",
    description: "Leu 3 livros em um mes",
  },
  {
    id: "b6",
    name: "Lider Nato",
    icon: "Crown",
    description: "Criou um clube com 20+ membros",
  },
]

// Stage labels em portugues
export const stageLabels: Record<string, string> = {
  theme: "Tema",
  suggestions: "Sugestoes",
  voting: "Votacao",
  reading: "Leitura",
  discussion: "Discussao",
}

export const stageDescriptions: Record<string, string> = {
  theme: "O lider define o tema do mes",
  suggestions: "Sugira livros dentro do tema",
  voting: "Vote no proximo livro do mes",
  reading: "Hora de ler! Acompanhe seu progresso",
  discussion: "Discuta o livro com o clube",
}
