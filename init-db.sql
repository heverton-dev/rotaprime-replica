-- =============================================================================
-- AIDD-BRIDGE: CONSOLIDATED POSTGRESQL INITIALIZATION
-- Gerado determinísticamente para execução em PostgreSQL Puro / Self-Hosted VPS
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- EMULAÇÃO DO SCHEMA AUTH (SUPABASE COMPATIBILITY LAYER)
-- Permite que Foreign Keys (REFERENCES auth.users) e RLS (auth.uid()) funcionem nativamente
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE IF NOT EXISTS auth.users (
    instance_id uuid,
    id uuid NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
    aud varchar(255),
    role varchar(255),
    email varchar(255),
    encrypted_password varchar(255),
    email_confirmed_at timestamptz,
    invited_at timestamptz,
    confirmation_token varchar(255),
    confirmation_sent_at timestamptz,
    recovery_token varchar(255),
    recovery_sent_at timestamptz,
    email_change_token_new varchar(255),
    email_change varchar(255),
    email_change_sent_at timestamptz,
    last_sign_in_at timestamptz,
    raw_app_meta_data jsonb,
    raw_user_meta_data jsonb,
    is_super_admin boolean,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    phone text,
    phone_confirmed_at timestamptz,
    phone_change text DEFAULT '',
    phone_change_token varchar(255) DEFAULT '',
    phone_change_sent_at timestamptz,
    email_change_token_current varchar(255) DEFAULT '',
    email_change_confirm_status smallint DEFAULT 0,
    banned_until timestamptz,
    reauthentication_token varchar(255) DEFAULT '',
    reauthentication_sent_at timestamptz,
    is_sso_user boolean NOT NULL DEFAULT false,
    deleted_at timestamptz,
    is_anonymous boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS auth.identities (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    provider_id text NOT NULL,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    identity_data jsonb NOT NULL,
    provider text NOT NULL,
    last_sign_in_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    email text GENERATED ALWAYS AS (lower(identity_data ->> 'email')) STORED,
    UNIQUE (provider_id, provider)
);

-- Lê o claim tanto do estilo antigo do PostgREST (uma GUC por claim,
-- "request.jwt.claim.<nome>") quanto do estilo atual (PostgREST >= 11,
-- uma única GUC JSON "request.jwt.claims"). PGRST_DB_USE_LEGACY_GUCS foi
-- removido nas versões recentes, então depender só da GUC antiga faz
-- auth.uid() sempre retornar NULL e todo RLS baseado nela travar o
-- acesso do próprio usuário autenticado.
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claim.sub', true), ''),
    (NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION auth.role() RETURNS text AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    (NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')
  )::text;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION auth.email() RETURNS text AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claim.email', true), ''),
    (NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email')
  )::text;
$$ LANGUAGE sql STABLE;

-- auth.jwt() — devolve o crachá (token) inteiro como JSON, igual a Supabase
-- real. Muitas políticas de RLS geradas pela Lovable usam isso pra ler dado
-- extra do usuário (ex: auth.jwt() -> 'app_metadata' ->> 'empresa_id'), não
-- só uid/role/email. Sem essa função, qualquer política que a use trava com
-- "function auth.jwt() does not exist" assim que alguém tenta acessar.
CREATE OR REPLACE FUNCTION auth.jwt() RETURNS jsonb AS $$
  SELECT COALESCE(NULLIF(current_setting('request.jwt.claims', true), ''), '{}')::jsonb;
$$ LANGUAGE sql STABLE;

-- Roles para PostgREST (emulação Supabase REST API)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'anon') THEN
        CREATE ROLE anon NOLOGIN;
    END IF;
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'authenticated') THEN
        CREATE ROLE authenticated NOLOGIN;
    END IF;
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'service_role') THEN
        CREATE ROLE service_role NOLOGIN BYPASSRLS;
    END IF;
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'authenticator') THEN
        CREATE ROLE authenticator NOINHERIT LOGIN PASSWORD 'aidd_authenticator_pwd';
    END IF;
END
$$;

-- Garante BYPASSRLS mesmo se service_role já existia de uma execução anterior
-- sem essa flag. Sem isso, a "chave mestra" fica presa pelas mesmas travas de
-- RLS de um usuário comum — descoberto testando upload real no Storage: toda
-- criação de bucket/objeto é feita como service_role e trava com "new row
-- violates row-level security policy" até essa role poder ignorar RLS, igual
-- ao Supabase de verdade.
ALTER ROLE service_role BYPASSRLS;

GRANT anon TO authenticator;
GRANT authenticated TO authenticator;
GRANT service_role TO authenticator;

-- Grants nos schemas
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
GRANT SELECT ON auth.users TO anon, authenticated, service_role;
GRANT SELECT ON auth.identities TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;

-- =============================================================================
-- MIGRAÇÕES DE DOMÍNIO
-- =============================================================================


-- >>> INICIO: 20260925172456_7d2cddb4-dcf7-4c84-bda2-9f2416ae8c24.sql <<<
-- ROLES
CREATE TYPE public.app_role AS ENUM ('god','super_admin','admin','colaborador','estafeta');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL DEFAULT '',
  telefone text,
  carta_conducao text,
  base text,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_gestor(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('god','super_admin','admin','colaborador')
  );
$$;

CREATE POLICY "profiles_select_self_or_gestor" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_gestor(auth.uid()));
CREATE POLICY "profiles_update_self_or_gestor" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.is_gestor(auth.uid()));
CREATE POLICY "profiles_insert_self" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "user_roles_select_self_or_gestor" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_gestor(auth.uid()));

-- signup trigger: profile + first user becomes admin
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE has_any boolean;
BEGIN
  INSERT INTO public.profiles (id, nome)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;

  SELECT EXISTS (SELECT 1 FROM public.user_roles) INTO has_any;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, CASE WHEN has_any THEN 'estafeta'::public.app_role ELSE 'admin'::public.app_role END)
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- VEHICLES
CREATE TABLE public.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  matricula text NOT NULL UNIQUE,
  modelo text NOT NULL DEFAULT '',
  estado text NOT NULL DEFAULT 'ativa',
  km integer NOT NULL DEFAULT 0,
  proxima_manutencao date,
  estafeta_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vehicles TO authenticated;
GRANT ALL ON public.vehicles TO service_role;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "vehicles_select" ON public.vehicles FOR SELECT TO authenticated
  USING (public.is_gestor(auth.uid()) OR estafeta_id = auth.uid());
CREATE POLICY "vehicles_write" ON public.vehicles FOR ALL TO authenticated
  USING (public.is_gestor(auth.uid())) WITH CHECK (public.is_gestor(auth.uid()));

-- ROUTES
CREATE TABLE public.delivery_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  data date NOT NULL DEFAULT current_date,
  estafeta_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE SET NULL,
  estado text NOT NULL DEFAULT 'planeada',
  valor_por_parada numeric(10,2) NOT NULL DEFAULT 0.70,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.delivery_routes TO authenticated;
GRANT ALL ON public.delivery_routes TO service_role;
ALTER TABLE public.delivery_routes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "routes_select" ON public.delivery_routes FOR SELECT TO authenticated
  USING (public.is_gestor(auth.uid()) OR estafeta_id = auth.uid());
CREATE POLICY "routes_update_own" ON public.delivery_routes FOR UPDATE TO authenticated
  USING (public.is_gestor(auth.uid()) OR estafeta_id = auth.uid());
CREATE POLICY "routes_insert_gestor" ON public.delivery_routes FOR INSERT TO authenticated
  WITH CHECK (public.is_gestor(auth.uid()));
CREATE POLICY "routes_delete_gestor" ON public.delivery_routes FOR DELETE TO authenticated
  USING (public.is_gestor(auth.uid()));

-- STOPS
CREATE TABLE public.stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id uuid NOT NULL REFERENCES public.delivery_routes(id) ON DELETE CASCADE,
  ordem integer NOT NULL DEFAULT 1,
  tipo text NOT NULL DEFAULT 'entrega',
  cliente text NOT NULL DEFAULT '',
  telefone text,
  morada text NOT NULL,
  codigo_postal text,
  lat double precision,
  lng double precision,
  objetos integer NOT NULL DEFAULT 1,
  estado text NOT NULL DEFAULT 'pendente',
  checklist jsonb NOT NULL DEFAULT '{}'::jsonb,
  assinatura_nome text,
  foto_url text,
  motivo_insucesso text,
  iniciada_em timestamptz,
  concluida_em timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stops TO authenticated;
GRANT ALL ON public.stops TO service_role;
ALTER TABLE public.stops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "stops_select" ON public.stops FOR SELECT TO authenticated
  USING (public.is_gestor(auth.uid()) OR EXISTS (
    SELECT 1 FROM public.delivery_routes r WHERE r.id = route_id AND r.estafeta_id = auth.uid()));
CREATE POLICY "stops_update" ON public.stops FOR UPDATE TO authenticated
  USING (public.is_gestor(auth.uid()) OR EXISTS (
    SELECT 1 FROM public.delivery_routes r WHERE r.id = route_id AND r.estafeta_id = auth.uid()));
CREATE POLICY "stops_insert_gestor" ON public.stops FOR INSERT TO authenticated
  WITH CHECK (public.is_gestor(auth.uid()));
CREATE POLICY "stops_delete_gestor" ON public.stops FOR DELETE TO authenticated
  USING (public.is_gestor(auth.uid()));

-- TIME ENTRIES
CREATE TABLE public.time_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo text NOT NULL,
  lat double precision,
  lng double precision,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.time_entries TO authenticated;
GRANT ALL ON public.time_entries TO service_role;
ALTER TABLE public.time_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "time_entries_select" ON public.time_entries FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_gestor(auth.uid()));
CREATE POLICY "time_entries_insert_self" ON public.time_entries FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- EXPENSES
CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  route_id uuid REFERENCES public.delivery_routes(id) ON DELETE SET NULL,
  tipo text NOT NULL DEFAULT 'combustivel',
  valor numeric(10,2) NOT NULL DEFAULT 0,
  descricao text,
  data date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO authenticated;
GRANT ALL ON public.expenses TO service_role;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expenses_select" ON public.expenses FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_gestor(auth.uid()));
CREATE POLICY "expenses_insert_self" ON public.expenses FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "expenses_update" ON public.expenses FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.is_gestor(auth.uid()));
CREATE POLICY "expenses_delete" ON public.expenses FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_gestor(auth.uid()));

-- MAINTENANCE
CREATE TABLE public.maintenance_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  criado_por uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  descricao text NOT NULL,
  estado text NOT NULL DEFAULT 'aberto',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.maintenance_requests TO authenticated;
GRANT ALL ON public.maintenance_requests TO service_role;
ALTER TABLE public.maintenance_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "maint_select" ON public.maintenance_requests FOR SELECT TO authenticated
  USING (public.is_gestor(auth.uid()) OR criado_por = auth.uid());
CREATE POLICY "maint_insert" ON public.maintenance_requests FOR INSERT TO authenticated
  WITH CHECK (criado_por = auth.uid() OR public.is_gestor(auth.uid()));
CREATE POLICY "maint_update_gestor" ON public.maintenance_requests FOR UPDATE TO authenticated
  USING (public.is_gestor(auth.uid()));

-- SEED
INSERT INTO public.vehicles (id, matricula, modelo, estado, km, proxima_manutencao) VALUES
  ('11111111-1111-4111-8111-111111111111','AA-12-BB','Renault Kangoo','ativa',84210,'2026-11-15'),
  ('22222222-2222-4222-8222-222222222222','CC-34-DD','Peugeot Partner','manutencao',132500,'2026-10-02');

INSERT INTO public.delivery_routes (id, nome, data, vehicle_id, estado, valor_por_parada) VALUES
  ('33333333-3333-4333-8333-333333333333','Lisboa Centro - Manhã', current_date, '11111111-1111-4111-8111-111111111111','planeada',0.85);

INSERT INTO public.stops (route_id, ordem, tipo, cliente, telefone, morada, codigo_postal, lat, lng, objetos) VALUES
  ('33333333-3333-4333-8333-333333333333',1,'entrega','Ana Marques','+351912000001','Rua Augusta 24, Lisboa','1100-048',38.7118,-9.1394,2),
  ('33333333-3333-4333-8333-333333333333',2,'entrega','João Pinto','+351912000002','Praça do Comércio 8, Lisboa','1100-148',38.7075,-9.1364,1),
  ('33333333-3333-4333-8333-333333333333',3,'entrega','Sofia Lopes','+351912000003','Av. da Liberdade 110, Lisboa','1250-096',38.7205,-9.1454,3),
  ('33333333-3333-4333-8333-333333333333',4,'recolha','Loja Bairro Alto','+351912000004','Rua da Rosa 55, Lisboa','1200-386',38.7139,-9.1459,1),
  ('33333333-3333-4333-8333-333333333333',5,'entrega','Miguel Costa','+351912000005','Rua Garrett 12, Lisboa','1200-204',38.7107,-9.1417,1),
  ('33333333-3333-4333-8333-333333333333',6,'entrega','Clara Nunes','+351912000006','Campo de Ourique 300, Lisboa','1350-000',38.7186,-9.1671,2);
-- >>> FIM: 20260925172456_7d2cddb4-dcf7-4c84-bda2-9f2416ae8c24.sql <<<


-- >>> INICIO: 20260925172519_9edb6c07-aead-42a1-9f31-e6e5d2c2710e.sql <<<
REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.is_gestor(uuid) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_gestor(uuid) TO authenticated;
-- >>> FIM: 20260925172519_9edb6c07-aead-42a1-9f31-e6e5d2c2710e.sql <<<


-- >>> INICIO: 20260925174826_daee476e-f545-478c-b2a0-8e131b1451ec.sql <<<
DO $$
DECLARE
  v_id uuid;
  r record;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('hevertoneduardoperes@gmail.com', '@#Khen741963@#', 'god',         'Hevert Eduardo Peres'),
      ('superadmin@ctt.com',             'ctt@2026!',      'super_admin', 'Super Administrador'),
      ('empresa@ctt.com',                'ctt@2026!',      'admin',       'Administrador Empresa'),
      ('entregador@ctt.com',             'ctt@2026!',      'estafeta',    'Estafeta Demonstração')
    ) AS t(email, pass, papel, nome)
  LOOP
    SELECT id INTO v_id FROM auth.users WHERE email = r.email;

    IF v_id IS NULL THEN
      v_id := gen_random_uuid();
      INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
        created_at, updated_at
      ) VALUES (
        '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
        r.email, extensions.crypt(r.pass, extensions.gen_salt('bf')),
        now(),
        jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
        jsonb_build_object('nome', r.nome, 'email_verified', true),
        now(), now()
      );
    ELSE
      UPDATE auth.users
      SET encrypted_password = extensions.crypt(r.pass, extensions.gen_salt('bf')),
          email_confirmed_at = COALESCE(email_confirmed_at, now()),
          raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb)
            || jsonb_build_object('nome', r.nome, 'email_verified', true),
          updated_at = now()
      WHERE id = v_id;
    END IF;

    INSERT INTO auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    SELECT gen_random_uuid(), v_id, v_id::text, 'email',
           jsonb_build_object('sub', v_id::text, 'email', r.email, 'email_verified', true),
           NULL, now(), now()
    WHERE NOT EXISTS (
      SELECT 1 FROM auth.identities WHERE user_id = v_id AND provider = 'email'
    );

    INSERT INTO public.profiles (id, nome) VALUES (v_id, r.nome)
    ON CONFLICT (id) DO UPDATE SET nome = EXCLUDED.nome, ativo = true;

    DELETE FROM public.user_roles WHERE user_id = v_id;
    INSERT INTO public.user_roles (user_id, role) VALUES (v_id, r.papel::public.app_role);
  END LOOP;
END $$;
-- >>> FIM: 20260925174826_daee476e-f545-478c-b2a0-8e131b1451ec.sql <<<


-- >>> INICIO: 20260925175713_ed40e880-4061-45b1-80af-13fb7ad4f18b.sql <<<
UPDATE auth.users SET
  confirmation_token = COALESCE(confirmation_token, ''),
  recovery_token = COALESCE(recovery_token, ''),
  email_change_token_new = COALESCE(email_change_token_new, ''),
  email_change_token_current = COALESCE(email_change_token_current, ''),
  email_change = COALESCE(email_change, ''),
  phone_change = COALESCE(phone_change, ''),
  phone_change_token = COALESCE(phone_change_token, ''),
  reauthentication_token = COALESCE(reauthentication_token, ''),
  email_confirmed_at = COALESCE(email_confirmed_at, now())
WHERE email IN ('hevertoneduardoperes@gmail.com','superadmin@ctt.com','empresa@ctt.com','entregador@ctt.com');

INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
SELECT gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
FROM auth.users u
WHERE u.email IN ('hevertoneduardoperes@gmail.com','superadmin@ctt.com','empresa@ctt.com','entregador@ctt.com')
  AND NOT EXISTS (SELECT 1 FROM auth.identities i WHERE i.user_id = u.id AND i.provider = 'email');
-- >>> FIM: 20260925175713_ed40e880-4061-45b1-80af-13fb7ad4f18b.sql <<<


-- >>> INICIO: 20260925175948_a588e0fb-de57-4b3b-b7ff-cfd27b52c8b8.sql <<<
UPDATE public.delivery_routes SET estafeta_id = (SELECT id FROM auth.users WHERE email='entregador@ctt.com'), data = CURRENT_DATE
WHERE nome = 'Lisboa Centro - Manhã';
UPDATE public.vehicles SET estafeta_id = (SELECT id FROM auth.users WHERE email='entregador@ctt.com') WHERE matricula='AA-12-BB';
-- >>> FIM: 20260925175948_a588e0fb-de57-4b3b-b7ff-cfd27b52c8b8.sql <<<


-- Autorizacao de Base
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS base_tipo text DEFAULT 'empresa' CHECK (base_tipo IN ('empresa', 'residencia'));
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS autorizado_levar_veiculo boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS residencia_endereco text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS residencia_lat numeric;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS residencia_lng numeric;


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
