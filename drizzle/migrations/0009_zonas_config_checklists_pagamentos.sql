-- ============================================================
-- Definições da empresa (linha única)
-- ============================================================
CREATE TABLE public.company_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  nome_empresa text NOT NULL DEFAULT 'Prime Router',
  nif text,
  morada text,
  telefone text,
  email text,
  valor_entrega numeric NOT NULL DEFAULT 0.85,
  valor_recolha numeric NOT NULL DEFAULT 0.85,
  custos_reembolsaveis jsonb NOT NULL DEFAULT '{"combustivel": true, "portagem": true, "estacionamento": true, "outro": false}'::jsonb,
  periodicidade_pagamento text NOT NULL DEFAULT 'semanal',
  otimizacao_por_estafeta boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.company_settings TO authenticated;
GRANT INSERT, UPDATE ON public.company_settings TO authenticated;
GRANT ALL ON public.company_settings TO service_role;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY settings_select ON public.company_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY settings_insert_gestor ON public.company_settings FOR INSERT TO authenticated WITH CHECK (public.is_gestor(auth.uid()));
CREATE POLICY settings_update_gestor ON public.company_settings FOR UPDATE TO authenticated USING (public.is_gestor(auth.uid())) WITH CHECK (public.is_gestor(auth.uid()));
CREATE TRIGGER company_settings_updated_at BEFORE UPDATE ON public.company_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
INSERT INTO public.company_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Zonas geográficas
-- ============================================================
CREATE TABLE public.zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  descricao text,
  cor text NOT NULL DEFAULT '#1f3f66',
  codigos_postais text[] NOT NULL DEFAULT '{}',
  poligono jsonb NOT NULL DEFAULT '[]'::jsonb,
  centro_lat double precision,
  centro_lng double precision,
  vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE SET NULL,
  estafeta_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  atribuicao text NOT NULL DEFAULT 'fixa',
  ativa boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.zones TO authenticated;
GRANT ALL ON public.zones TO service_role;
ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER zones_updated_at BEFORE UPDATE ON public.zones FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- Rotas: zona, origem, tempos
-- ============================================================
ALTER TABLE public.delivery_routes ADD COLUMN zone_id uuid REFERENCES public.zones(id) ON DELETE SET NULL;
ALTER TABLE public.delivery_routes ADD COLUMN origem text NOT NULL DEFAULT 'gestao';
ALTER TABLE public.delivery_routes ADD COLUMN criada_por uuid;
ALTER TABLE public.delivery_routes ADD COLUMN iniciada_em timestamptz;
ALTER TABLE public.delivery_routes ADD COLUMN concluida_em timestamptz;
ALTER TABLE public.delivery_routes ADD COLUMN notas text;
COMMENT ON COLUMN public.delivery_routes.valor_por_parada IS 'DEPRECATED: valor resolvido por company_settings/profiles e guardado em stops.valor_pago';
CREATE INDEX IF NOT EXISTS delivery_routes_zone_idx ON public.delivery_routes(zone_id);
CREATE INDEX IF NOT EXISTS delivery_routes_data_idx ON public.delivery_routes(data);

-- Políticas das zonas (depois de existir delivery_routes.zone_id)
CREATE POLICY zones_select ON public.zones FOR SELECT TO authenticated
  USING (public.is_gestor(auth.uid()) OR estafeta_id = auth.uid()
         OR EXISTS (SELECT 1 FROM public.delivery_routes r WHERE r.zone_id = zones.id AND r.estafeta_id = auth.uid()));
CREATE POLICY zones_write_gestor ON public.zones FOR ALL TO authenticated USING (public.is_gestor(auth.uid())) WITH CHECK (public.is_gestor(auth.uid()));

-- ============================================================
-- Perfis: valores específicos, permissões granulares, política de custos
-- ============================================================
ALTER TABLE public.profiles ADD COLUMN valor_entrega numeric;
ALTER TABLE public.profiles ADD COLUMN valor_recolha numeric;
ALTER TABLE public.profiles ADD COLUMN pode_otimizar boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN pode_criar_carga boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN pode_inserir_em_rota_iniciada boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN custos_reembolsaveis jsonb;
ALTER TABLE public.profiles ADD COLUMN periodicidade_pagamento text;
ALTER TABLE public.profiles ADD COLUMN iban text;
ALTER TABLE public.profiles ADD COLUMN nif text;

-- Campos administrativos do perfil só podem ser alterados por gestores
CREATE OR REPLACE FUNCTION public.protect_profile_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.is_gestor(auth.uid()) THEN
    RETURN NEW;
  END IF;
  NEW.valor_entrega := OLD.valor_entrega;
  NEW.valor_recolha := OLD.valor_recolha;
  NEW.pode_otimizar := OLD.pode_otimizar;
  NEW.pode_criar_carga := OLD.pode_criar_carga;
  NEW.pode_inserir_em_rota_iniciada := OLD.pode_inserir_em_rota_iniciada;
  NEW.custos_reembolsaveis := OLD.custos_reembolsaveis;
  NEW.periodicidade_pagamento := OLD.periodicidade_pagamento;
  NEW.ativo := OLD.ativo;
  RETURN NEW;
END;
$$;
CREATE TRIGGER profiles_protect_admin_fields BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.protect_profile_admin_fields();

-- ============================================================
-- Checklists dinâmicos
-- ============================================================
CREATE TABLE public.checklist_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  tipo text NOT NULL DEFAULT 'entrega',
  ambito text NOT NULL DEFAULT 'global',
  estafeta_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  campos jsonb NOT NULL DEFAULT '[]'::jsonb,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.checklist_templates TO authenticated;
GRANT ALL ON public.checklist_templates TO service_role;
ALTER TABLE public.checklist_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY checklists_select ON public.checklist_templates FOR SELECT TO authenticated USING (public.is_gestor(auth.uid()) OR ativo);
CREATE POLICY checklists_write_gestor ON public.checklist_templates FOR ALL TO authenticated USING (public.is_gestor(auth.uid())) WITH CHECK (public.is_gestor(auth.uid()));
CREATE TRIGGER checklist_templates_updated_at BEFORE UPDATE ON public.checklist_templates FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- Paradas: checklist específico, valor pago, transferência, origem
-- ============================================================
ALTER TABLE public.stops ADD COLUMN checklist_template_id uuid REFERENCES public.checklist_templates(id) ON DELETE SET NULL;
ALTER TABLE public.stops ADD COLUMN valor_pago numeric;
ALTER TABLE public.stops ADD COLUMN transferida_de uuid REFERENCES public.delivery_routes(id) ON DELETE SET NULL;
ALTER TABLE public.stops ADD COLUMN transferida_em timestamptz;
ALTER TABLE public.stops ADD COLUMN criada_por uuid;
ALTER TABLE public.stops ADD COLUMN origem text NOT NULL DEFAULT 'manual';
ALTER TABLE public.stops ADD COLUMN codigo_barras text;
ALTER TABLE public.stops ADD COLUMN notas text;
ALTER TABLE public.stops ADD COLUMN fotos jsonb NOT NULL DEFAULT '[]'::jsonb;
CREATE INDEX IF NOT EXISTS stops_route_idx ON public.stops(route_id);
CREATE INDEX IF NOT EXISTS stops_concluida_idx ON public.stops(concluida_em);

-- Valor resolvido de uma parada: específico do estafeta > global da empresa > valor da rota
CREATE OR REPLACE FUNCTION public.valor_parada(_estafeta uuid, _tipo text, _route_id uuid)
RETURNS numeric
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(
    (SELECT CASE WHEN _tipo = 'recolha' THEN p.valor_recolha ELSE p.valor_entrega END FROM public.profiles p WHERE p.id = _estafeta),
    (SELECT CASE WHEN _tipo = 'recolha' THEN s.valor_recolha ELSE s.valor_entrega END FROM public.company_settings s WHERE s.id = 1),
    (SELECT r.valor_por_parada FROM public.delivery_routes r WHERE r.id = _route_id),
    0
  );
$$;

-- Ao concluir, o valor pago é fixado no servidor (o estafeta não o define)
CREATE OR REPLACE FUNCTION public.stops_before_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE _estafeta uuid;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_gestor(auth.uid()) THEN
    NEW.valor_pago := OLD.valor_pago;
    NEW.route_id := OLD.route_id;
    NEW.transferida_de := OLD.transferida_de;
    NEW.transferida_em := OLD.transferida_em;
  END IF;
  IF NEW.estado = 'concluida' AND (OLD.estado IS DISTINCT FROM 'concluida' OR NEW.valor_pago IS NULL) THEN
    SELECT r.estafeta_id INTO _estafeta FROM public.delivery_routes r WHERE r.id = NEW.route_id;
    NEW.valor_pago := public.valor_parada(_estafeta, NEW.tipo, NEW.route_id);
  END IF;
  IF NEW.route_id IS DISTINCT FROM OLD.route_id THEN
    NEW.transferida_de := OLD.route_id;
    NEW.transferida_em := now();
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER stops_before_update_trg BEFORE UPDATE ON public.stops FOR EACH ROW EXECUTE FUNCTION public.stops_before_update();

-- Estafeta pode inserir paradas nas suas rotas quando autorizado
CREATE POLICY stops_insert_estafeta ON public.stops FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.delivery_routes r
      JOIN public.profiles p ON p.id = auth.uid()
      WHERE r.id = stops.route_id AND r.estafeta_id = auth.uid()
        AND ((r.estado = 'planeada' AND p.pode_criar_carga) OR (r.estado = 'em_curso' AND p.pode_inserir_em_rota_iniciada))
    )
  );

-- Estafeta pode criar a sua própria rota do dia (carga) quando autorizado
CREATE POLICY routes_insert_estafeta ON public.delivery_routes FOR INSERT TO authenticated
  WITH CHECK (estafeta_id = auth.uid() AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.pode_criar_carga));

-- Estafeta só altera estado e tempos da sua rota
CREATE OR REPLACE FUNCTION public.protect_route_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.is_gestor(auth.uid()) THEN
    RETURN NEW;
  END IF;
  NEW.estafeta_id := OLD.estafeta_id;
  NEW.vehicle_id := OLD.vehicle_id;
  NEW.zone_id := OLD.zone_id;
  NEW.valor_por_parada := OLD.valor_por_parada;
  NEW.data := OLD.data;
  NEW.origem := OLD.origem;
  NEW.criada_por := OLD.criada_por;
  RETURN NEW;
END;
$$;
CREATE TRIGGER routes_protect_fields BEFORE UPDATE ON public.delivery_routes FOR EACH ROW EXECUTE FUNCTION public.protect_route_fields();

-- ============================================================
-- Pagamentos a estafetas
-- ============================================================
CREATE TABLE public.courier_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  periodicidade text NOT NULL DEFAULT 'semanal',
  periodo_inicio date NOT NULL,
  periodo_fim date NOT NULL,
  paradas_pagas integer NOT NULL DEFAULT 0,
  valor_paradas numeric NOT NULL DEFAULT 0,
  valor_reembolsos numeric NOT NULL DEFAULT 0,
  ajustes numeric NOT NULL DEFAULT 0,
  valor_total numeric NOT NULL DEFAULT 0,
  data_pagamento date,
  metodo text,
  referencia text,
  comprovativo_img text,
  notas text,
  estado text NOT NULL DEFAULT 'pendente',
  criado_por uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.courier_payments TO authenticated;
GRANT ALL ON public.courier_payments TO service_role;
ALTER TABLE public.courier_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY payments_select ON public.courier_payments FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_gestor(auth.uid()));
CREATE POLICY payments_write_gestor ON public.courier_payments FOR ALL TO authenticated USING (public.is_gestor(auth.uid())) WITH CHECK (public.is_gestor(auth.uid()));
CREATE TRIGGER courier_payments_updated_at BEFORE UPDATE ON public.courier_payments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX IF NOT EXISTS courier_payments_user_idx ON public.courier_payments(user_id, periodo_inicio);

-- ============================================================
-- Custos: política de reembolso, estado, comprovativo, ligação ao pagamento
-- ============================================================
ALTER TABLE public.expenses ADD COLUMN reembolsavel boolean NOT NULL DEFAULT true;
ALTER TABLE public.expenses ADD COLUMN estado text NOT NULL DEFAULT 'pendente';
ALTER TABLE public.expenses ADD COLUMN comprovativo_img text;
ALTER TABLE public.expenses ADD COLUMN payment_id uuid REFERENCES public.courier_payments(id) ON DELETE SET NULL;
ALTER TABLE public.expenses ADD COLUMN km integer;
CREATE INDEX IF NOT EXISTS expenses_user_data_idx ON public.expenses(user_id, data);

CREATE OR REPLACE FUNCTION public.expenses_apply_policy()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE _override jsonb; _global jsonb; _valor text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT p.custos_reembolsaveis INTO _override FROM public.profiles p WHERE p.id = NEW.user_id;
    SELECT s.custos_reembolsaveis INTO _global FROM public.company_settings s WHERE s.id = 1;
    _valor := COALESCE(_override ->> NEW.tipo, _global ->> NEW.tipo, 'true');
    NEW.reembolsavel := (_valor = 'true');
    IF auth.uid() IS NOT NULL AND NOT public.is_gestor(auth.uid()) THEN
      NEW.estado := 'pendente';
      NEW.payment_id := NULL;
    END IF;
    RETURN NEW;
  END IF;
  IF auth.uid() IS NOT NULL AND NOT public.is_gestor(auth.uid()) THEN
    NEW.estado := OLD.estado;
    NEW.payment_id := OLD.payment_id;
    NEW.reembolsavel := OLD.reembolsavel;
    NEW.user_id := OLD.user_id;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER expenses_policy_trg BEFORE INSERT OR UPDATE ON public.expenses FOR EACH ROW EXECUTE FUNCTION public.expenses_apply_policy();

-- ============================================================
-- Alertas: motivo
-- ============================================================
ALTER TABLE public.courier_alerts ADD COLUMN motivo text NOT NULL DEFAULT 'outro';

-- ============================================================
-- Tempo real
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'delivery_routes') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.delivery_routes;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'expenses') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.expenses;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'courier_payments') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.courier_payments;
  END IF;
END $$;
ALTER TABLE public.stops REPLICA IDENTITY FULL;
ALTER TABLE public.courier_alerts REPLICA IDENTITY FULL;