# Relatório 01 — Correções · `dashboard`

> Slug: `dashboard` · Ciclo: 01 · Commit auditado: `0975abe` · Commit pós-correção: `7780bc0`
> Gerado por `app_melhoria.py registrar dashboard --ciclo 01` a partir de [RELATORIO-01-ACHADOS.md](RELATORIO-01-ACHADOS.md) e `handoff/`. Não editar à mão.

## Resumo

**Total:** 14

| Corrigido | Falso positivo | Adiado |
|---|---|---|
| 5 | 0 | 9 |

## Itens

### A-001 · E-mail pessoal com privilégio GOD hardcoded no cliente
- **Severidade:** Alta
- **Status:** Corrigido
- **Antes:** `src/lib/auth.tsx:70` — `session?.user?.email === "hevertoneduardoperes@gmail.com"`
- **Depois:** `src/lib/auth.tsx`
- **Teste:** `tests/auth-roles.test.ts`
- **Verificação:** isGod deriva só de user_roles (isGodRole); grep gmail.com em src/ vazio. npx tsx --test tests/painel.test.ts tests/auth-roles.test.ts tests/dashboard-ticker.test.ts -> 8 pass, 0 fail (2026-09-29, commit 3b927b5); npm test -> 140 pass
- **Nota:** —

### A-002 · Painel sem guarda de papel antes de carregar dados
- **Severidade:** Alta
- **Status:** Adiado
- **Antes:** `src/routes/_authenticated/dashboard.tsx:45-47`, `src/lib/auth.tsx:56-61` — `if (roles.length > 0 && !isGestor) void navigate({ to: "/app", replace: true });`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): beforeLoad consulta user_roles e redireciona para /app se erro ou sem papel de gestão (dashboard.tsx:46-68, fail-closed). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.

### A-003 · Custos do período somam despesas rejeitadas
- **Severidade:** Alta
- **Status:** Corrigido
- **Antes:** `src/routes/_authenticated/dashboard.tsx:103-107` — `.select("valor")`
- **Depois:** `src/lib/painel.ts`, `src/routes/_authenticated/dashboard.tsx`
- **Teste:** `tests/painel.test.ts`
- **Verificação:** query com .neq("estado", "rejeitado") e filtro na agregação; teste 'ignora custos rejeitados'. npx tsx --test tests/painel.test.ts tests/auth-roles.test.ts tests/dashboard-ticker.test.ts -> 8 pass, 0 fail (2026-09-29, commit 3b927b5); npm test -> 140 pass
- **Nota:** —

### A-004 · Erro e carregamento indistinguíveis de "sem dados"
- **Severidade:** Alta
- **Status:** Adiado
- **Antes:** `src/routes/_authenticated/dashboard.tsx:373-375`, `src/routes/_authenticated/dashboard.tsx:147` — `Ainda não há rotas para hoje.{" "}`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): pendingComponent/errorComponent e estados isPending/isError com botão de recarregar (dashboard.tsx:82-83, 296-297). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.

### A-005 · Filtros de rota/estado não se aplicam aos custos
- **Severidade:** Média
- **Status:** Corrigido
- **Antes:** `src/routes/_authenticated/dashboard.tsx:130-134` — `const totalCustos = (custos.data ?? []).reduce((t, c) => t + Number(c.valor), 0);`
- **Depois:** `src/lib/painel.ts`
- **Teste:** `tests/painel.test.ts`
- **Verificação:** custos filtrados por route_id quando há filtro de rota; teste 'filtra custos por rota'. npx tsx --test tests/painel.test.ts tests/auth-roles.test.ts tests/dashboard-ticker.test.ts -> 8 pass, 0 fail (2026-09-29, commit 3b927b5); npm test -> 140 pass
- **Nota:** —

### A-006 · Consultas sem paginação truncam KPIs em períodos longos
- **Severidade:** Média
- **Status:** Adiado
- **Antes:** `src/routes/_authenticated/dashboard.tsx:84`, `src/routes/_authenticated/dashboard.tsx:74` — `.in("route_id", ids)`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): buscarParadasPorRotas com lotes de 60 IDs e range de 1000 (painel.ts:241-262). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.

### A-007 · Ticker anuncia "tempo real" mas dados nunca atualizam
- **Severidade:** Média
- **Status:** Adiado
- **Antes:** `src/components/dashboard/IncidentesTicker.tsx:35-37`, `src/routes/_authenticated/dashboard.tsx:125-129` — `Atualização ao vivo`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): refetchInterval 30-60s e relógio de 15s; ticker mostra 'Atualizado às HH:MM:SS' (dashboard.tsx:178-235). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.

### A-008 · Exportação de PDF falha em silêncio
- **Severidade:** Média
- **Status:** Adiado
- **Antes:** `src/routes/_authenticated/dashboard.tsx:240-242`, `src/shared/ui/BotaoExportarPdf.tsx:28-33` — `} finally {`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): catch com toast.error em BotaoExportarPdf.tsx:33-35 e no exportarPdf do painel. Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.

### A-009 · Cálculos de KPI sem teste automatizado
- **Severidade:** Média
- **Status:** Corrigido
- **Antes:** `tests/dashboard-ticker.test.ts:18`, `src/routes/_authenticated/dashboard.tsx:121-151` — `assert.equal(inc.tipo, "insucesso");`
- **Depois:** `src/lib/painel.ts`, `tests/painel.test.ts`, `tests/dashboard-ticker.test.ts`
- **Teste:** `tests/painel.test.ts`, `tests/dashboard-ticker.test.ts`
- **Verificação:** agregação extraída para função pura; teste tautológico substituído por geração real de incidentes. npx tsx --test tests/painel.test.ts tests/auth-roles.test.ts tests/dashboard-ticker.test.ts -> 8 pass, 0 fail (2026-09-29, commit 3b927b5); npm test -> 140 pass
- **Nota:** —

### A-010 · Rótulos contradizem o período selecionado
- **Severidade:** Baixa
- **Status:** Adiado
- **Antes:** `src/routes/_authenticated/dashboard.tsx:332`, `src/routes/_authenticated/dashboard.tsx:370` — `Custos operacionais do mês`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): rótulos derivados do período (dashboard.tsx:303-310). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.

### A-011 · SLA exibe 100% em verde sem nenhuma medição
- **Severidade:** Baixa
- **Status:** Corrigido
- **Antes:** `src/routes/_authenticated/dashboard.tsx:147`, `src/routes/_authenticated/dashboard.tsx:308` — `: 100;`
- **Depois:** `src/lib/painel.ts`
- **Teste:** `tests/painel.test.ts`
- **Verificação:** SLA e permanência retornam null sem amostra; teste com lista vazia. npx tsx --test tests/painel.test.ts tests/auth-roles.test.ts tests/dashboard-ticker.test.ts -> 8 pass, 0 fail (2026-09-29, commit 3b927b5); npm test -> 140 pass
- **Nota:** —

### A-012 · Código morto: estado e imports não usados
- **Severidade:** Baixa
- **Status:** Adiado
- **Antes:** `src/routes/_authenticated/dashboard.tsx:57`, `src/routes/_authenticated/dashboard.tsx:17`, `src/routes/_authenticated/dashboard.tsx:21` — `const [aExportar, setAExportar] = useState(false);`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): aExportar e FileDown removidos; Button agora usado nos cards de erro. Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.

### A-013 · Memoização ineficaz e filtros O(rotas × paradas)
- **Severidade:** Baixa
- **Status:** Adiado
- **Antes:** `src/routes/_authenticated/dashboard.tsx:180`, `src/routes/_authenticated/dashboard.tsx:382-385` — `}, [lista, emAtraso]);`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): Map de paradas por rota (painel.ts:94) e useMemo sobre KPIs e incidentes. Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.

### A-014 · Rota sem errorComponent, pendingComponent e validateSearch
- **Severidade:** Baixa
- **Status:** Adiado
- **Antes:** `src/routes/_authenticated/dashboard.tsx:38` — `component: Dashboard,`
- **Depois:** —
- **Teste:** —
- **Verificação:** —
- **Nota:** Correção presente no código (commit 3b927b5): validateSearch com zod, pendingComponent e errorComponent (dashboard.tsx:45-83). Conferida por leitura; sem teste automatizado que a prove — teste pendente para o ciclo 02.
