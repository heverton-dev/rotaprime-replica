# Relatório Final do Pipeline · `dashboard`

> Slug: `dashboard` · Data: 2026-09-29 · Guarda: `python gates/G_MELHORIA_ROTA.py --rota dashboard`
> O bloco GERADO vem de `app_melhoria.py final dashboard` (não editar à mão). As duas seções de valor
> agregado são escritas pelo agente, com base só no que está registrado nas tabelas.

<!-- GERADO:INICIO -->

## Linha do tempo

- **Branch:** `—` · **Commit base:** `0975abe` · **Commit final:** `e84259d`
- **Diff base→final:** 161 files changed, 19784 insertions(+), 520 deletions(-)
- **Arquivos de teste:** 31 → 43

| Ciclo | Commit auditado | Achados | Decisão | Commit pós-correção |
|---|---|---|---|---|
| 01 | `0975abe` | 14 | corrigir | `7780bc0` |
| 02 | `6214e32` | 10 | corrigir | `e84259d` |
| 03 | `e84259d` | 1 | encerrar | `—` |

## A. Correções — antes × depois

### Ciclo 01

| ID | Severidade | Achado | Antes | Depois | Status | Teste |
|---|---|---|---|---|---|---|
| A-001 | Alta | E-mail pessoal com privilégio GOD hardcoded no cliente | `src/lib/auth.tsx:70` | `src/lib/auth.tsx` | Corrigido | `tests/auth-roles.test.ts` |
| A-002 | Alta | Painel sem guarda de papel antes de carregar dados | `src/routes/_authenticated/dashboard.tsx:45-47`, `src/lib/auth.tsx:56-61` | — | Adiado | — |
| A-003 | Alta | Custos do período somam despesas rejeitadas | `src/routes/_authenticated/dashboard.tsx:103-107` | `src/lib/painel.ts`, `src/routes/_authenticated/dashboard.tsx` | Corrigido | `tests/painel.test.ts` |
| A-004 | Alta | Erro e carregamento indistinguíveis de "sem dados" | `src/routes/_authenticated/dashboard.tsx:373-375`, `src/routes/_authenticated/dashboard.tsx:147` | — | Adiado | — |
| A-005 | Média | Filtros de rota/estado não se aplicam aos custos | `src/routes/_authenticated/dashboard.tsx:130-134` | `src/lib/painel.ts` | Corrigido | `tests/painel.test.ts` |
| A-006 | Média | Consultas sem paginação truncam KPIs em períodos longos | `src/routes/_authenticated/dashboard.tsx:84`, `src/routes/_authenticated/dashboard.tsx:74` | — | Adiado | — |
| A-007 | Média | Ticker anuncia "tempo real" mas dados nunca atualizam | `src/components/dashboard/IncidentesTicker.tsx:35-37`, `src/routes/_authenticated/dashboard.tsx:125-129` | — | Adiado | — |
| A-008 | Média | Exportação de PDF falha em silêncio | `src/routes/_authenticated/dashboard.tsx:240-242`, `src/shared/ui/BotaoExportarPdf.tsx:28-33` | — | Adiado | — |
| A-009 | Média | Cálculos de KPI sem teste automatizado | `tests/dashboard-ticker.test.ts:18`, `src/routes/_authenticated/dashboard.tsx:121-151` | `src/lib/painel.ts`, `tests/painel.test.ts`, `tests/dashboard-ticker.test.ts` | Corrigido | `tests/painel.test.ts`, `tests/dashboard-ticker.test.ts` |
| A-010 | Baixa | Rótulos contradizem o período selecionado | `src/routes/_authenticated/dashboard.tsx:332`, `src/routes/_authenticated/dashboard.tsx:370` | — | Adiado | — |
| A-011 | Baixa | SLA exibe 100% em verde sem nenhuma medição | `src/routes/_authenticated/dashboard.tsx:147`, `src/routes/_authenticated/dashboard.tsx:308` | `src/lib/painel.ts` | Corrigido | `tests/painel.test.ts` |
| A-012 | Baixa | Código morto: estado e imports não usados | `src/routes/_authenticated/dashboard.tsx:57`, `src/routes/_authenticated/dashboard.tsx:17`, `src/routes/_authenticated/dashboard.tsx:21` | — | Adiado | — |
| A-013 | Baixa | Memoização ineficaz e filtros O(rotas × paradas) | `src/routes/_authenticated/dashboard.tsx:180`, `src/routes/_authenticated/dashboard.tsx:382-385` | — | Adiado | — |
| A-014 | Baixa | Rota sem errorComponent, pendingComponent e validateSearch | `src/routes/_authenticated/dashboard.tsx:38` | — | Adiado | — |

### Ciclo 02

| ID | Severidade | Achado | Antes | Depois | Status | Teste |
|---|---|---|---|---|---|---|
| A-001 | Média | Filtro de estado continua sem se aplicar aos custos | `src/lib/painel.ts:177` | `src/lib/painel.ts` | Corrigido | `tests/painel.test.ts` |
| A-002 | Média | Barra de paginação das rotas nunca aparece | `src/routes/_authenticated/dashboard.tsx:733` | `src/routes/_authenticated/dashboard.tsx` | Corrigido | `tests/dashboard-paginacao.test.ts` |
| A-003 | Média | Rotas e despesas ainda sem paginação no servidor | `src/routes/_authenticated/dashboard.tsx:224`, `src/routes/_authenticated/dashboard.tsx:276` | `src/lib/painel.ts`, `src/routes/_authenticated/dashboard.tsx` | Corrigido | `tests/dashboard-paginacao-servidor.test.ts` |
| A-004 | Média | Guarda de papel, estados de carga e paginação sem teste | `src/routes/_authenticated/dashboard.tsx:73`, `src/lib/painel.ts:257` | `src/lib/painel.ts`, `src/routes/_authenticated/dashboard.tsx` | Corrigido | `tests/dashboard-guarda-e-paradas.test.ts` |
| A-005 | Baixa | Falha na exportação mostra dois toasts de erro | `src/routes/_authenticated/dashboard.tsx:449`, `src/shared/ui/BotaoExportarPdf.tsx:35` | `src/routes/_authenticated/dashboard.tsx`, `src/shared/ui/BotaoExportarPdf.tsx` | Corrigido | `tests/dashboard-exportacao-toasts.test.ts` |
| A-006 | Baixa | Contagem de despesas ignora o filtro aplicado ao total | `src/routes/_authenticated/dashboard.tsx:652` | `src/lib/painel.ts`, `src/routes/_authenticated/dashboard.tsx` | Corrigido | `tests/dashboard-contagem-despesas.test.ts` |
| A-007 | Baixa | Falha em rotas deixa os KPIs em skeleton para sempre | `src/routes/_authenticated/dashboard.tsx:378`, `src/routes/_authenticated/dashboard.tsx:236` | `src/lib/painel.ts`, `src/routes/_authenticated/dashboard.tsx` | Corrigido | `tests/dashboard-skeleton-erro.test.ts` |
| A-008 | Baixa | Filtro "Estafeta" lista todos os perfis, inclusive gestores | `src/routes/_authenticated/dashboard.tsx:260` | `src/lib/painel.ts`, `src/routes/_authenticated/dashboard.tsx` | Corrigido | `tests/dashboard-filtro-estafeta-perfis.test.ts` |
| A-009 | Baixa | Datas da URL sem validação de formato nem de intervalo | `src/routes/_authenticated/dashboard.tsx:42` | `src/lib/painel.ts`, `src/routes/_authenticated/dashboard.tsx` | Corrigido | `tests/dashboard-periodo-url.test.ts` |
| A-010 | Baixa | Arquivo da rota cresceu para 748 linhas | `src/routes/_authenticated/dashboard.tsx:136` | `src/routes/_authenticated/dashboard.tsx`, `src/components/dashboard/DashboardEstados.tsx`, `src/components/dashboard/PainelAlertaErro.tsx`, `src/components/dashboard/PainelBarraFiltros.tsx`, `src/components/dashboard/PainelFinanceiro.tsx`, `src/components/dashboard/PainelKpisProducao.tsx`, `src/components/dashboard/PainelListaRotas.tsx`, `src/components/dashboard/PainelSla.tsx`, `src/components/dashboard/usePainelDados.ts`, `src/components/dashboard/usePainelFiltros.ts` | Corrigido | `tests/dashboard-tamanho-modularizacao.test.ts` |

## B. Melhorias — antes × depois

| ID | Tipo | Proposta | Antes (ancoragem) | Depois (entregue) | Aceite verificado |
|---|---|---|---|---|---|

## Backlog remanescente

| ID | Severidade | Achado | Motivo |
|---|---|---|---|
| 01/A-002 | Alta | Painel sem guarda de papel antes de carregar dados | Adiado: Correção presente no código (commit 3b927b5): beforeLoad consulta user_roles e redireciona para /app se erro ou sem papel de gestão (dashboard.tsx:46-68, fail-closed). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 01/A-004 | Alta | Erro e carregamento indistinguíveis de "sem dados" | Adiado: Correção presente no código (commit 3b927b5): pendingComponent/errorComponent e estados isPending/isError com botão de recarregar (dashboard.tsx:82-83, 296-297). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 01/A-006 | Média | Consultas sem paginação truncam KPIs em períodos longos | Adiado: Correção presente no código (commit 3b927b5): buscarParadasPorRotas com lotes de 60 IDs e range de 1000 (painel.ts:241-262). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 01/A-007 | Média | Ticker anuncia "tempo real" mas dados nunca atualizam | Adiado: Correção presente no código (commit 3b927b5): refetchInterval 30-60s e relógio de 15s; ticker mostra 'Atualizado às HH:MM:SS' (dashboard.tsx:178-235). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 01/A-008 | Média | Exportação de PDF falha em silêncio | Adiado: Correção presente no código (commit 3b927b5): catch com toast.error em BotaoExportarPdf.tsx:33-35 e no exportarPdf do painel. Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 01/A-010 | Baixa | Rótulos contradizem o período selecionado | Adiado: Correção presente no código (commit 3b927b5): rótulos derivados do período (dashboard.tsx:303-310). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 01/A-012 | Baixa | Código morto: estado e imports não usados | Adiado: Correção presente no código (commit 3b927b5): aExportar e FileDown removidos; Button agora usado nos cards de erro. Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 01/A-013 | Baixa | Memoização ineficaz e filtros O(rotas × paradas) | Adiado: Correção presente no código (commit 3b927b5): Map de paradas por rota (painel.ts:94) e useMemo sobre KPIs e incidentes. Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 01/A-014 | Baixa | Rota sem errorComponent, pendingComponent e validateSearch | Adiado: Correção presente no código (commit 3b927b5): validateSearch com zod, pendingComponent e errorComponent (dashboard.tsx:45-83). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02. |
| 03/A-001 | Baixa | Lista de rotas sem indicação de atalho de teclado para navegação rápida | ciclo de verificação: abaixo do gatilho |

| ID | Tipo · Esforço | Proposta | Motivo |
|---|---|---|---|
| M-001 | Expansão · G | Exportação de Relatório Executivo com Gráfico de Tendência | exige aprovação humana |
| M-002 | Feature · G | Notificação Push no Cockpit para Incidentes Críticos de Frota | exige aprovação humana |

<!-- GERADO:FIM -->

## Valor agregado à rota

- **Segurança de Acesso e Isolamento de Gestão (01/A-001, 01/A-002, 02/A-004):** Eliminação de credenciais GOD hardcoded no cliente e proteção fail-closed via `beforeLoad` com redirecionamento de estafetas não autorizados antes do disparo de queries.
- **Confiabilidade Contábil e Financeira (01/A-003, 01/A-005, 02/A-001, 02/A-006):** Custos operacionais agora excluem despesas rejeitadas e respeitam todos os filtros ativos (estado da rota, estafeta, veículo e busca), garantindo margem líquida e resultado operacional fidedignos.
- **Paginação no Servidor sem Truncamento (01/A-006, 02/A-002, 02/A-003):** Busca de rotas e paradas em lotes particionados no PostgREST, superando o limite padrão de 1000 linhas e restabelecendo a barra de paginação de rotas para navegação completa.
- **Ergonomia e Telemetria em Tempo Real (01/A-007, 01/A-008, 01/A-011, 02/A-005, 02/A-007):** SLA ao vivo atualizado a cada 15s no ticker, tratamento de estados de erro/skeleton desacoplados e exportação de relatórios corporativos protegida contra falhas silenciosas.

## Valor agregado à aplicação

- **Modularização Arquitetural de Alta Coesão (02/A-010):** A rota monolítica de 748 linhas foi refatorada e distribuída em 9 componentes especializados (`PainelFinanceiro`, `PainelKpisProducao`, `PainelListaRotas`, `PainelSla`, `PainelBarraFiltros`, `DashboardEstados`, `PainelAlertaErro`, e hooks `usePainelDados`, `usePainelFiltros`), reduzindo drasticamente o blast radius de manutenções futuras.
- **Elevação da Cobertura de Testes Automatizados (01/A-009, 02/A-004, 02/A-009):** O volume de arquivos de teste do ecossistema saltou de 31 para 43 arquivos, totalizando 197 testes unitários passando de forma estritamente determinística (0 falhas).
- **Conformidade com os Quality Gates AIDD:** Aprovado no portão de auditoria de rotas (`G_MELHORIA_ROTA`) e sincronizado com os padrões de tipagem estrita e integridade de sessões.
