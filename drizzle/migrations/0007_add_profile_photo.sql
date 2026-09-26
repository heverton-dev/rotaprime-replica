ALTER TABLE public.profiles ADD COLUMN avatar_url text;
COMMENT ON COLUMN public.profiles.avatar_url IS 'Fotografia de perfil do estafeta em formato data URL otimizado para marcadores do mapa.';