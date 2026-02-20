-- ========================================
-- Clubinho - Schema inicial
-- Execute no SQL Editor do Supabase Dashboard
-- ========================================

-- Extensao para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum types
CREATE TYPE role_type AS ENUM ('leader', 'co-leader', 'member');
CREATE TYPE cycle_stage AS ENUM ('theme', 'suggestions', 'voting', 'reading', 'discussion');
CREATE TYPE selection_method AS ENUM ('vote', 'raffle', 'leader');
CREATE TYPE club_privacy AS ENUM ('public', 'private');

-- Perfil do usuario (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT '??',
  avatar_url TEXT,
  streak INTEGER NOT NULL DEFAULT 0,
  books_read INTEGER NOT NULL DEFAULT 0,
  clubs_joined INTEGER NOT NULL DEFAULT 0,
  favorite_genres TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para criar perfil ao registrar
-- IMPORTANTE: SET search_path = '' evita "Database error saving new user"
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  user_name TEXT := COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1));
  user_avatar TEXT := COALESCE(NEW.raw_user_meta_data->>'avatar', UPPER(LEFT(COALESCE(user_name, ''), 2)));
  user_avatar_url TEXT := NEW.raw_user_meta_data->>'avatar_url';
BEGIN
  IF user_avatar = '' OR user_avatar IS NULL THEN
    user_avatar := '??';
  END IF;
  IF user_name = '' OR user_name IS NULL THEN
    user_name := split_part(NEW.email, '@', 1);
  END IF;
  INSERT INTO public.profiles (id, name, avatar, avatar_url)
  VALUES (NEW.id, user_name, user_avatar, user_avatar_url);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Livros (cache da Open Library)
CREATE TABLE books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  open_library_id TEXT UNIQUE,
  title TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'Desconhecido',
  cover TEXT,
  cover_url TEXT,
  pages INTEGER NOT NULL DEFAULT 200,
  genre TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clubes
CREATE TABLE clubs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cover_color TEXT NOT NULL DEFAULT '#C4841D',
  emoji TEXT NOT NULL DEFAULT '📚',
  privacy club_privacy NOT NULL DEFAULT 'private',
  member_count INTEGER NOT NULL DEFAULT 0,
  genre TEXT NOT NULL DEFAULT 'Geral',
  invite_code TEXT NOT NULL UNIQUE,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Membros do clube
CREATE TABLE club_members (
  club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role role_type NOT NULL DEFAULT 'member',
  progress INTEGER NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (club_id, user_id)
);

-- Ciclos do clube
CREATE TABLE cycles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  theme TEXT DEFAULT '',
  stage cycle_stage NOT NULL DEFAULT 'suggestions',
  selection_method selection_method NOT NULL DEFAULT 'vote',
  max_suggestions_per_person INTEGER NOT NULL DEFAULT 3,
  selected_book_id UUID REFERENCES books(id),
  deadline TIMESTAMPTZ NOT NULL,
  days_left INTEGER NOT NULL DEFAULT 30,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sugestoes de livros
CREATE TABLE book_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cycle_id UUID NOT NULL REFERENCES cycles(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  suggested_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  votes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Votos (quem votou em qual sugestao)
CREATE TABLE suggestion_votes (
  suggestion_id UUID REFERENCES book_suggestions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (suggestion_id, user_id)
);

-- Discussoes
CREATE TABLE discussions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  book_id UUID REFERENCES books(id) ON DELETE SET NULL,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  spoiler BOOLEAN NOT NULL DEFAULT FALSE,
  chapter TEXT,
  likes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Respostas de discussao
CREATE TABLE discussion_replies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  discussion_id UUID NOT NULL REFERENCES discussions(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quotes
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  book_id UUID REFERENCES books(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  page INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Progresso de leitura
CREATE TABLE reading_progress (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
  current_page INTEGER NOT NULL DEFAULT 0,
  total_pages INTEGER NOT NULL DEFAULT 1,
  weekly_goal INTEGER NOT NULL DEFAULT 50,
  weekly_read INTEGER NOT NULL DEFAULT 0,
  last_check_in DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, club_id)
);

-- Badges (referencia)
CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  description TEXT NOT NULL
);

-- Badges do usuario
CREATE TABLE user_badges (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, badge_id)
);

-- Historico de leitura (livros lidos por clube)
CREATE TABLE read_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  club_id UUID REFERENCES clubs(id) ON DELETE SET NULL,
  rating DECIMAL(2,1),
  read_in TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indices
CREATE INDEX idx_clubs_invite_code ON clubs(invite_code);
CREATE INDEX idx_cycles_club_id ON cycles(club_id);
CREATE INDEX idx_book_suggestions_cycle_id ON book_suggestions(cycle_id);
CREATE INDEX idx_discussions_club_id ON discussions(club_id);
CREATE INDEX idx_quotes_club_id ON quotes(club_id);
CREATE INDEX idx_club_members_user_id ON club_members(user_id);

-- ========================================
-- Row Level Security (RLS)
-- ========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE club_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE suggestion_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE read_history ENABLE ROW LEVEL SECURITY;

-- Profiles: usuario so acessa/edita o proprio
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can view other profiles" ON profiles FOR SELECT USING (true);

-- Clubs: membros podem ver; qualquer um pode ver publicos
CREATE POLICY "Anyone can view public clubs" ON clubs FOR SELECT USING (privacy = 'public');
CREATE POLICY "Members can view their clubs" ON clubs FOR SELECT USING (
  EXISTS (SELECT 1 FROM club_members WHERE club_id = clubs.id AND user_id = auth.uid())
);
CREATE POLICY "Authenticated can create clubs" ON clubs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Creator can update club" ON clubs FOR UPDATE USING (
  created_by = auth.uid() OR EXISTS (
    SELECT 1 FROM club_members WHERE club_id = clubs.id AND user_id = auth.uid() AND role IN ('leader', 'co-leader')
  )
);

-- Club members
CREATE POLICY "Members can view club members" ON club_members FOR SELECT USING (
  EXISTS (SELECT 1 FROM club_members cm WHERE cm.club_id = club_members.club_id AND cm.user_id = auth.uid())
);
CREATE POLICY "Leaders can manage members" ON club_members FOR ALL USING (
  EXISTS (SELECT 1 FROM club_members cm WHERE cm.club_id = club_members.club_id AND cm.user_id = auth.uid() AND cm.role IN ('leader', 'co-leader'))
);

-- Cycles (via club)
CREATE POLICY "Club members can view cycles" ON cycles FOR SELECT USING (
  EXISTS (SELECT 1 FROM club_members WHERE club_id = cycles.club_id AND user_id = auth.uid())
);
CREATE POLICY "Club members can manage cycles" ON cycles FOR ALL USING (
  EXISTS (SELECT 1 FROM club_members WHERE club_id = cycles.club_id AND user_id = auth.uid())
);

-- Books: leitura publica
CREATE POLICY "Anyone can read books" ON books FOR SELECT USING (true);
CREATE POLICY "Authenticated can insert books" ON books FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Book suggestions
CREATE POLICY "Club members can manage suggestions" ON book_suggestions FOR ALL USING (
  EXISTS (SELECT 1 FROM cycles c JOIN club_members cm ON cm.club_id = c.club_id WHERE c.id = book_suggestions.cycle_id AND cm.user_id = auth.uid())
);

-- Suggestion votes
CREATE POLICY "Club members can vote" ON suggestion_votes FOR ALL USING (
  EXISTS (SELECT 1 FROM book_suggestions bs JOIN cycles c ON c.id = bs.cycle_id JOIN club_members cm ON cm.club_id = c.club_id WHERE bs.id = suggestion_votes.suggestion_id AND cm.user_id = auth.uid())
);

-- Discussions
CREATE POLICY "Club members can manage discussions" ON discussions FOR ALL USING (
  EXISTS (SELECT 1 FROM club_members WHERE club_id = discussions.club_id AND user_id = auth.uid())
);

-- Discussion replies
CREATE POLICY "Club members can reply" ON discussion_replies FOR ALL USING (
  EXISTS (SELECT 1 FROM discussions d JOIN club_members cm ON cm.club_id = d.club_id WHERE d.id = discussion_replies.discussion_id AND cm.user_id = auth.uid())
);

-- Quotes
CREATE POLICY "Club members can manage quotes" ON quotes FOR ALL USING (
  EXISTS (SELECT 1 FROM club_members WHERE club_id = quotes.club_id AND user_id = auth.uid())
);

-- Reading progress
CREATE POLICY "Users can manage own progress" ON reading_progress FOR ALL USING (auth.uid() = user_id);

-- User badges
CREATE POLICY "Users can view badges" ON user_badges FOR SELECT USING (true);
CREATE POLICY "System can manage badges" ON user_badges FOR ALL USING (auth.uid() = user_id);

-- Read history
CREATE POLICY "Users can manage own history" ON read_history FOR ALL USING (auth.uid() = user_id);

-- Badges (tabela de referencia - leitura publica)
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read badges" ON badges FOR SELECT USING (true);
