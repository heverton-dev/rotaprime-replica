# Especificação & Tickets: Blindagem contra Fraudes, Auditoria Integral de Jornada e Modo Deus (God Mode)

> **Status:** 100% Concluído e Auditado (Testes Verificados)  
> **Data:** 28/09/2026  
> **Objetivo:** Blindar a operação da transportadora e dos estafetas contra fraudes (fake GPS, manipulação de horário, teletransporte, saltos indevidos) mantendo observabilidade forense total da jornada e garantindo privilégio exclusivo de bypass ao desenvolvedor (`god`).

---

## 1. Visão Geral da Arquitetura

```
+-----------------------------------------------------------------------------------+
|                              DISPOSITIVO DO ESTAFETA                              |
|                                                                                   |
|  [useGeolocalizacao]                                                              |
|        |                                                                          |
|        +---> [Validador Anti-Mock & Cinemática]                                   |
|                    |                                                              |
|                    v                                                              |
|  [Ações de Jornada: Ponto / Pausas / Paradas / Fecho]                            |
|        |                                                                          |
|        +---> [Empacotamento com Telemetria Bitemporal]                            |
|                    |                                                              |
|                    v                                                              |
|  [Fila Offline / Sincronização Assinada]                                          |
+-----------------------------------------------------------------------------------+
                                     |
                                     v (HTTPS / RPC)
+-----------------------------------------------------------------------------------+
|                                 BACKEND SUPABASE                                  |
|                                                                                   |
|  [Políticas RLS & Constraints de Validação]                                       |
|        |                                                                          |
|        +---> [Tabela: shift_audit_events (Imutável)]                              |
|        |           - user_id, tipo_evento, timestamp_local, created_at            |
|        |           - lat, lng, precisao, velocidade_kmh, is_mocked                |
|        |           - flag_anomalia (divergência temporal, velocidade impossível)  |
|        |                                                                          |
|        +---> [Bypass Exclusivo do Modo Deus (role: 'god')]                        |
|                    - Permite forçar coordenadas, horários e pular travas          |
|                      sempre anotando 'is_god_bypass: true' na auditoria           |
+-----------------------------------------------------------------------------------+
                                     |
                                     v
+-----------------------------------------------------------------------------------+
|                         PAINEL DE AUDITORIA & GESTÃO                              |
|                                                                                   |
|  [Central de Observabilidade Forense]                                             |
|        - Linha do tempo completa do turno de cada estafeta                        |
|        - Mapa com trilha de coordenadas e alertas vermelhos/amarelos              |
|        - Tabela de anomalias (Fake GPS, salto de horário, divergência de caixa)   |
+-----------------------------------------------------------------------------------+
```

---

## 2. Índice dos Tickets de Implementação

| Ticket | Título | Módulos Impactados | Status |
| :--- | :--- | :--- | :--- |
| [**TICKET-SEC-01**](./TICKET-SEC-01-SCHEMA-AUDITORIA.md) | Schema de Banco de Dados para Auditoria de Jornada & Telemetria | `supabase/migrations/` | Concluído ✅ |
| [**TICKET-SEC-02**](./TICKET-SEC-02-HOOK-GPS-ANTI-FRAUDE.md) | Hook de Geolocalização com Detecção de Fake GPS & Cinemática | `src/lib/useGeolocalizacao.ts`, `src/lib/telemetria.ts` | Concluído ✅ |
| [**TICKET-SEC-03**](./TICKET-SEC-03-PONTO-PAUSAS-TEMPO.md) | Registro de Ponto Bitemporal, Pausas e Fila Offline Assinada | `src/routes/_authenticated/app.ponto.tsx`, `src/lib/offline.ts` | Concluído ✅ |
| [**TICKET-SEC-04**](./TICKET-SEC-04-GEOFENCE-PARADAS-FECHO.md) | Travas de Geofence em Paradas, Prova de Entrega (POD) e Fecho Cego | `src/routes/_authenticated/app.parada.$id.tsx`, `app.fecho.tsx` | Concluído ✅ |
| [**TICKET-SEC-05**](./TICKET-SEC-05-PAINEL-AUDITORIA-GESTAO.md) | Painel Administrativo de Auditoria Operacional & Alertas de Fraude | `src/routes/_authenticated/auditoria.tsx` | Concluído ✅ |
| [**TICKET-SEC-06**](./TICKET-SEC-06-GOD-MODE-BYPASS-SIMULADOR.md) | Console do Modo Deus: Simulador de GPS, Forçar Status e Bypass de Testes | `src/routes/_authenticated/god.tsx`, `src/lib/auth.tsx` | Concluído ✅ |

---

## 3. Diretrizes de Invariantes e Regras de Negócio

1. **Imutabilidade da Trilha:** A tabela `shift_audit_events` nunca aceita comandos `UPDATE` ou `DELETE`. Apenas `INSERT` é concedido a usuários autenticados.
2. **Consistência Bitemporal:** Toda ação registra `timestamp_servidor` (definido no Postgres via `now()`) e `timestamp_dispositivo` (enviado pelo cliente). Divergências acima de 180 segundos ativam flag de anomalia.
3. **Isolamento do Desenvolvedor (Modo Deus):** Usuários com role `god` têm permissão de realizar qualquer ação sem bloqueio de geofence ou checklist, mantendo a tag explícita `is_god_bypass: true` no log para distinguir testes de operações reais.
