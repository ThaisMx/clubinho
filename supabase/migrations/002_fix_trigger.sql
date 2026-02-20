-- ========================================
-- FIX: Trigger que causa "Database error saving new user"
-- Execute no SQL Editor do Supabase
-- ========================================
-- O trigger precisa de SET search_path = '' e nomes qualificados (public.profiles)

-- Remove trigger e funcao antigos
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Recria com o padrao recomendado pelo Supabase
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
