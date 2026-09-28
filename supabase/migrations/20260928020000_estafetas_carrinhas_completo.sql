-- Migration para suporte total a Gestão Corporativa de Estafetas, Carrinhas, Gastos, Manutenções e Auditoria LGPD/GDPR

-- 1. Campos extras em Profiles para Gestão Completa de Estafetas
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS veiculo_fixo_id uuid REFERENCES public.vehicles(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS zona_fixa_id uuid REFERENCES public.delivery_zones(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS zona_tipo text DEFAULT 'dinamica';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS zonas_autorizadas text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tem_carrinha boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS autorizado_levar_veiculo boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS base_tipo text DEFAULT 'empresa';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS residencia_endereco text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS regime_reembolso text DEFAULT 'nenhum';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS valor_parada_tipo text DEFAULT 'global';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS valor_parada numeric DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pode_ver_custos boolean DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pode_reportar_ocorrencia boolean DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pode_solicitar_reembolso boolean DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS requer_mudanca_senha boolean DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS nif text;

-- 2. Campos extras em Vehicles (Carrinhas)
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS marca text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS modelo text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS ano integer;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS chassi text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS combustivel text DEFAULT 'diesel';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS lotacao_kg numeric DEFAULT 1000;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS lotacao_m3 numeric DEFAULT 6;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS seguro_apolice text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS seguro_vencimento date;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS inspecao_vencimento date;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS notas text;

-- 3. Tabela de Despesas/Gastos das Carrinhas
CREATE TABLE IF NOT EXISTS public.vehicle_expenses (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE CASCADE,
    estafeta_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    data date NOT NULL DEFAULT CURRENT_DATE,
    tipo text NOT NULL CHECK (tipo IN ('combustivel', 'portagem', 'manutencao', 'limpeza', 'seguro', 'imposto', 'outro')),
    valor numeric NOT NULL,
    km_momento integer,
    descricao text,
    fatura_url text,
    created_at timestamp with time zone DEFAULT now()
);

-- 4. Tabela de Agendamento de Manutenção
CREATE TABLE IF NOT EXISTS public.vehicle_maintenance (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE CASCADE,
    data_agendada date NOT NULL,
    descricao text NOT NULL,
    oficina text,
    km_esperada integer,
    custo_estimado numeric,
    custo_real numeric,
    status text DEFAULT 'pendente' CHECK (status IN ('pendente', 'em_curso', 'concluida', 'cancelada')),
    created_at timestamp with time zone DEFAULT now()
);

-- Habilitar RLS e Políticas
ALTER TABLE public.vehicle_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_maintenance ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'allow_authenticated_all_vehicle_expenses') THEN
        CREATE POLICY allow_authenticated_all_vehicle_expenses ON public.vehicle_expenses FOR ALL TO authenticated USING (true) WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'allow_authenticated_all_vehicle_maintenance') THEN
        CREATE POLICY allow_authenticated_all_vehicle_maintenance ON public.vehicle_maintenance FOR ALL TO authenticated USING (true) WITH CHECK (true);
    END IF;
END $$;
