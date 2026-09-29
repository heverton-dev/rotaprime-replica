# Relatório 02 — Achados (erros, bugs, falhas, gaps) · `dashboard`

> Rota: `dashboard` · Slug: `dashboard` · Ciclo: 02 · Commit: `6214e32` · Data: 2026-09-29
> Guarda: `python gates/G_MELHORIA_ROTA.py --rota dashboard` (exit 0 = aprovado)

## Escopo auditado

- `src/routes/_authenticated/dashboard.tsx`
- `src/routes/_authenticated/route.tsx`

Contexto determinístico completo: [CONTEXTO.md](../CONTEXTO.md) · Ciclo anterior: [RELATORIO-01-CORRECOES.md](../correcao-dashboard-01/RELATORIO-01-CORRECOES.md)

## Resumo

<!-- Bloco gerado. Não editar à mão: python scripts/melhoria/app_melhoria.py resumo dashboard -->
<!-- RESUMO:INICIO -->

**Total:** 10

| Tipo | Erro | Bug | Falha | Gap |
|---|---|---|---|---|
| Qtd | 0 | 6 | 1 | 3 |

| Severidade | Crítica | Alta | Média | Baixa |
|---|---|---|---|---|
| Qtd | 0 | 0 | 4 | 6 |

| ID | Título | Tipo | Severidade |
|---|---|---|---|
| A-001 | Filtro de estado continua sem se aplicar aos custos | Bug | Média |
| A-002 | Barra de paginação das rotas nunca aparece | Bug | Média |
| A-003 | Rotas e despesas ainda sem paginação no servidor | Falha | Média |
| A-004 | Guarda de papel, estados de carga e paginação sem teste | Gap | Média |
| A-005 | Falha na exportação mostra dois toasts de erro | Bug | Baixa |
| A-006 | Contagem de despesas ignora o filtro aplicado ao total | Bug | Baixa |
| A-007 | Falha em rotas deixa os KPIs em skeleton para sempre | Bug | Baixa |
| A-008 | Filtro "Estafeta" lista todos os perfis, inclusive gestores | Bug | Baixa |
| A-009 | Datas da URL sem validação de formato nem de intervalo | Gap | Baixa |
| A-010 | Arquivo da rota cresceu para 748 linhas | Gap | Baixa |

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
  - Regressão:   (opcional, ciclos 02+) `NN/A-NNN` do ciclo anterior que voltou a falhar. Dispara novo ciclo.
  - Ciclos 02+ só geram correção se houver Crítica/Alta ou Regressão; senão o loop encerra.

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

### A-001 · Filtro de estado continua sem se aplicar aos custos
- **Tipo:** Bug
- **Severidade:** Média
- **Onde:** `src/lib/painel.ts:177`
- **Evidência:** `if (rotaIdFiltro && c.route_id !== rotaIdFiltro) return false;`
- **Regressão:** `01/A-005`
- **O que é:** A correção de 01/A-005, marcada como Corrigida, ainda deixa o filtro de estado de fora dos custos. Os filtros novos (estafeta, veículo, busca) já restringem as despesas às rotas filtradas, mas o de estado não. Com "Em curso" selecionado, os proventos contam só essas rotas e os custos somam as despesas de todas, então o "Resultado operacional" mostra um prejuízo que não existe.
- **Plano de ação:**
  1. Incluir `estadoFiltro` na condição que restringe os custos a `idsFiltrados`. Melhor ainda: usar `idsFiltrados` sempre que houver qualquer filtro de rota.
  2. Verificar: caso novo em `tests/painel.test.ts` com filtro de estado e uma despesa de rota de outro estado, confirmando que ela não entra em `totalCustos`.

### A-002 · Barra de paginação das rotas nunca aparece
- **Tipo:** Bug
- **Severidade:** Média
- **Onde:** `src/routes/_authenticated/dashboard.tsx:733`
- **Evidência:** `<Paginacao paginacao={paginacaoRotas} />`
- **O que é:** `Paginacao` espera a prop `estado` e retorna `null` sem ela (`src/shared/ui/Paginacao.tsx:29`). Com `paginacao=`, o componente não recebe estado e não renderiza. O painel mostra só as 10 primeiras rotas, sem forma de navegar para as outras. O `tsc` acusa o erro (TS2322), mas nenhum teste falha.
- **Plano de ação:**
  1. Trocar para `<Paginacao estado={paginacaoRotas} />`, como em `custos.tsx:391`.
  2. Verificar: com 11 rotas no período, a barra mostra "1–10 de 11" e a página 2 lista a 11ª; `npx tsc --noEmit` deixa de reportar `dashboard.tsx`.

### A-003 · Rotas e despesas ainda sem paginação no servidor
- **Tipo:** Falha
- **Severidade:** Média
- **Onde:** `src/routes/_authenticated/dashboard.tsx:224`, `src/routes/_authenticated/dashboard.tsx:276`
- **Evidência:** `.order("nome");`
- **O que é:** A correção de 01/A-006 (adiada no ciclo 01) paginou só `stops`. `delivery_routes` e `expenses` continuam sem `range`, sujeitos ao limite padrão de 1000 linhas do PostgREST. Num período longo, rotas e custos são truncados sem aviso e os KPIs financeiros ficam errados.
- **Plano de ação:**
  1. Generalizar a paginação de `buscarParadasPorRotas` num helper `buscarTodasPaginas` e aplicá-lo às consultas de rotas e despesas.
  2. Verificar: teste com um cliente Supabase falso que devolve 1000 + 500 linhas confirma que as 1500 são agregadas.

### A-004 · Guarda de papel, estados de carga e paginação sem teste
- **Tipo:** Gap
- **Severidade:** Média
- **Onde:** `src/routes/_authenticated/dashboard.tsx:73`, `src/lib/painel.ts:257`
- **Evidência:** `if (!podeAcessarGestao(roles)) {`
- **O que é:** Nove correções do ciclo 01 (01/A-002, 004, 006, 007, 008, 010, 012, 013, 014) existem no código, mas nenhum teste as prova. A mais sensível é o `beforeLoad` que bloqueia estafetas no painel financeiro: uma regressão ali voltaria a expor dados de gestão sem nenhum teste falhar. O A-002 deste ciclo mostra o custo disso: um defeito visível passou pelos 140 testes.
- **Plano de ação:**
  1. Extrair a decisão do `beforeLoad` para uma função pura (`destinoAcessoPainel(user, roles, erro)`) e testar os casos gestor, estafeta, erro de leitura e sem sessão.
  2. Testar `buscarParadasPorRotas` com um cliente falso (lotes de 60 e páginas de 1000).
  3. Verificar: `npm test` inclui os novos casos, e mudar a guarda para fail-open faz o teste falhar.

### A-005 · Falha na exportação mostra dois toasts de erro
- **Tipo:** Bug
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:449`, `src/shared/ui/BotaoExportarPdf.tsx:35`
- **Evidência:** `throw err;`
- **O que é:** `exportarPdf` mostra o `toast.error` e relança o erro. `BotaoExportarPdf` captura de novo e mostra outro toast com a mesma mensagem, então o gestor vê o erro duplicado.
- **Plano de ação:**
  1. Deixar o tratamento só no `BotaoExportarPdf`: remover o `catch` do painel ou não relançar.
  2. Verificar: forçar exceção em `exportarRelatorioPdf` e confirmar um único toast.

### A-006 · Contagem de despesas ignora o filtro aplicado ao total
- **Tipo:** Bug
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:652`
- **Evidência:** `despesas registadas`
- **O que é:** Com qualquer filtro de rota ativo, o valor do cartão soma só as despesas das rotas filtradas, mas o contexto "N despesas registadas" conta `custos.data` inteiro. O cartão mostra, por exemplo, 25 € ao lado de "40 despesas registadas".
- **Plano de ação:**
  1. Expor `custosValidos.length` em `calcularKpisPainel` e usar esse número no contexto.
  2. Verificar: teste da agregação com filtro de estafeta retorna a contagem filtrada.

### A-007 · Falha em rotas deixa os KPIs em skeleton para sempre
- **Tipo:** Bug
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:378`, `src/routes/_authenticated/dashboard.tsx:236`
- **Evidência:** `const estaCarregando =`
- **O que é:** A consulta de paradas só roda com `enabled: !!rotas.data`. Se a consulta de rotas falha, paradas fica em `pending` para sempre, e o bloco de KPIs mostra skeleton indefinidamente junto do cartão de erro. Isso passa a ideia de que ainda está carregando.
- **Plano de ação:**
  1. Calcular `estaCarregando` só com as consultas habilitadas (`paradas.isLoading`, ou ignorar paradas quando rotas está em erro).
  2. Verificar: simular erro em `delivery_routes` e confirmar que o skeleton some e só o cartão de erro fica.

### A-008 · Filtro "Estafeta" lista todos os perfis, inclusive gestores
- **Tipo:** Bug
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:260`
- **Evidência:** `const { data, error } = await supabase.from("profiles").select("id, nome").order("nome");`
- **O que é:** A consulta traz todos os perfis visíveis, sem filtrar pelo papel `estafeta` em `user_roles`. O seletor mistura gestores e administradores com estafetas. Escolher um deles dá sempre zero rotas, o que parece falha de dados.
- **Plano de ação:**
  1. Restringir aos IDs com papel `estafeta` (join ou filtro por `user_roles`), ou montar as opções a partir dos `estafeta_id` presentes nas rotas do período.
  2. Verificar: com um gestor e um estafeta cadastrados, o seletor lista só o estafeta.

### A-009 · Datas da URL sem validação de formato nem de intervalo
- **Tipo:** Gap
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:42`
- **Evidência:** `inicio: z.string().optional(),`
- **O que é:** `inicio` e `fim` aceitam qualquer texto e seguem direto para `.gte`/`.lte`. Um link com `?inicio=abc` ou com `inicio` depois de `fim` produz erro do PostgREST ou um painel vazio sem explicação.
- **Plano de ação:**
  1. Validar `YYYY-MM-DD` com `z.string().regex(...)`, usar hoje como padrão e trocar as datas quando `inicio > fim`.
  2. Verificar: teste do schema com valores inválidos retorna o período padrão.

### A-010 · Arquivo da rota cresceu para 748 linhas
- **Tipo:** Gap
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/dashboard.tsx:136`
- **Evidência:** `function Dashboard() {`
- **O que é:** A rota passou de 417 linhas (ciclo 01) para 748, quase o dobro do limite de 400 do checklist. Seis queries, cinco filtros de URL, formatação e todo o JSX estão num só componente. Isso encarece revisão e teste, e ajudou o A-002 a passar despercebido.
- **Plano de ação:**
  1. Extrair as queries para um hook `usePainelDados(periodo)`, os setters de filtro para `usePainelFiltros()` e as seções (SLA, financeiro, lista de rotas) para componentes em `src/components/dashboard/`.
  2. Verificar: `wc -l` da rota abaixo de 400 e `npm test` verde.
