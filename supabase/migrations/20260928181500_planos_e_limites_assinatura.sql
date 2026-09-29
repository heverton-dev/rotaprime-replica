-- ============================================================================
-- MIGRATION: Assinaturas, Limites de Estafetas e Controle de Planos (SaaS)
-- Aplicação: Prime Router
-- ============================================================================

-- 1. Tabela de controle de planos e limites da assinatura
CREATE TABLE IF NOT EXISTS public.empresa_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plano text NOT NULL CHECK (plano IN ('starter', 'pro', 'enterprise')) DEFAULT 'starter',
  max_estafetas integer NOT NULL DEFAULT 5,
  pode_live_dispatch boolean NOT NULL DEFAULT false,
  pode_fecho_financeiro boolean NOT NULL DEFAULT false,
  pode_exportar_pdf boolean NOT NULL DEFAULT false,
  status text NOT NULL CHECK (status IN ('ativo', 'cancelado', 'pendente', 'suspenso')) DEFAULT 'ativo',
  valor_base numeric(10,2) NOT NULL DEFAULT 49.00,
  valor_por_estafeta numeric(10,2) NOT NULL DEFAULT 15.00,
  notas text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.empresa_subscriptions ENABLE ROW LEVEL SECURITY;

-- Conceder permissões
GRANT SELECT ON public.empresa_subscriptions TO authenticated;
GRANT ALL ON public.empresa_subscriptions TO service_role;

-- Policies: Todos autenticados podem ver o plano ativo
DROP POLICY IF EXISTS "subscriptions_select_authenticated" ON public.empresa_subscriptions;
CREATE POLICY "subscriptions_select_authenticated" ON public.empresa_subscriptions
  FOR SELECT TO authenticated
  USING (true);

-- Apenas o papel 'god' pode atualizar/inserir planos
DROP POLICY IF EXISTS "subscriptions_modify_god" ON public.empresa_subscriptions;
CREATE POLICY "subscriptions_modify_god" ON public.empresa_subscriptions
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'god'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'god'
    )
  );

-- 2. Garantir registro padrão inicial (Plano Starter: até 5 estafetas)
INSERT INTO public.empresa_subscriptions (
  plano,
  max_estafetas,
  pode_live_dispatch,
  pode_fecho_financeiro,
  pode_exportar_pdf,
  status,
  valor_base,
  valor_por_estafeta,
  notas
)
SELECT 
  'starter',
  5,
  false,
  false,
  false,
  'ativo',
  49.00,
  15.00,
  'Plano padrão inicial configurado para o Prime Router'
WHERE NOT EXISTS (SELECT 1 FROM public.empresa_subscriptions);

-- 3. Função e Trigger para limitar a criação de estafetas no banco de dados
CREATE OR REPLACE FUNCTION public.check_limite_estafetas_fn()
RETURNS trigger AS $$
DECLARE
  v_total_ativos integer;
  v_max_permitido integer;
  v_plano text;
  v_is_god boolean;
BEGIN
  -- Se o papel sendo inserido ou atualizado não for 'estafeta', permite
  IF NEW.role <> 'estafeta' THEN
    RETURN NEW;
  END IF;

  -- Se quem está operando for 'god', bypass de verificação
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'god'
  ) INTO v_is_god;

  IF v_is_god THEN
    RETURN NEW;
  END IF;

  -- Obter os limites da assinatura ativa
  SELECT max_estafetas, plano INTO v_max_permitido, v_plano
  FROM public.empresa_subscriptions
  WHERE status = 'ativo'
  ORDER BY created_at DESC
  LIMIT 1;

  -- Se não houver configuração, adota limite seguro de 5
  IF v_max_permitido IS NULL THEN
    v_max_permitido := 5;
    v_plano := 'starter';
  END IF;

  -- Contar estafetas ativos no sistema
  SELECT count(DISTINCT ur.user_id) INTO v_total_ativos
  FROM public.user_roles ur
  JOIN public.profiles p ON p.id = ur.user_id
  WHERE ur.role = 'estafeta'
    AND p.ativo = true
    AND ur.user_id <> NEW.user_id; -- Não conta o próprio se for update

  -- Se já atingiu ou ultrapassou a cota
  IF v_total_ativos >= v_max_permitido THEN
    RAISE EXCEPTION 'Limite de estafetas atingido para o plano % (Capacidade máxima: % estafetas ativos). Por favor, realize o upgrade para o Plano Pro.', 
      UPPER(v_plano), v_max_permitido
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Associar trigger à tabela user_roles
DROP TRIGGER IF EXISTS trg_check_limite_estafetas ON public.user_roles;
CREATE TRIGGER trg_check_limite_estafetas
  BEFORE INSERT OR UPDATE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.check_limite_estafetas_fn();

-- 4. Função RPC segura para consulta de telemetria da assinatura
CREATE OR REPLACE FUNCTION public.get_subscription_status()
RETURNS json LANGUAGE plpgsql SECURITY DEFINER STABLE AS $$
DECLARE
  v_sub record;
  v_total_estafetas integer;
  v_resultado json;
BEGIN
  SELECT * INTO v_sub
  FROM public.empresa_subscriptions
  WHERE status = 'ativo'
  ORDER BY created_at DESC
  LIMIT 1;

  SELECT count(DISTINCT ur.user_id) INTO v_total_estafetas
  FROM public.user_roles ur
  JOIN public.profiles p ON p.id = ur.user_id
  WHERE ur.role = 'estafeta' AND p.ativo = true;

  v_resultado := json_build_object(
    'plano', COALESCE(v_sub.plano, 'starter'),
    'status', COALESCE(v_sub.status, 'ativo'),
    'max_estafetas', COALESCE(v_sub.max_estafetas, 5),
    'total_estafetas', COALESCE(v_total_estafetas, 0),
    'pode_live_dispatch', COALESCE(v_sub.pode_live_dispatch, false),
    'pode_fecho_financeiro', COALESCE(v_sub.pode_fecho_financeiro, false),
    'pode_exportar_pdf', COALESCE(v_sub.pode_exportar_pdf, false),
    'valor_base', COALESCE(v_sub.valor_base, 49.00),
    'valor_por_estafeta', COALESCE(v_sub.valor_por_estafeta, 15.00),
    'limite_atingido', (COALESCE(v_total_estafetas, 0) >= COALESCE(v_sub.max_estafetas, 5))
  );

  RETURN v_resultado;
END;
$$;
