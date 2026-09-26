CREATE TABLE public.courier_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lat double precision,
  lng double precision,
  mensagem text,
  estado text NOT NULL DEFAULT 'aberto' CHECK (estado IN ('aberto','resolvido')),
  created_at timestamptz NOT NULL DEFAULT now(),
  resolvido_em timestamptz,
  resolvido_por uuid REFERENCES auth.users(id)
);
GRANT SELECT, INSERT, UPDATE ON public.courier_alerts TO authenticated;
GRANT ALL ON public.courier_alerts TO service_role;
ALTER TABLE public.courier_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Estafeta cria os seus alertas" ON public.courier_alerts FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "Estafeta vê os seus alertas e gestores todos" ON public.courier_alerts FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_gestor(auth.uid()));
CREATE POLICY "Gestores resolvem alertas" ON public.courier_alerts FOR UPDATE TO authenticated
  USING (public.is_gestor(auth.uid())) WITH CHECK (public.is_gestor(auth.uid()));
CREATE INDEX courier_alerts_abertos_idx ON public.courier_alerts (estado, created_at DESC);
ALTER TABLE public.courier_alerts REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.courier_alerts;