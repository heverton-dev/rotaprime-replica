# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Gestores** (god, super_admin, admin, colaborador): gerem frota, rotas, estafetas, custos e relatórios/SLA no painel web.
- **Estafetas**: usam a app PWA mobile-first no terreno — rota do dia, paradas com geofencing, ponto e resumo — frequentemente sem rede.

## Product Purpose

SaaS de gestão de entregas e recolhas de estafetas em Portugal. Uma única base de dados e um único login; a área mostrada depende do papel. Sucesso = frota, rotas e estafetas sob controlo, do check-in ao comprovativo de entrega, com pagamento por parada calculado automaticamente.

## Positioning

Junta num só sistema o que alternativas (planilha, WhatsApp, software de frota genérico) não conseguem copiar facilmente:
- Pagamento automático por parada atendida com comprovativo e geofencing de 120 m;
- App do estafeta offline-first (fila local, sincroniza depois);
- Studio com OpenAPI/MCP para integrações e desenvolvimento assistido por IA;
- Rotas, ponto, custos e proventos num único login.

## Operating Context

- Gestão em escritório (web desktop); estafeta em movimento (telemóvel, rede instável).
- Regras de negócio fixas: geofencing 120 m, SLA de permanência 12 min por parada, insucesso exige motivo, fotografia comprimida no aparelho, otimização por vizinho mais próximo, distâncias Haversine no cliente.
- Sem registo público nem login social; acessos criados pela administração; confirmação de e-mail desativada.
- Mapas Leaflet + OpenStreetMap sem chave, carregados só no cliente.

## Capabilities and Constraints

- Stack: TanStack Start v1 (React 19, Vite), Tailwind CSS v4, shadcn/ui, Lovable Cloud (PostgreSQL, Auth, RLS), recharts.
- Papéis em `user_roles` com `has_role`/`is_gestor`; RLS: gestores gerem tudo, estafeta só os seus dados.
- Endpoints públicos sem dados pessoais: `/api/public/openapi.json`, `/api/public/mcp`.
- Cores só por tokens semânticos em `src/styles.css` (tema e modo escuro).

## Brand Commitments

- **Nome: PRIME ROUTER** (o código atual usa "Prime Router"; renomeação para Prime Router é compromisso de marca).
- Interface e textos sempre em **português de Portugal**.
- **Identidade CTT** (vermelho CTT como referência cromática).
- Modo **dark e light** corporativo — ambos obrigatórios.

## Evidence on Hand

- `SPEC.md` — especificação funcional real (v2.0.0), fonte de verdade do produto.
- Seed de demonstração: rota "Lisboa Centro - Manhã" com 6 paradas, veículos AA-12-BB e CC-34-DD.
- Sem testemunhos, clientes ou métricas reais — não fabricar prova social.

## Product Principles

1. Offline-first no terreno: o estafeta nunca perde trabalho por falta de rede.
2. Prova antes de pagamento: cada parada paga tem comprovativo, foto e geofencing.
3. Um login, um sistema: rotas, ponto, custos e proventos sem ferramentas paralelas.
4. Aberto por desenho: API e MCP públicos para integrações.
5. Corporativo e bilingue de tema: dark e light com a mesma qualidade.
