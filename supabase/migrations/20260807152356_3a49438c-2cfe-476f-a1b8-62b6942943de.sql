
CREATE OR REPLACE FUNCTION public.is_editor() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'editor')
$$;

CREATE OR REPLACE FUNCTION public.is_moderator() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')
$$;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles public read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles self insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.builder_shoutouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text,
  category text,
  location text,
  blurb text,
  image_url text,
  link text,
  founder_id uuid REFERENCES public.founders(id) ON DELETE SET NULL,
  shoutout_date date NOT NULL DEFAULT current_date,
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.builder_shoutouts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.builder_shoutouts TO authenticated;
GRANT ALL ON public.builder_shoutouts TO service_role;
ALTER TABLE public.builder_shoutouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "shoutouts public read" ON public.builder_shoutouts FOR SELECT USING (published = true);
CREATE POLICY "shoutouts editor read" ON public.builder_shoutouts FOR SELECT TO authenticated USING (public.is_editor());
CREATE POLICY "shoutouts editor write" ON public.builder_shoutouts FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());
CREATE INDEX builder_shoutouts_date_idx ON public.builder_shoutouts (shoutout_date DESC);
CREATE TRIGGER builder_shoutouts_touch BEFORE UPDATE ON public.builder_shoutouts FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.nominations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nominee_name text NOT NULL,
  category text NOT NULL,
  organization text,
  description text NOT NULL,
  link text,
  photo_url text,
  location text,
  nominator_name text,
  nominator_email text,
  nominator_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending',
  admin_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.nominations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nominations TO authenticated;
GRANT ALL ON public.nominations TO service_role;
ALTER TABLE public.nominations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nominations public read approved" ON public.nominations FOR SELECT USING (status IN ('approved','featured'));
CREATE POLICY "nominations own read" ON public.nominations FOR SELECT TO authenticated USING (auth.uid() = nominator_user_id);
CREATE POLICY "nominations moderator read" ON public.nominations FOR SELECT TO authenticated USING (public.is_moderator());
CREATE POLICY "nominations anyone submit" ON public.nominations FOR INSERT WITH CHECK (status = 'pending');
CREATE POLICY "nominations moderator write" ON public.nominations FOR ALL TO authenticated USING (public.is_moderator()) WITH CHECK (public.is_moderator());
CREATE INDEX nominations_status_idx ON public.nominations (status, created_at DESC);
CREATE TRIGGER nominations_touch BEFORE UPDATE ON public.nominations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.voting_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text,
  description text,
  cover_url text,
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.voting_rounds TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.voting_rounds TO authenticated;
GRANT ALL ON public.voting_rounds TO service_role;
ALTER TABLE public.voting_rounds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rounds public read" ON public.voting_rounds FOR SELECT USING (status IN ('open','closed'));
CREATE POLICY "rounds moderator read" ON public.voting_rounds FOR SELECT TO authenticated USING (public.is_moderator());
CREATE POLICY "rounds admin write" ON public.voting_rounds FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE TRIGGER voting_rounds_touch BEFORE UPDATE ON public.voting_rounds FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.voting_nominees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id uuid NOT NULL REFERENCES public.voting_rounds(id) ON DELETE CASCADE,
  name text NOT NULL,
  organization text,
  blurb text,
  image_url text,
  founder_id uuid REFERENCES public.founders(id) ON DELETE SET NULL,
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  nomination_id uuid REFERENCES public.nominations(id) ON DELETE SET NULL,
  position integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.voting_nominees TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.voting_nominees TO authenticated;
GRANT ALL ON public.voting_nominees TO service_role;
ALTER TABLE public.voting_nominees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nominees public read" ON public.voting_nominees FOR SELECT USING (true);
CREATE POLICY "nominees admin write" ON public.voting_nominees FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE public.votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id uuid NOT NULL REFERENCES public.voting_rounds(id) ON DELETE CASCADE,
  nominee_id uuid NOT NULL REFERENCES public.voting_nominees(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (round_id, user_id)
);
GRANT SELECT, INSERT ON public.votes TO authenticated;
GRANT ALL ON public.votes TO service_role;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "votes own read" ON public.votes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "votes moderator read" ON public.votes FOR SELECT TO authenticated USING (public.is_moderator());
CREATE POLICY "votes own insert" ON public.votes FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (SELECT 1 FROM public.voting_rounds r WHERE r.id = round_id AND r.status = 'open' AND now() BETWEEN r.starts_at AND r.ends_at)
  AND EXISTS (SELECT 1 FROM public.voting_nominees n WHERE n.id = nominee_id AND n.round_id = votes.round_id)
);

CREATE OR REPLACE FUNCTION public.vote_tallies(_round_id uuid)
RETURNS TABLE (nominee_id uuid, vote_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT v.nominee_id, count(*)::bigint
  FROM public.votes v
  JOIN public.voting_rounds r ON r.id = v.round_id
  WHERE v.round_id = _round_id AND r.status IN ('open','closed')
  GROUP BY v.nominee_id
$$;
GRANT EXECUTE ON FUNCTION public.vote_tallies(uuid) TO anon, authenticated;

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text,
  message text NOT NULL,
  handled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_messages TO anon;
GRANT INSERT, SELECT, UPDATE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contact anyone send" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "contact admin read" ON public.contact_messages FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "contact admin update" ON public.contact_messages FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
