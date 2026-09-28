-- Migration: 20260928030000_shift_audit_events.sql
-- TICKET-SEC-01: Schema de Banco de Dados para Auditoria de Jornada & Telemetria

CREATE TABLE IF NOT EXISTS public.shift_audit_events (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id uuid,
    tipo_evento text NOT NULL CHECK (
        tipo_evento IN (
            'checkin', 
            'pausa_inicio', 
            'pausa_fim', 
            'carga_inicio', 
            'carga_concluida', 
            'parada_chegada', 
            'parada_concluida', 
            'parada_insucesso', 
            'fecho_caixa', 
            'checkout'
        )
    ),
    -- Referências de Negócio
    route_id uuid REFERENCES public.delivery_routes(id) ON DELETE SET NULL,
    stop_id uuid REFERENCES public.stops(id) ON DELETE SET NULL,
    
    -- Dados Temporais Bitemporais
    timestamp_dispositivo timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    divergencia_tempo_segundos integer GENERATED ALWAYS AS (
        ROUND(EXTRACT(EPOCH FROM (created_at - timestamp_dispositivo)))
    ) STORED,

    -- Telemetria Espacial
    lat double precision,
    lng double precision,
    precisao_m numeric,
    altitude numeric,
    velocidade_kmh numeric,
    
    -- Heurísticas Anti-Fraude
    is_mock_location boolean DEFAULT false,
    distancia_parada_m numeric,
    flag_anomalia jsonb DEFAULT '{}'::jsonb,
    
    -- Dispositivo & Auditoria
    ip_origem text,
    user_agent text,
    dispositivo_hash text,
    is_god_bypass boolean DEFAULT false,
    metadados jsonb DEFAULT '{}'::jsonb
);

-- Índices de Alta Performance
CREATE INDEX IF NOT EXISTS idx_shift_audit_user_data ON public.shift_audit_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shift_audit_route ON public.shift_audit_events(route_id);
CREATE INDEX IF NOT EXISTS idx_shift_audit_tipo ON public.shift_audit_events(tipo_evento);
CREATE INDEX IF NOT EXISTS idx_shift_audit_flags ON public.shift_audit_events USING gin (flag_anomalia);

-- Habilitar RLS
ALTER TABLE public.shift_audit_events ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "shift_audit_insert_own" ON public.shift_audit_events;
CREATE POLICY "shift_audit_insert_own" ON public.shift_audit_events
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id OR public.is_gestor(auth.uid()));

DROP POLICY IF EXISTS "shift_audit_select_policy" ON public.shift_audit_events;
CREATE POLICY "shift_audit_select_policy" ON public.shift_audit_events
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id OR public.is_gestor(auth.uid()));

-- Bloquear rigorosamente UPDATE e DELETE na tabela (Imutabilidade)
REVOKE UPDATE, DELETE ON public.shift_audit_events FROM authenticated;
REVOKE UPDATE, DELETE ON public.shift_audit_events FROM anon;
