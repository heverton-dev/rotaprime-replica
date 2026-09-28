ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS base_tipo text DEFAULT 'empresa' CHECK (base_tipo IN ('empresa', 'residencia')),
  ADD COLUMN IF NOT EXISTS autorizado_levar_veiculo boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS residencia_endereco text,
  ADD COLUMN IF NOT EXISTS residencia_lat numeric,
  ADD COLUMN IF NOT EXISTS residencia_lng numeric;
