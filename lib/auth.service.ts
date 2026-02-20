"use client"

import { createClient } from "@/lib/supabase/client"

export type AuthResult = { success: boolean; error?: string }

export async function signUp(data: {
  email: string
  password: string
  name: string
  avatar: string
  avatarUrl?: string
}): Promise<AuthResult> {
  const supabase = createClient()

  const { error } = await supabase.auth.signUp({
    email: data.email.toLowerCase().trim(),
    password: data.password,
    options: {
      data: {
        name: data.name.trim(),
        avatar: data.avatar,
        avatar_url: data.avatarUrl,
      },
    },
  })

  if (error) {
    if (error.message.includes("already registered")) {
      return { success: false, error: "Este email já está cadastrado." }
    }
    // 429 = rate limit (muitas tentativas)
    if (error.status === 429 || error.message.toLowerCase().includes("too many")) {
      return { success: false, error: "Muitas tentativas. Aguarde 1–2 minutos e tente novamente." }
    }
    return { success: false, error: error.message }
  }

  return { success: true }
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const supabase = createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: email.toLowerCase().trim(),
    password,
  })

  if (error) {
    if (error.message.includes("Invalid login")) {
      return { success: false, error: "Email ou senha incorretos. Tente novamente." }
    }
    if (error.message.includes("Email not confirmed") || error.message.includes("email_not_confirmed")) {
      return { success: false, error: "Confirme seu email antes de entrar. Verifique a caixa de entrada e o spam." }
    }
    if (error.status === 429 || error.message.toLowerCase().includes("too many")) {
      return { success: false, error: "Muitas tentativas. Aguarde 1–2 minutos e tente novamente." }
    }
    return { success: false, error: error.message }
  }

  return { success: true }
}

export async function signOut(): Promise<void> {
  const supabase = createClient()
  await supabase.auth.signOut()
}
