-- Ticket A: Estafetas e Carrinhas (Expansão de Colunas e Tabelas)

-- 1. Expansão do Perfil do Estafeta
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS veiculo_fixo_id uuid REFERENCES public.vehicles(id);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS zona_fixa_id uuid REFERENCES public.delivery_zones(id);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS regime_reembolso text DEFAULT 'nenhum' CHECK (regime_reembolso IN ('nenhum', 'km', 'fixo_diario'));
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS valor_parada_tipo text DEFAULT 'global' CHECK (valor_parada_tipo IN ('global', 'especifico'));
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS valor_parada numeric DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS permissoes jsonb DEFAULT '{}'::jsonb;

-- 2. Expansão de Veículos (Carrinhas)
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS marca text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS modelo text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS ano integer;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS chassi text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS seguro_apolice text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS seguro_vencimento date;

-- 3. Logs de Gastos da Carrinha
CREATE TABLE IF NOT EXISTS public.vehicle_expenses (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE CASCADE,
    data date NOT NULL,
    tipo text NOT NULL CHECK (tipo IN ('combustivel', 'portagem', 'manutencao', 'limpeza', 'seguro', 'imposto', 'outro')),
    valor numeric NOT NULL,
    descricao text,
    fatura_url text,
    created_at timestamp with time zone DEFAULT now()
);

-- 4. Agendamento de Manutenção
CREATE TABLE IF NOT EXISTS public.vehicle_maintenance (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE CASCADE,
    data_agendada date NOT NULL,
    descricao text NOT NULL,
    km_esperada integer,
    status text DEFAULT 'pendente' CHECK (status IN ('pendente', 'em_curso', 'concluida', 'cancelada')),
    created_at timestamp with time zone DEFAULT now()
);

-- 5. Auditoria Universal (Lei de LGPD / GDPR)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    tabela text NOT NULL,
    registro_id uuid NOT NULL,
    acao text NOT NULL CHECK (acao IN ('INSERT', 'UPDATE', 'DELETE')),
    dados_anteriores jsonb,
    dados_novos jsonb,
    realizado_por uuid REFERENCES auth.users(id),
    created_at timestamp with time zone DEFAULT now()
);