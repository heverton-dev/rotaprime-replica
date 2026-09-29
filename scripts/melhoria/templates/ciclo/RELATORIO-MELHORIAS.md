# Relatório de Melhorias, features e expansões · `{{ROTA}}`

> Rota: `{{ROTA}}` · Slug: `{{SLUG}}` · Commit: `{{COMMIT}}` · Data: {{DATA}}
> Guarda: `python gates/G_MELHORIA_ROTA.py --rota {{SLUG}}` (exit 0 = aprovado)

## Escopo auditado

{{ARQUIVOS}}

Contexto determinístico completo: [CONTEXTO.md](../CONTEXTO.md) · Achados: {{ACHADOS}}

## Resumo

<!-- Bloco gerado. Não editar à mão: python scripts/melhoria/app_melhoria.py resumo {{SLUG}} -->
<!-- RESUMO:INICIO -->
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

### M-001 · <preencher>
- **Tipo:** <preencher>
- **Prioridade:** <preencher>
- **Esforço:** <preencher>
- **Ancoragem:** <preencher>
- **Relacionado:** <preencher>
- **Por que:** <preencher>
- **Valor agregado:** <preencher>
- **Plano de ação:**
  - **Fase 1 — <preencher>:**
    - <preencher>
    - Aceite: <preencher>
  - **Fase 2 — <preencher>:**
    - <preencher>
    - Aceite: <preencher>
