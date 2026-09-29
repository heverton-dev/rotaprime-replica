---
name: app-melhoria
description: Auditoria determinística por rota da app (TanStack) — Auditoria 01 (erros, bugs, falhas, gaps) + Auditoria 02 (melhorias, features, expansões), com relatórios em docs/melhorias/<rota>/ validados pelo gate G_MELHORIA_ROTA. Acionar com "/app-melhoria <rota-alvo>" ou quando pedirem "auditar a rota X", "melhorias da rota X".
---

# /app-melhoria `<rota-alvo>`

Pipeline fixo de 6 passos. Máquinas fazem o mecânico; o agente faz só o julgamento.
Nunca pular passo. Nunca declarar concluído sem o gate em exit 0.

`<rota-alvo>` aceita: `custos`, `/custos`, `/rotas/:id`, `rotas.$id`, `app/carga`, `/` (raiz).
Sem argumento → rodar `python scripts/melhoria/app_melhoria.py rotas` e perguntar qual rota.

## Artefatos

| Peça | Caminho |
|---|---|
| Máquina (CLI) | `scripts/melhoria/app_melhoria.py` (`rotas`, `init`, `resumo`, `status`) |
| Núcleo (parser/validador) | `scripts/melhoria/nucleo.py` |
| Templates | `scripts/melhoria/templates/RELATORIO-0{1,2}-*.md` |
| Guarda | `gates/G_MELHORIA_ROTA.py` (exit 0/1; roda também no pre-commit) |
| Testes do guarda | `python -m unittest discover -s tests/gates` |
| Saída | `docs/melhorias/<slug>/{CONTEXTO.json,CONTEXTO.md,RELATORIO-01-ACHADOS.md,RELATORIO-02-MELHORIAS.md}` |

## Passo 1 — Contexto (máquina)

```bash
python scripts/melhoria/app_melhoria.py init <rota-alvo>
```
- exit 1 = rota não resolve → mostrar `rotas` e parar.
- Relatórios existentes não são sobrescritos (`--forcar` só se o usuário pedir).
- Ler `docs/melhorias/<slug>/CONTEXTO.md`: arquivos no escopo, opções ausentes da rota
  (`errorComponent`, `pendingComponent`, `validateSearch`...), testes relacionados, sinais por linha.

## Passo 2 — AUDITORIA 01 (erros, bugs, falhas, gaps)

1. Consultar o grafo `code-review-graph` antes de Grep/Read (callers, `tests_for`, impacto).
2. Ler integralmente os arquivos `primario`; ler dependências nível 1 onde a rota as usa.
3. Tratar sinais do CONTEXTO como pistas — confirmar cada um no código; descartar falsos positivos.
4. Checklist mínimo (cobrir todos):
   - **Dados:** `{ error }` do Supabase ignorado, mutations sem `onError`, `invalidateQueries` faltando, race/estado stale, paginação/limite ausente.
   - **Segurança:** filtro por tenant/empresa só no cliente, RLS assumida, papel/permissão não checado em `beforeLoad`, `dangerouslySetInnerHTML`, dados sensíveis em log/storage.
   - **Robustez:** sem `errorComponent`/`pendingComponent`, estados vazio/erro/carregando, `catch` vazio, `Number()`/datas/fuso sem validação, divisão por zero.
   - **Tipos:** `any`, `as` inseguros, `!` não-nulo, `@ts-ignore`.
   - **UX/A11y:** `onClick` em div, `img` sem `alt`, `label` sem `htmlFor`, foco em dialogs, `confirm()` nativo, `key={index}`.
   - **Performance:** arquivos ⚠ (>400 LOC), re-render por objetos inline, queries N+1, listas sem virtualização.
   - **Testes:** comportamento crítico sem teste em `tests/`.
5. Registrar só o que foi confirmado. Sem achado inventado; sem inflar severidade.

## Passo 3 — RELATÓRIO 01

Editar `RELATORIO-01-ACHADOS.md` (substituir o bloco `A-001 · <preencher>`), um bloco por achado:

```markdown
### A-001 · Título curto
- **Tipo:** Erro | Bug | Falha | Gap
- **Severidade:** Crítica | Alta | Média | Baixa
- **Onde:** `caminho/arquivo.tsx:123` (ou `:120-140`, ou `diretório/`; várias refs separadas por vírgula)
- **Evidência:** `trecho literal copiado do arquivo`   ← obrigatório p/ Erro/Bug/Falha
- **O que é:** defeito + impacto concreto.
- **Plano de ação:**
  1. passo
  2. Verificar: como provar a correção (teste/comando/observação)
```
Regras que o guarda aplica: numeração A-001.. contínua; linha dentro do arquivo; evidência
existe a ±3 linhas do `Onde`; plano numerado com passo `Verificar:`. Ordenar por severidade.

## Passo 4 — AUDITORIA 02 (melhorias, features, expansões)

Partir do Relatório 01 e do uso real da rota (ler `PRODUCT.md`, `SPEC.md`, `DESIGN.md` se relevantes).
Eixos: UX e fluxo de trabalho do operador, produtividade (atalhos, lote, filtros na URL, export),
observabilidade/auditoria, performance, acessibilidade, integrações (webhooks, MCP, API — Quarteto),
automação, relatórios/insights, mobile/offline, escalabilidade multi-tenant.
- **Melhoria** = aprimora o existente · **Feature** = capacidade nova no escopo · **Expansão** = amplia o escopo.

## Passo 5 — RELATÓRIO 02

Editar `RELATORIO-02-MELHORIAS.md`, um bloco por proposta:

```markdown
### M-001 · Título curto
- **Tipo:** Melhoria | Feature | Expansão
- **Prioridade:** Alta | Média | Baixa
- **Esforço:** P | M | G
- **Ancoragem:** `caminho/arquivo.tsx:40`
- **Relacionado:** A-003, A-007        ← opcional; apagar a linha se não houver
- **Por que:** problema/oportunidade observada.
- **Valor agregado:** ganho concreto para usuário/negócio/operação.
- **Plano de ação:**
  - **Fase 1 — Nome:**
    - tarefa
    - Aceite: critério binário verificável
  - **Fase 2 — Nome:**
    - tarefa
    - Aceite: critério binário verificável
```
≥ 2 fases sequenciais, cada uma com tarefa e `Aceite:`. `Relacionado` só cita A-NNN existentes.

## Passo 6 — Fechamento (máquinas + guarda)

```bash
python scripts/melhoria/app_melhoria.py resumo <slug>
python gates/G_MELHORIA_ROTA.py --rota <slug>
```
- exit 1 → corrigir cada linha reportada e repetir. Nunca editar o bloco RESUMO à mão.
- exit 0 → responder ao usuário: caminho da pasta, total de achados por severidade, total de
  propostas por tipo, top 3 achados críticos/altos. Não colar os relatórios no chat.

## Proibições

- Achado sem `arquivo:linha` verificável; evidência parafraseada (tem que ser literal).
- Alterar código da app nesta skill — ela só audita e planeja. Correções são outra tarefa.
- Deixar a pasta com o gate reprovado: o pre-commit roda `gates/G_*.py` e bloqueará commits.
- Reauditar rota já auditada sem `status`: `python scripts/melhoria/app_melhoria.py status <slug>`
  mostra arquivos obsoletos; se houver, perguntar se deve regenerar (`init --forcar`).
