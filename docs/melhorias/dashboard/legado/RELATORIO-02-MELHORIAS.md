# Relatório 02 — Melhorias, features e expansões · `dashboard`

> Rota: `dashboard` · Slug: `dashboard` · Commit: `0975abe` · Data: 2026-09-29
> Guarda: `python gates/G_MELHORIA_ROTA.py --rota dashboard` (exit 0 = aprovado)

## Escopo auditado

- `src/routes/_authenticated/dashboard.tsx`
- `src/routes/_authenticated/route.tsx`

Contexto determinístico completo: [CONTEXTO.md](CONTEXTO.md) · Achados: [RELATORIO-01-ACHADOS.md](RELATORIO-01-ACHADOS.md)

## Resumo

<!-- Bloco gerado. Não editar à mão: python scripts/melhoria/app_melhoria.py resumo dashboard -->
<!-- RESUMO:INICIO -->

**Total:** 9

| Tipo | Melhoria | Feature | Expansão |
|---|---|---|---|
| Qtd | 6 | 2 | 1 |

| Prioridade | Alta | Média | Baixa |
|---|---|---|---|
| Qtd | 4 | 4 | 1 |

| Esforço | P | M | G |
|---|---|---|---|
| Qtd | 4 | 3 | 2 |

| ID | Título | Tipo | Prioridade | Esforço |
|---|---|---|---|---|
| M-001 | Guarda de papel centralizada em beforeLoad | Melhoria | Alta | P |
| M-002 | Módulo puro de agregação do painel com testes | Melhoria | Alta | M |
| M-003 | Agregação no banco via RPC `painel_kpis` | Melhoria | Alta | G |
| M-004 | Painel ao vivo com Realtime e relógio de SLA | Feature | Alta | M |
| M-005 | Filtros do painel persistidos na URL | Melhoria | Média | P |
| M-006 | KPIs clicáveis com drill-down | Melhoria | Média | P |
| M-007 | Comparativo com período anterior | Feature | Média | M |
| M-008 | Painel exposto no Quarteto (API, Webhook, MCP) | Expansão | Média | G |
| M-009 | Exportação com filtros ativos, CSV e feedback de erro | Melhoria | Baixa | P |

<!-- RESUMO:FIM -->

## Propostas

<!--
CONTRATO (validado pelo guarda — comentários HTML são ignorados):
  - Cabeçalho: "### M-NNN · Título curto"  (sequência M-001, M-002, ... sem buracos)
  - Tipo:        Melhoria | Feature | Expansão
                   Melhoria = aprimora algo que já existe (UX, performance, a11y, DX, robustez)
                   Feature  = capacidade nova dentro do escopo atual da rota
                   Expansão = amplia o escopo da rota (novo público, integração, módulo, canal)
  - Prioridade:  Alta | Média | Baixa
  - Esforço:     P | M | G
  - Ancoragem:   refs entre crases `caminho[:L]` que existem (onde a proposta toca o código)
  - Relacionado: (opcional) IDs A-NNN do Relatório 01 que a proposta resolve/aproveita
  - Por que:     problema/oportunidade observada (≥ 30 caracteres)
  - Valor agregado: ganho concreto para usuário/negócio/operação (≥ 30 caracteres)
  - Plano de ação: ≥ 2 fases "- **Fase N — Nome:**", cada uma com tarefas "  - ..." e
                   um critério binário "  - Aceite: ..."

EXEMPLO:

### M-001 · Filtros persistidos na URL
- **Tipo:** Melhoria
- **Prioridade:** Média
- **Esforço:** P
- **Ancoragem:** `src/routes/_authenticated/custos.tsx:40`
- **Relacionado:** A-002
- **Por que:** Os filtros vivem em `useState` e se perdem ao recarregar ou compartilhar o link da tela.
- **Valor agregado:** Links compartilháveis entre gestores e retomada do trabalho sem refazer filtros.
- **Plano de ação:**
  - **Fase 1 — Contrato:**
    - Definir schema zod para `validateSearch` com os filtros atuais.
    - Aceite: `/custos?estado=pendente` abre com o filtro aplicado.
  - **Fase 2 — Migração:**
    - Trocar `useState` por `Route.useSearch()` + `navigate({ search })`.
    - Aceite: teste de rota passa e `bun run build` sai com exit 0.
-->

### M-001 · Guarda de papel centralizada em beforeLoad
- **Tipo:** Melhoria
- **Prioridade:** Alta
- **Esforço:** P
- **Ancoragem:** `src/routes/_authenticated/route.tsx:6`, `src/lib/auth.tsx:70`
- **Relacionado:** A-001, A-002
- **Por que:** O controlo de acesso de gestão está espalhado em `useEffect` por página e contém um bypass por e-mail; cada nova rota de gestão repete o padrão frágil.
- **Valor agregado:** Um único ponto auditável de autorização, sem flash de conteúdo nem queries disparadas por usuários sem papel.
- **Plano de ação:**
  - **Fase 1 — Helper de papel:**
    - Criar `exigirGestor()` que lê `user_roles` e lança `redirect` para `/app`; remover o bypass por e-mail.
    - Aceite: teste unitário do helper cobre gestor, estafeta e erro de leitura.
  - **Fase 2 — Adoção:**
    - Usar o helper em `beforeLoad` do painel e remover o `useEffect` de redirect.
    - Aceite: estafeta abrindo `/dashboard` é redirecionado sem requisições a `delivery_routes` na aba Network.

### M-002 · Módulo puro de agregação do painel com testes
- **Tipo:** Melhoria
- **Prioridade:** Alta
- **Esforço:** M
- **Ancoragem:** `src/routes/_authenticated/dashboard.tsx:121-151`
- **Relacionado:** A-003, A-005, A-009, A-011, A-013
- **Por que:** Fórmulas financeiras e de SLA vivem inline no JSX, com bugs de custos e SLA e sem teste que proteja regressões.
- **Valor agregado:** Números confiáveis para decisão financeira, reuso no PDF e em API, e um arquivo de rota abaixo de 400 LOC.
- **Plano de ação:**
  - **Fase 1 — Extração:**
    - Criar `src/lib/painel.ts` com `agregarPainel({ rotas, paradas, custos, filtros, agora })` retornando todos os KPIs.
    - Aceite: `dashboard.tsx` não contém mais `.reduce` de proventos/custos.
  - **Fase 2 — Correções e testes:**
    - Excluir despesas rejeitadas, aplicar filtro de rota aos custos, SLA `null` sem amostra; testes em `tests/painel.test.ts`.
    - Aceite: `node --test tests/painel.test.ts` passa com ≥ 8 casos incluindo lista vazia e despesa rejeitada.

### M-003 · Agregação no banco via RPC `painel_kpis`
- **Tipo:** Melhoria
- **Prioridade:** Alta
- **Esforço:** G
- **Ancoragem:** `src/routes/_authenticated/dashboard.tsx:73-89`
- **Relacionado:** A-006
- **Por que:** O painel baixa todas as paradas do período para contar no cliente; acima de 1000 linhas os KPIs são truncados e o payload cresce linearmente.
- **Valor agregado:** KPIs corretos em qualquer período, carregamento constante e base para API/MCP do painel.
- **Plano de ação:**
  - **Fase 1 — RPC:**
    - Migração SQL com função `painel_kpis(inicio, fim, rota_id, estado)` com `security invoker` respeitando RLS.
    - Aceite: seed com 1500 paradas retorna contagem 1500 via RPC.
  - **Fase 2 — Consumo:**
    - Substituir as queries de `stops`/`expenses` por uma chamada `supabase.rpc`, mantendo a lista de paradas só para alertas.
    - Aceite: carregar o painel de 30 dias faz no máximo 3 requisições REST.

### M-004 · Painel ao vivo com Realtime e relógio de SLA
- **Tipo:** Feature
- **Prioridade:** Alta
- **Esforço:** M
- **Ancoragem:** `src/components/dashboard/IncidentesTicker.tsx:37`, `src/routes/_authenticated/dashboard.tsx:125`
- **Relacionado:** A-007
- **Por que:** Um painel de controlo operacional precisa refletir paradas e atrasos no momento em que acontecem, e o ticker já promete isso sem cumprir.
- **Valor agregado:** O gestor reage a atrasos e insucessos em minutos, sem recarregar a página.
- **Plano de ação:**
  - **Fase 1 — Atualização periódica:**
    - `refetchInterval` de 60 s com `refetchIntervalInBackground: false` e tick de relógio para SLA; mostrar "atualizado às HH:MM".
    - Aceite: parada passa de 12 min e aparece no ticker sem interação.
  - **Fase 2 — Realtime:**
    - Canal Supabase em `stops` filtrado pelas rotas visíveis invalidando a query de paradas.
    - Aceite: concluir uma parada no app do estafeta atualiza o painel em ≤ 5 s.

### M-005 · Filtros do painel persistidos na URL
- **Tipo:** Melhoria
- **Prioridade:** Média
- **Esforço:** P
- **Ancoragem:** `src/routes/_authenticated/dashboard.tsx:53-56`
- **Relacionado:** A-014
- **Por que:** Período, estado e rota vivem em `useState`; recarregar ou partilhar o link perde o contexto de análise.
- **Valor agregado:** Links partilháveis entre gestores e retorno ao mesmo recorte após abrir uma rota.
- **Plano de ação:**
  - **Fase 1 — Contrato:**
    - `validateSearch` com zod para `inicio`, `fim`, `estado`, `rota`.
    - Aceite: `/dashboard?estado=em_curso` abre com o filtro aplicado.
  - **Fase 2 — Migração:**
    - Trocar `useState` por `Route.useSearch()` + `navigate({ search, replace: true })`.
    - Aceite: voltar de `/rotas/$id` restaura os filtros anteriores.

### M-006 · KPIs clicáveis com drill-down
- **Tipo:** Melhoria
- **Prioridade:** Média
- **Esforço:** P
- **Ancoragem:** `src/routes/_authenticated/dashboard.tsx:269-322`
- **Por que:** Os cartões mostram "Insucessos", "Pendentes" e "Alertas SLA" mas não levam à lista das paradas correspondentes.
- **Valor agregado:** Do número à ação em um clique, reduzindo o tempo de triagem do operador.
- **Plano de ação:**
  - **Fase 1 — Links:**
    - Tornar itens do `KpiStrip` opcionalmente navegáveis (`to` + `search`) com foco visível.
    - Aceite: clicar em "Insucessos" abre a listagem filtrada por estado `insucesso` no mesmo período.
  - **Fase 2 — Acessibilidade:**
    - Garantir `aria-label` descritivo e navegação por teclado nos cartões.
    - Aceite: todos os KPIs navegáveis são alcançáveis via Tab e acionáveis com Enter.

### M-007 · Comparativo com período anterior
- **Tipo:** Feature
- **Prioridade:** Média
- **Esforço:** M
- **Ancoragem:** `src/shared/ui/KpiStrip.tsx`
- **Relacionado:** A-009
- **Por que:** Números absolutos isolados não dizem se a operação está a melhorar ou piorar.
- **Valor agregado:** Tendência de taxa de conclusão, SLA e resultado visível de relance, apoiando decisões de alocação.
- **Plano de ação:**
  - **Fase 1 — Cálculo:**
    - Reutilizar a agregação pura para o período anterior de mesma duração.
    - Aceite: teste confirma delta correto para período de 7 dias.
  - **Fase 2 — Exibição:**
    - Mostrar variação (▲/▼ %) no `contexto` dos KPIs com tom semântico.
    - Aceite: KPI "Taxa de conclusão" mostra delta vs. período anterior.

### M-008 · Painel exposto no Quarteto (API, Webhook, MCP)
- **Tipo:** Expansão
- **Prioridade:** Média
- **Esforço:** G
- **Ancoragem:** `src/routes/_authenticated/dashboard.tsx:213`
- **Relacionado:** A-006
- **Por que:** Os KPIs só existem renderizados no browser; integrações externas e agentes não conseguem consultá-los nem reagir a alertas de SLA.
- **Valor agregado:** Relatórios automáticos, alertas em canais externos e consulta por agentes MCP sem acesso à UI.
- **Plano de ação:**
  - **Fase 1 — Endpoint:**
    - Endpoint `GET /api/painel/kpis` documentado no Swagger Studio reutilizando a RPC.
    - Aceite: `/docs` lista o endpoint e a chamada autenticada retorna os mesmos números da UI.
  - **Fase 2 — Eventos e MCP:**
    - Webhook `painel.sla_atraso` e ferramenta MCP `painel_kpis`.
    - Aceite: parada acima do SLA dispara o webhook registado no Webhook Studio.

### M-009 · Exportação com filtros ativos, CSV e feedback de erro
- **Tipo:** Melhoria
- **Prioridade:** Baixa
- **Esforço:** P
- **Ancoragem:** `src/shared/ui/BotaoExportarPdf.tsx:27`, `src/routes/_authenticated/dashboard.tsx:218`
- **Relacionado:** A-008, A-010
- **Por que:** O PDF só indica o período, ignora filtros de estado/rota e falha em silêncio; não há exportação tabular para análise.
- **Valor agregado:** Relatórios fiéis ao que o gestor vê e dados prontos para folha de cálculo.
- **Plano de ação:**
  - **Fase 1 — PDF fiel:**
    - Incluir filtros ativos no subtítulo e `catch` com toast no botão.
    - Aceite: PDF com filtro de rota mostra "Rota: X" no subtítulo; falha exibe toast.
  - **Fase 2 — CSV:**
    - Botão "Exportar CSV" com as mesmas linhas do PDF.
    - Aceite: CSV abre no Excel com separador `;` e acentos corretos.
