# Relatório 01 — Achados (erros, bugs, falhas, gaps) · `dashboard`

> Rota: `dashboard` · Slug: `dashboard` · Ciclo: 01 · Commit: `0975abe` · Data: 2026-09-29
> Guarda: `python gates/G_MELHORIA_ROTA.py --rota dashboard` (exit 0 = aprovado)

## Escopo auditado

- `src/routes/_authenticated/dashboard.tsx`
- `src/routes/_authenticated/route.tsx`

Contexto determinístico completo: [CONTEXTO.md](../CONTEXTO.md)

## Resumo

<!-- Bloco gerado. Não editar à mão: python scripts/melhoria/app_melhoria.py resumo dashboard -->
<!-- RESUMO:INICIO -->

**Total:** 14

| Tipo | Erro | Bug | Falha | Gap |
|---|---|---|---|---|
| Qtd | 1 | 5 | 5 | 3 |

| Severidade | Crítica | Alta | Média | Baixa |
|---|---|---|---|---|
| Qtd | 0 | 4 | 5 | 5 |

| ID | Título | Tipo | Severidade |
|---|---|---|---|
| A-001 | E-mail pessoal com privilégio GOD hardcoded no cliente | Falha | Alta |
| A-002 | Painel sem guarda de papel antes de carregar dados | Falha | Alta |
| A-003 | Custos do período somam despesas rejeitadas | Bug | Alta |
| A-004 | Erro e carregamento indistinguíveis de "sem dados" | Falha | Alta |
| A-005 | Filtros de rota/estado não se aplicam aos custos | Bug | Média |
| A-006 | Consultas sem paginação truncam KPIs em períodos longos | Falha | Média |
| A-007 | Ticker anuncia "tempo real" mas dados nunca atualizam | Bug | Média |
| A-008 | Exportação de PDF falha em silêncio | Falha | Média |
| A-009 | Cálculos de KPI sem teste automatizado | Gap | Média |
| A-010 | Rótulos contradizem o período selecionado | Bug | Baixa |
| A-011 | SLA exibe 100% em verde sem nenhuma medição | Bug | Baixa |
| A-012 | Código morto: estado e imports não usados | Erro | Baixa |
| A-013 | Memoização ineficaz e filtros O(rotas × paradas) | Gap | Baixa |
| A-014 | Rota sem errorComponent, pendingComponent e validateSearch | Gap | Baixa |

<!-- RESUMO:FIM -->

## Achados

<!--
CONTRATO (validado pelo guarda — comentários HTML são ignorados):
  - Cabeçalho: "### A-NNN · Título curto"  (sequência A-001, A-002, ... sem buracos)
  - Tipo:        Erro | Bug | Falha | Gap
  - Severidade:  Crítica | Alta | Média | Baixa
  - Onde:        uma ou mais refs entre crases: `caminho`, `caminho:L` ou `caminho:L1-L2`
                 (caminho relativo à raiz do repo; arquivo/diretório precisa existir; linha dentro do arquivo)
  - Evidência:   OBRIGATÓRIA para Erro/Bug/Falha. Trecho literal entre crases que existe a ±3 linhas
                 de algum `arquivo:linha` do campo Onde. Opcional para Gap (se presente, também é verificada).
  - O que é:     descrição objetiva do defeito e do impacto (≥ 30 caracteres).
  - Plano de ação: passos numerados; um deles começa com "Verificar:" (como provar que foi corrigido).

EXEMPLO:

### A-001 · Mutação de custo sem tratamento de erro
- **Tipo:** Bug
- **Severidade:** Alta
- **Onde:** `src/routes/_authenticated/custos.tsx:120`
- **Evidência:** `await supabase.from("expenses").update(patch)`
- **O que é:** O retorno `error` do Supabase é ignorado; falhas de RLS aparecem ao usuário como sucesso e a lista fica inconsistente.
- **Plano de ação:**
  1. Desestruturar `{ error }` e lançar quando presente para acionar `onError` da mutation.
  2. Exibir `toast.error` com a mensagem mapeada.
  3. Verificar: teste em `tests/` simulando erro de RLS e asserindo que o toast de erro é disparado.
-->

### A-001 · E-mail pessoal com privilégio GOD hardcoded no cliente
- **Tipo:** Falha
- **Severidade:** Alta
- **Onde:** `src/lib/auth.tsx:70`
- **Evidência:** `session?.user?.email === "hevertoneduardoperes@gmail.com"`
- **O que é:** O papel GOD é concedido no bundle público por comparação de e-mail, fora de `user_roles`. Expõe um e-mail pessoal no JS entregue a todos, cria um backdoor de UI não auditável e diverge das regras RLS (UI mostra acesso que o banco pode negar, ou vice-versa).
- **Plano de ação:**
  1. Remover a comparação por e-mail; conceder `god` apenas via linha em `user_roles` (migração SQL idempotente).
  2. Adicionar teste que garante que `isGod` deriva exclusivamente de `roles`.
  3. Verificar: `grep -rn "@gmail.com" src/` retorna vazio e o teste de `useAuth` passa.

### A-002 · Painel sem guarda de papel antes de carregar dados
- **Tipo:** Falha
- **Severidade:** Alta
- **Onde:** `src/routes/_authenticated/dashboard.tsx:45-47`, `src/lib/auth.tsx:56-61`
- **Evidência:** `if (roles.length > 0 && !isGestor) void navigate({ to: "/app", replace: true });`
- **O que é:** A rota não tem `beforeLoad` com checagem de papel; o redirect de estafetas é um `useEffect` pós-render. As 4 queries (rotas, paradas, veículos, custos) disparam antes do papel chegar, e se a leitura de `user_roles` falhar (o `error` é ignorado em `auth.tsx`), `roles` fica `[]` e o estafeta permanece no painel indefinidamente. A proteção passa a depender só de RLS.
- **Plano de ação:**
  1. Criar `beforeLoad` na rota que consulta `user_roles` e faz `throw redirect({ to: "/app" })` para não-gestores.
  2. Tratar `error` em `auth.tsx` (estado de erro explícito em vez de `roles = []`).
  3. Verificar: teste de rota com usuário estafeta confirma redirect sem nenhuma chamada a `delivery_routes`/`expenses`.

### A-003 · Custos do período somam despesas rejeitadas
- **Tipo:** Bug
- **Severidade:** Alta
- **Onde:** `src/routes/_authenticated/dashboard.tsx:103-107`
- **Evidência:** `.select("valor")`
- **O que é:** A query de `expenses` não filtra `estado`; despesas `rejeitado` (estado existente em `EXPENSE_ESTADOS` e aplicado em `custos.tsx`) entram em "Custos operacionais" e reduzem o "Resultado" do painel e do PDF exportado.
- **Plano de ação:**
  1. Adicionar `.neq("estado", "rejeitado")` (ou `.in("estado", ["aprovado","pago"])` conforme regra de negócio confirmada).
  2. Selecionar `estado` e exibir pendentes à parte, se útil.
  3. Verificar: com uma despesa rejeitada no período, o total do painel não a inclui (teste da função de agregação).

### A-004 · Erro e carregamento indistinguíveis de "sem dados"
- **Tipo:** Falha
- **Severidade:** Alta
- **Onde:** `src/routes/_authenticated/dashboard.tsx:373-375`, `src/routes/_authenticated/dashboard.tsx:147`
- **Evidência:** `Ainda não há rotas para hoje.{" "}`
- **O que é:** Nenhuma das 4 queries tem `isLoading`/`isError` renderizados. Durante o carregamento ou numa falha de rede/RLS, o painel mostra 0 rotas, "SLA cumprido 100%" em verde e "Operação em pleno ritmo" no ticker — o gestor recebe um falso positivo operacional.
- **Plano de ação:**
  1. Renderizar skeletons (`Skeletons.tsx`) enquanto qualquer query está `isPending`.
  2. Renderizar bloco de erro com botão "Tentar novamente" (`refetch`) quando `isError`.
  3. Verificar: simular falha de `delivery_routes` e confirmar que aparece mensagem de erro e não "SLA 100%".

### A-005 · Filtros de rota/estado não se aplicam aos custos
- **Tipo:** Bug
- **Severidade:** Média
- **Onde:** `src/routes/_authenticated/dashboard.tsx:130-134`
- **Evidência:** `const totalCustos = (custos.data ?? []).reduce((t, c) => t + Number(c.valor), 0);`
- **O que é:** Proventos são calculados só das rotas filtradas, mas custos somam todas as despesas do período. Ao filtrar uma rota, o "Resultado" compara proventos de 1 rota com custos da frota inteira, gerando prejuízo fictício.
- **Plano de ação:**
  1. Selecionar `route_id` em `expenses` e filtrar pelo mesmo conjunto `idsFiltrados` quando houver filtro ativo.
  2. Deixar explícito no rótulo quando despesas sem rota são incluídas.
  3. Verificar: teste da agregação com filtro de rota soma apenas despesas daquela rota.

### A-006 · Consultas sem paginação truncam KPIs em períodos longos
- **Tipo:** Falha
- **Severidade:** Média
- **Onde:** `src/routes/_authenticated/dashboard.tsx:84`, `src/routes/_authenticated/dashboard.tsx:74`
- **Evidência:** `.in("route_id", ids)`
- **O que é:** `stops` e `delivery_routes` são lidos sem `range`, sujeitos ao limite padrão de 1000 linhas do PostgREST; em um mês de operação as paradas excedem isso e taxas/proventos ficam silenciosamente errados. O `.in` com centenas de UUIDs também pode exceder o tamanho de URL e a `queryKey` concatena todos os ids.
- **Plano de ação:**
  1. Mover a agregação para uma view/RPC no banco (contagens por estado e rota) ou paginar até esgotar.
  2. Filtrar `stops` por join com a data da rota em vez de lista de ids.
  3. Verificar: seed com 1500 paradas no período e KPI "Paradas" exibe 1500.

### A-007 · Ticker anuncia "tempo real" mas dados nunca atualizam
- **Tipo:** Bug
- **Severidade:** Média
- **Onde:** `src/components/dashboard/IncidentesTicker.tsx:35-37`, `src/routes/_authenticated/dashboard.tsx:125-129`
- **Evidência:** `Atualização ao vivo`
- **O que é:** Não há `refetchInterval` nem assinatura Realtime; alertas de SLA dependem de `Date.now()` calculado apenas no render. Uma parada que ultrapassa 12 min após o carregamento não aparece até o usuário interagir — rótulo enganoso para um painel de controlo operacional.
- **Plano de ação:**
  1. Adicionar `refetchInterval` (ex.: 60 s) e/ou canal Realtime em `stops`, mais um tick de relógio para recalcular SLA.
  2. Exibir "atualizado às HH:MM" no lugar do texto fixo.
  3. Verificar: com parada `em_curso` a 11 min, após 2 min sem interação o alerta aparece.

### A-008 · Exportação de PDF falha em silêncio
- **Tipo:** Falha
- **Severidade:** Média
- **Onde:** `src/routes/_authenticated/dashboard.tsx:240-242`, `src/shared/ui/BotaoExportarPdf.tsx:28-33`
- **Evidência:** `} finally {`
- **O que é:** `exportarPdf` e `BotaoExportarPdf` usam `try/finally` sem `catch`; qualquer erro de `exportarRelatorioPdf` vira rejeição não tratada, o spinner some e o usuário não recebe feedback.
- **Plano de ação:**
  1. Adicionar `catch` com `toast.error` descritivo em `BotaoExportarPdf` (cobre todas as telas).
  2. Verificar: forçar exceção em `exportarRelatorioPdf` e confirmar toast de erro sem `unhandledrejection` no console.

### A-009 · Cálculos de KPI sem teste automatizado
- **Tipo:** Gap
- **Severidade:** Média
- **Onde:** `tests/dashboard-ticker.test.ts:18`, `src/routes/_authenticated/dashboard.tsx:121-151`
- **Evidência:** `assert.equal(inc.tipo, "insucesso");`
- **O que é:** A lógica financeira e de SLA (proventos, resultado, taxa de conclusão, SLA cumprido, permanência média) está inline no componente e não tem teste; o único teste da rota apenas atribui um literal e o compara consigo mesmo, sem exercitar código de produção.
- **Plano de ação:**
  1. Extrair a agregação para função pura (ex.: `src/lib/painel.ts`) e cobri-la com casos de borda (sem paradas, rejeitadas, filtro de rota).
  2. Substituir o teste tautológico por teste que chama a função de geração de incidentes.
  3. Verificar: `node --test tests/` cobre `painel.ts` e falha ao alterar a fórmula de proventos.

### A-010 · Rótulos contradizem o período selecionado
- **Tipo:** Bug
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:332`, `src/routes/_authenticated/dashboard.tsx:370`
- **Evidência:** `Custos operacionais do mês`
- **O que é:** O filtro permite qualquer período, mas os rótulos dizem "do mês", "Rotas de hoje" e "Ainda não há rotas para hoje", induzindo leitura errada dos números no ecrã e no PDF.
- **Plano de ação:**
  1. Derivar os rótulos do período (`hoje`, `neste período`, datas formatadas).
  2. Verificar: selecionar "últimos 7 dias" e confirmar que nenhum rótulo menciona "hoje"/"mês".

### A-011 · SLA exibe 100% em verde sem nenhuma medição
- **Tipo:** Bug
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:147`, `src/routes/_authenticated/dashboard.tsx:308`
- **Evidência:** `: 100;`
- **O que é:** Sem paradas com tempo registado, `slaCumprido` vale 100 e recebe tom `success`; além disso, paradas ainda `em_curso` entram em `permanencias`, misturando tempos parciais com concluídos.
- **Plano de ação:**
  1. Retornar `null` quando não houver amostra e exibir "—" com tom `muted`; considerar apenas paradas concluídas na média.
  2. Verificar: teste da agregação com lista vazia retorna `null` e a UI mostra "—".

### A-012 · Código morto: estado e imports não usados
- **Tipo:** Erro
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:57`, `src/routes/_authenticated/dashboard.tsx:17`, `src/routes/_authenticated/dashboard.tsx:21`
- **Evidência:** `const [aExportar, setAExportar] = useState(false);`
- **O que é:** `aExportar` nunca é lido (o botão controla o próprio spinner) e `FileDown`/`Button` são importados sem uso; ruído que sugere estado de exportação inexistente e causa um re-render extra por exportação.
- **Plano de ação:**
  1. Remover o estado e os imports não usados.
  2. Verificar: `bun run lint` sem avisos `no-unused-vars` para o arquivo.

### A-013 · Memoização ineficaz e filtros O(rotas × paradas)
- **Tipo:** Gap
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:180`, `src/routes/_authenticated/dashboard.tsx:382-385`
- **Evidência:** `}, [lista, emAtraso]);`
- **O que é:** `lista` e `emAtraso` são arrays novos a cada render, então o `useMemo` de incidentes recalcula sempre; proventos, lista de rotas e PDF filtram `lista` inteira por rota, custo quadrático em períodos longos.
- **Plano de ação:**
  1. Agrupar paradas por `route_id` uma vez (Map) dentro de um único `useMemo` sobre `paradas.data` e filtros.
  2. Verificar: React Profiler mostra o componente sem recalcular agregação ao abrir/fechar filtros sem mudança.

### A-014 · Rota sem errorComponent, pendingComponent e validateSearch
- **Tipo:** Gap
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:38`
- **Evidência:** `component: Dashboard,`
- **O que é:** Uma exceção de render derruba para o boundary global sem contexto do painel, e os filtros (período, estado, rota) não são validados nem persistidos na URL.
- **Plano de ação:**
  1. Declarar `errorComponent` e `pendingComponent` com o `AdminShell`, e `validateSearch` para os filtros.
  2. Verificar: lançar erro no componente em dev mostra o errorComponent do painel com ação de recarregar.
