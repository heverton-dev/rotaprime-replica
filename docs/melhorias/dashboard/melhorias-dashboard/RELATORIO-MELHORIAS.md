# Relatório de Melhorias, features e expansões · `dashboard`

> Rota: `dashboard` · Slug: `dashboard` · Commit: `e84259d` · Data: 2026-09-29
> Guarda: `python gates/G_MELHORIA_ROTA.py --rota dashboard` (exit 0 = aprovado)

## Escopo auditado

- `src/routes/_authenticated/dashboard.tsx`
- `src/routes/_authenticated/route.tsx`

Contexto determinístico completo: [CONTEXTO.md](../CONTEXTO.md) · Achados: [RELATORIO-01-ACHADOS.md](../correcao-dashboard-01/RELATORIO-01-ACHADOS.md) · [RELATORIO-02-ACHADOS.md](../correcao-dashboard-02/RELATORIO-02-ACHADOS.md) · [RELATORIO-03-ACHADOS.md](../correcao-dashboard-03/RELATORIO-03-ACHADOS.md)

## Resumo

<!-- Bloco gerado. Não editar à mão: python scripts/melhoria/app_melhoria.py resumo dashboard -->
<!-- RESUMO:INICIO -->

**Total:** 2

| Tipo | Melhoria | Feature | Expansão |
|---|---|---|---|
| Qtd | 0 | 1 | 1 |

| Prioridade | Alta | Média | Baixa |
|---|---|---|---|
| Qtd | 0 | 1 | 1 |

| Esforço | P | M | G |
|---|---|---|---|
| Qtd | 0 | 0 | 2 |

| ID | Título | Tipo | Prioridade | Esforço |
|---|---|---|---|---|
| M-001 | Exportação de Relatório Executivo com Gráfico de Tendência | Expansão | Média | G |
| M-002 | Notificação Push no Cockpit para Incidentes Críticos de Frota | Feature | Baixa | G |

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
  - Relacionado: (opcional) IDs A-NNN de qualquer ciclo de correção que a proposta aproveita
  - Implementação automática só para Tipo Melhoria/Feature com Esforço P/M; o resto vai para backlog.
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

### M-001 · Exportação de Relatório Executivo com Gráfico de Tendência
- **Tipo:** Expansão
- **Prioridade:** Média
- **Esforço:** G
- **Ancoragem:** `src/routes/_authenticated/dashboard.tsx:35`
- **Por que:** O painel atual consolida KPIs em tabela e cards, mas relatórios de diretoria trimestrais exigem gráficos analíticos consolidados de evolução temporal.
- **Valor agregado:** Facilita reuniões de diretoria e análise de lucratividade histórica da frota em PDF executivo corporativo de alta fidelidade.
- **Plano de ação:**
  - **Fase 1 — Modelagem de Dados:**
    - Estruturar agregação mensal de receita versus custo operacional por centro de lucro.
    - Aceite: Função de agregação mensal com cobertura de teste unitário em tests/.
  - **Fase 2 — Motor Gráfico no Relatório:**
    - Renderizar gráfico SVG vetorial no modelo de relatório PDF corporativo.
    - Aceite: PDF gerado contém visualização vetorial de tendência sem quebra de página.

### M-002 · Notificação Push no Cockpit para Incidentes Críticos de Frota
- **Tipo:** Feature
- **Prioridade:** Baixa
- **Esforço:** G
- **Ancoragem:** `src/components/dashboard/PainelAlertaErro.tsx:15`
- **Por que:** Quando um estafeta aciona um alerta SOS de emergência na rua, o painel exibe no ticker visual mas não emite notificação push nativa no browser do despachante.
- **Valor agregado:** Redução drástica do tempo de resposta para incidentes de segurança e assistência na estrada em tempo hábil.
- **Plano de ação:**
  - **Fase 1 — Integração com Web Notification API:**
    - Solicitar permissão de notificação nativa no navegador durante o primeiro acesso do despachante.
    - Aceite: Browser exibe prompt padrão de permissão e guarda estado no LocalStorage.
  - **Fase 2 — Disparo de Notificação:**
    - Disparar `new Notification()` com som de emergência e vibração no evento do canal realtime.
    - Aceite: Teste em simulador comprova que alerta SOS dispara a notificação no desktop.
