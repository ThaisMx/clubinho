# Configuração do Clubinho com Supabase

## 1. Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) e crie uma conta (gratuita)
2. Clique em **New Project**
3. Preencha nome, senha do banco e região (escolha a mais próxima)
4. Aguarde o projeto ser criado (~2 min)

## 2. Configurar variáveis de ambiente

1. No Supabase: **Project Settings** > **API**
2. Copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** (chave pública) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. Edite o arquivo `.env.local` na raiz do projeto:

```
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 3. Executar o schema do banco

1. No Supabase: **SQL Editor** > **New query**
2. Copie todo o conteúdo de `supabase/migrations/001_initial_schema.sql`
3. Cole e clique em **Run**
4. Verifique se não há erros

**Se já rodou o schema e recebe "Database error saving new user" ao criar conta:**
- Execute o conteúdo de `supabase/migrations/002_fix_trigger.sql` no SQL Editor

## 4. Desabilitar confirmação de email (recomendado para desenvolvimento)

Por padrão o Supabase exige que o usuário confirme o email antes de fazer login. Para testar sem isso:

1. No Supabase: **Authentication** > **Providers** > **Email**
2. Desative **Confirm email**
3. Clique em **Save**

Depois disso, novos cadastros poderão fazer login imediatamente.

**Usuários já cadastrados:** Se você já criou conta com confirmação ativada:
- **Opção A:** No Supabase, vá em **Authentication** > **Users**, clique no usuário e marque **Email confirmed**
- **Opção B:** Verifique o email e clique no link de confirmação (pode estar no spam)
- **Opção C:** Desative a confirmação e crie uma nova conta com outro email

## 5. Rodar o app

```bash
npm run dev
```

Acesse http://localhost:3000 e crie uma conta. A sessão é armazenada em **cookies httpOnly** (seguro, não acessível via JavaScript).

---

## Segurança implementada

- ✅ Senhas com hash (Supabase usa bcrypt)
- ✅ Tokens em cookies httpOnly (não em localStorage)
- ✅ Row Level Security (RLS) em todas as tabelas
- ✅ HTTPS obrigatório em produção
