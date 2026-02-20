"use client"

import { useState, useRef, useEffect } from "react"
import {
  BookOpen,
  Camera,
  User,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  BookMarked,
  Users,
  BarChart3,
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useApp } from "@/lib/app-context"

type Step = "splash" | "welcome" | "login" | "register-info" | "register-photo"

export function LoginScreen() {
  const { register, loginWithEmail } = useApp()
  const fileRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState<Step>("splash")
  const [splashPhase, setSplashPhase] = useState(0)

  // Login fields
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [showLoginPw, setShowLoginPw] = useState(false)
  const [loginError, setLoginError] = useState("")
  const [loginLoading, setLoginLoading] = useState(false)

  // Register fields
  const [regName, setRegName] = useState("")
  const [regEmail, setRegEmail] = useState("")
  const [regPassword, setRegPassword] = useState("")
  const [regConfirm, setRegConfirm] = useState("")
  const [showRegPw, setShowRegPw] = useState(false)
  const [regError, setRegError] = useState("")
  const [regLoading, setRegLoading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>()

  // Splash sequence
  useEffect(() => {
    const t1 = setTimeout(() => setSplashPhase(1), 300)
    const t2 = setTimeout(() => setSplashPhase(2), 800)
    const t3 = setTimeout(() => setSplashPhase(3), 1400)
    const t4 = setTimeout(() => setStep("welcome"), 2400)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
    }
  }, [])

  function getInitials(n: string) {
    return n
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  }

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      if (ev.target?.result) setAvatarUrl(ev.target.result as string)
    }
    reader.readAsDataURL(file)
  }

  function validateEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  // ---- LOGIN handler ----
  function handleLogin() {
    setLoginError("")
    if (!loginEmail.trim()) {
      setLoginError("Digite seu email.")
      return
    }
    if (!validateEmail(loginEmail)) {
      setLoginError("Email invalido.")
      return
    }
    if (!loginPassword) {
      setLoginError("Digite sua senha.")
      return
    }
    setLoginLoading(true)
    // Simula delay de rede
    setTimeout(() => {
      const result = loginWithEmail(loginEmail, loginPassword)
      setLoginLoading(false)
      if (!result.success) {
        setLoginError(result.error || "Erro ao entrar.")
      }
    }, 600)
  }

  // ---- REGISTER step 1 -> 2 ----
  function handleRegisterNext() {
    setRegError("")
    if (!regName.trim()) {
      setRegError("Digite seu nome.")
      return
    }
    if (!regEmail.trim()) {
      setRegError("Digite seu email.")
      return
    }
    if (!validateEmail(regEmail)) {
      setRegError("Email invalido.")
      return
    }
    if (regPassword.length < 6) {
      setRegError("A senha precisa ter pelo menos 6 caracteres.")
      return
    }
    if (regPassword !== regConfirm) {
      setRegError("As senhas nao conferem.")
      return
    }
    setStep("register-photo")
  }

  // ---- REGISTER final ----
  function handleRegisterSubmit() {
    setRegError("")
    setRegLoading(true)
    setTimeout(() => {
      const result = register({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        avatar: getInitials(regName),
        avatarUrl,
      })
      setRegLoading(false)
      if (!result.success) {
        setRegError(result.error || "Erro ao criar conta.")
        setStep("register-info")
      }
    }, 600)
  }

  // ================================================
  // SPLASH SCREEN
  // ================================================
  if (step === "splash") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-primary relative overflow-hidden">
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ${splashPhase >= 1 ? "opacity-100" : "opacity-0"}`}
        >
          <div className="absolute top-[15%] left-[12%] h-2 w-2 rounded-full bg-primary-foreground/20 animate-float" />
          <div className="absolute top-[25%] right-[18%] h-3 w-3 rounded-full bg-primary-foreground/15 animate-float delay-300" />
          <div className="absolute bottom-[30%] left-[20%] h-2.5 w-2.5 rounded-full bg-primary-foreground/10 animate-float delay-500" />
          <div className="absolute bottom-[20%] right-[15%] h-2 w-2 rounded-full bg-primary-foreground/20 animate-float delay-700" />
        </div>
        <div
          className={`transition-all duration-700 ease-out ${splashPhase >= 1 ? "opacity-100 scale-100" : "opacity-0 scale-50"}`}
        >
          <div className="relative">
            <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-primary-foreground/15 shadow-2xl">
              <BookOpen
                className={`h-14 w-14 text-primary-foreground transition-transform duration-500 ${splashPhase >= 2 ? "rotate-0" : "-rotate-12"}`}
              />
            </div>
            <div
              className={`absolute inset-0 rounded-[2rem] border-2 border-primary-foreground/20 transition-all duration-500 ${splashPhase >= 2 ? "scale-125 opacity-0" : "scale-100 opacity-100"}`}
            />
          </div>
        </div>
        <h1
          className={`mt-6 font-serif text-4xl font-bold text-primary-foreground transition-all duration-600 ${splashPhase >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          Clubinho
        </h1>
        <p
          className={`mt-2 text-sm text-primary-foreground/70 transition-all duration-500 ${splashPhase >= 3 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}`}
        >
          Leia junto. Leia melhor.
        </p>
        <div
          className={`mt-10 flex gap-1.5 transition-opacity duration-300 ${splashPhase >= 2 ? "opacity-100" : "opacity-0"}`}
        >
          <div className="h-1.5 w-1.5 rounded-full bg-primary-foreground/40 animate-pulse-soft" />
          <div className="h-1.5 w-1.5 rounded-full bg-primary-foreground/40 animate-pulse-soft delay-150" />
          <div className="h-1.5 w-1.5 rounded-full bg-primary-foreground/40 animate-pulse-soft delay-300" />
        </div>
      </div>
    )
  }

  // ================================================
  // WELCOME SCREEN
  // ================================================
  if (step === "welcome") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-between bg-background px-6 py-12">
        <div className="flex flex-col items-center gap-5 pt-8 animate-fade-up">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary shadow-lg shadow-primary/25">
              <BookOpen className="h-10 w-10 text-primary-foreground" />
            </div>
            <div className="absolute -top-1 -right-1 animate-bounce-in delay-500">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
          </div>
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold text-foreground text-balance">
              Clubes do livro do jeito certo
            </h1>
            <p className="mt-3 text-base text-muted-foreground leading-relaxed max-w-[280px]">
              Simples, social e divertido. Crie um clube, chame a galera e leiam juntos.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full max-w-sm my-8">
          {[
            {
              icon: BookMarked,
              text: "Sugira, vote ou sorteie o livro do mes",
              color: "bg-primary/10 text-primary",
            },
            {
              icon: Users,
              text: "Clubes abertos ou privados, voce escolhe",
              color: "bg-accent/10 text-accent",
            },
            {
              icon: BarChart3,
              text: "Acompanhe o progresso de todo mundo",
              color: "bg-chart-3/10 text-chart-3",
            },
          ].map((f, i) => (
            <div
              key={f.text}
              className={`flex items-center gap-4 rounded-2xl bg-card px-4 py-4 border border-border shadow-sm animate-fade-up ${i === 0 ? "delay-100" : i === 1 ? "delay-200" : "delay-300"}`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${f.color}`}
              >
                <f.icon className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium text-card-foreground leading-snug">
                {f.text}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 w-full max-w-sm animate-fade-up delay-500">
          <Button
            onClick={() => setStep("register-info")}
            className="w-full rounded-2xl py-7 text-base font-semibold shadow-lg shadow-primary/20 transition-all duration-200 hover:shadow-xl active:scale-[0.98]"
          >
            Criar minha conta
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            onClick={() => setStep("login")}
            className="w-full rounded-2xl py-7 text-base font-semibold border-border transition-all duration-200 active:scale-[0.98]"
          >
            Ja tenho conta
          </Button>
        </div>
      </div>
    )
  }

  // ================================================
  // LOGIN SCREEN (email + senha)
  // ================================================
  if (step === "login") {
    return (
      <div className="flex min-h-dvh flex-col bg-background px-6 py-8 page-enter">
        <div className="w-full max-w-sm mx-auto flex flex-col flex-1">
          {/* Back */}
          <button
            onClick={() => {
              setStep("welcome")
              setLoginError("")
            }}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors self-start mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </button>

          {/* Header */}
          <div className="animate-fade-up">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-5">
              <BookOpen className="h-7 w-7 text-primary" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-foreground">
              Bem-vindo de volta
            </h1>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Entre com seu email e senha para acessar seus clubes.
            </p>
          </div>

          {/* Form */}
          <div className="flex flex-col gap-4 mt-8 animate-fade-up delay-100">
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="seuemail@exemplo.com"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value)
                    setLoginError("")
                  }}
                  className="pl-11 rounded-2xl py-6 bg-card border-border shadow-sm focus:shadow-md focus:border-primary/50 transition-all"
                  autoFocus
                />
              </div>
            </div>

            {/* Senha */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
                <Input
                  type={showLoginPw ? "text" : "password"}
                  placeholder="Sua senha"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value)
                    setLoginError("")
                  }}
                  className="pl-11 pr-11 rounded-2xl py-6 bg-card border-border shadow-sm focus:shadow-md focus:border-primary/50 transition-all"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleLogin()
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPw(!showLoginPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showLoginPw ? "Esconder senha" : "Mostrar senha"}
                >
                  {showLoginPw ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {loginError && (
              <div className="flex items-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 animate-fade-up">
                <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                <span className="text-sm text-destructive">{loginError}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 mt-8 animate-fade-up delay-200">
            <Button
              onClick={handleLogin}
              disabled={loginLoading}
              className="w-full rounded-2xl py-7 text-base font-semibold shadow-lg shadow-primary/20 transition-all duration-200 disabled:opacity-60 active:scale-[0.98]"
            >
              {loginLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                  Entrando...
                </span>
              ) : (
                <>
                  Entrar
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </div>

          {/* Switch to register */}
          <div className="mt-auto pt-8 text-center animate-fade-in delay-300">
            <p className="text-sm text-muted-foreground">
              Nao tem conta?{" "}
              <button
                onClick={() => {
                  setStep("register-info")
                  setLoginError("")
                }}
                className="font-semibold text-primary hover:underline"
              >
                Crie agora
              </button>
            </p>
          </div>
        </div>
      </div>
    )
  }

  // ================================================
  // REGISTER STEP 1: nome, email, senha
  // ================================================
  if (step === "register-info") {
    return (
      <div className="flex min-h-dvh flex-col bg-background px-6 py-8 page-enter">
        <div className="w-full max-w-sm mx-auto flex flex-col flex-1">
          {/* Back */}
          <button
            onClick={() => {
              setStep("welcome")
              setRegError("")
            }}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors self-start mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </button>

          {/* Header */}
          <div className="animate-fade-up">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-5">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-foreground">
              Criar sua conta
            </h1>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Preencha os dados abaixo para comecar a usar o Clubinho.
            </p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mt-6 animate-fade-up delay-75">
            <div className="h-1.5 flex-1 rounded-full bg-primary" />
            <div className="h-1.5 flex-1 rounded-full bg-border" />
          </div>

          {/* Form */}
          <div className="flex flex-col gap-4 mt-6 animate-fade-up delay-100">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Nome</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
                <Input
                  placeholder="Seu nome completo"
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value)
                    setRegError("")
                  }}
                  className="pl-11 rounded-2xl py-6 bg-card border-border shadow-sm focus:shadow-md focus:border-primary/50 transition-all"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="seuemail@exemplo.com"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value)
                    setRegError("")
                  }}
                  className="pl-11 rounded-2xl py-6 bg-card border-border shadow-sm focus:shadow-md focus:border-primary/50 transition-all"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
                <Input
                  type={showRegPw ? "text" : "password"}
                  placeholder="Minimo 6 caracteres"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value)
                    setRegError("")
                  }}
                  className="pl-11 pr-11 rounded-2xl py-6 bg-card border-border shadow-sm focus:shadow-md focus:border-primary/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPw(!showRegPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showRegPw ? "Esconder senha" : "Mostrar senha"}
                >
                  {showRegPw ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
              {/* Password strength */}
              {regPassword.length > 0 && (
                <div className="flex items-center gap-2 mt-1 animate-fade-in">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          regPassword.length >= level * 3
                            ? regPassword.length >= 10
                              ? "bg-accent"
                              : regPassword.length >= 6
                                ? "bg-primary"
                                : "bg-destructive"
                            : "bg-border"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {regPassword.length < 6
                      ? "Fraca"
                      : regPassword.length < 10
                        ? "Boa"
                        : "Forte"}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Confirmar senha
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
                <Input
                  type={showRegPw ? "text" : "password"}
                  placeholder="Repita a senha"
                  value={regConfirm}
                  onChange={(e) => {
                    setRegConfirm(e.target.value)
                    setRegError("")
                  }}
                  className="pl-11 rounded-2xl py-6 bg-card border-border shadow-sm focus:shadow-md focus:border-primary/50 transition-all"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleRegisterNext()
                  }}
                />
              </div>
              {regConfirm.length > 0 && regPassword !== regConfirm && (
                <p className="text-xs text-destructive mt-0.5 animate-fade-in">
                  As senhas nao conferem
                </p>
              )}
            </div>

            {regError && (
              <div className="flex items-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 animate-fade-up">
                <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                <span className="text-sm text-destructive">{regError}</span>
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="flex flex-col gap-3 mt-8 animate-fade-up delay-200">
            <Button
              onClick={handleRegisterNext}
              className="w-full rounded-2xl py-7 text-base font-semibold shadow-lg shadow-primary/20 transition-all duration-200 active:scale-[0.98]"
            >
              Proximo passo
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          {/* Switch to login */}
          <div className="mt-auto pt-6 text-center animate-fade-in delay-300">
            <p className="text-sm text-muted-foreground">
              Ja tem conta?{" "}
              <button
                onClick={() => {
                  setStep("login")
                  setRegError("")
                }}
                className="font-semibold text-primary hover:underline"
              >
                Fazer login
              </button>
            </p>
          </div>
        </div>
      </div>
    )
  }

  // ================================================
  // REGISTER STEP 2: foto de perfil
  // ================================================
  return (
    <div className="flex min-h-dvh flex-col bg-background px-6 py-8 page-enter">
      <div className="w-full max-w-sm mx-auto flex flex-col flex-1 items-center">
        {/* Back */}
        <button
          onClick={() => setStep("register-info")}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors self-start mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>

        {/* Header */}
        <div className="text-center animate-fade-up">
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Monte seu perfil
          </h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Adicione uma foto para a galera te reconhecer no clube.
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mt-5 w-full animate-fade-up delay-75">
          <div className="h-1.5 flex-1 rounded-full bg-primary" />
          <div className="h-1.5 flex-1 rounded-full bg-primary" />
        </div>

        {/* Avatar */}
        <div className="relative mt-10 animate-scale-in delay-100">
          <div
            className="absolute -inset-2 rounded-full border-2 border-dashed border-primary/30 animate-spin-slow"
            style={{ animationDuration: "12s" }}
          />
          <Avatar className="h-36 w-36 border-4 border-primary shadow-xl shadow-primary/15">
            {avatarUrl ? (
              <AvatarImage
                src={avatarUrl}
                alt="Foto de perfil"
                className="object-cover"
              />
            ) : (
              <AvatarFallback className="bg-primary/10 text-primary text-4xl font-bold">
                {regName ? getInitials(regName) : <User className="h-12 w-12" />}
              </AvatarFallback>
            )}
          </Avatar>
          <button
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all duration-200 hover:scale-110 active:scale-95"
            aria-label="Adicionar foto"
          >
            <Camera className="h-5 w-5" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoSelect}
          />
        </div>

        {/* Name preview */}
        <div className="mt-6 text-center animate-fade-up delay-200">
          <p className="text-lg font-semibold text-foreground">{regName}</p>
          <p className="text-sm text-muted-foreground">{regEmail}</p>
        </div>

        {regError && (
          <div className="flex items-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 mt-4 animate-fade-up w-full">
            <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
            <span className="text-sm text-destructive">{regError}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3 mt-auto pt-8 w-full animate-fade-up delay-300">
          <Button
            onClick={handleRegisterSubmit}
            disabled={regLoading}
            className="w-full rounded-2xl py-7 text-base font-semibold shadow-lg shadow-primary/20 transition-all duration-200 disabled:opacity-60 active:scale-[0.98]"
          >
            {regLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                Criando conta...
              </span>
            ) : (
              <>
                Entrar no Clubinho
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>
          <button
            onClick={handleRegisterSubmit}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Pular foto por enquanto
          </button>
        </div>
      </div>
    </div>
  )
}
