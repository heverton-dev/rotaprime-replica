---
name: app-melhoria
description: Pipeline em fases por rota da app (TanStack) — Fase 0 pasta da rota; Fase 01 loop auditoria→correção (até 3 ciclos) via pipeline de evolução; Fase 02 auditoria de melhorias→implementação; Fase 03 relatório final antes×depois. Tudo validado pelo gate G_MELHORIA_ROTA. Acionar com "/app-melhoria <rota-alvo>" ou quando pedirem "auditar a rota X", "melhorar/evoluir a rota X".
---

# /app-melhoria `<rota-alvo>`

Pipeline fixo em 4 fases. A máquina (`scripts/melhoria/app_melhoria.py`) faz tudo o que é mecânico
e guarda o estado em `PIPELINE.json`. O agente só julga: escreve achados, propostas e a narrativa
de valor agregado. Nunca pular fase. Nunca declarar concluído sem `concluir` em exit 0.

## Lei do agnosticismo

- Nenhum passo depende de harness, LLM ou sistema operacional. Todos os comandos são `python ...`
  (use `python3` se for o nome no sistema). O estado vive em arquivos, nunca na conversa.
- Nomes de ferramentas abaixo são **capacidades**: "ler arquivo", "busca textual", "grafo".
  Use a equivalente do harness em uso.
- A correção e a implementação são feitas pelo **pipeline de evolução** (`python ecossistema.py evolucao`),
  que escolhe harness e modelo em `docs/auditoria/CONFIG-EXECUCAO-USUARIO.json`. Esta skill não edita
  código da app diretamente.

## Entrada

`<rota-alvo>` aceita `custos`, `/custos`, `/rotas/:id`, `rotas.$id`, `app/carga`, `/` (raiz) ou uma URL
(`http://localhost:8080/dashboard` → usar só `dashboard`).
- Git Bash (Windows): passar a rota **sem barra inicial**, porque o MSYS converte `/x` em `C:/Program Files/Git/x`.
- Sem argumento: rodar `python scripts/melhoria/app_melhoria.py rotas` e perguntar qual rota.
- Rota já iniciada: `python scripts/melhoria/app_melhoria.py status <slug>` mostra a fase atual. Retomar dali.

## Regra de pesquisa: grafo primeiro (todas as fases)

1. **Frescor:** se o harness expõe o `code-review-graph`, comparar o commit do grafo (`list_graph_stats`)
   com `git rev-parse --short HEAD` e checar `git status --porcelain` nos arquivos do escopo.
   Grafo atrasado → atualizar (`build_or_update_graph`). Se continuar atrasado ou falhar, usar o fallback nesses arquivos.
2. **Consulta:** símbolos (`semantic_search_nodes`), relações (`query_graph`: `callers_of`, `callees_of`,
   `imports_of`, `tests_for`), impacto (`get_impact_radius`, `get_affected_flows`),
   trechos (`get_review_context`, `get_minimal_context`).
3. **Fallback convencional** (ler arquivo, busca textual) só quando:
   - o grafo não cobre o assunto (SQL, `.md`, JSON, textos literais);
   - o nó não existe ou o grafo está atrasado;
   - é preciso o **trecho literal com número de linha** para `Onde`/`Evidência`. Ler só esse intervalo.
4. Sem grafo disponível, usar o fallback direto. Não repetir no fallback uma busca que o grafo já respondeu.

## Estrutura gerada

```
docs/melhorias/<slug>/
├── CONTEXTO.json · CONTEXTO.md · PIPELINE.json                   Fase 0
├── correcao-<slug>-NN/                                           Fase 01 (NN = 01..03)
│   RELATORIO-NN-ACHADOS.md · PLANO-EVOLUCAO.md · handoff/A-NNN.md · RELATORIO-NN-CORRECOES.md
├── melhorias-<slug>/                                             Fase 02
│   RELATORIO-MELHORIAS.md · PLANO-EVOLUCAO.md · handoff/M-NNN.md · RELATORIO-IMPLEMENTACOES.md
└── relatorio-<slug>/RELATORIO-FINAL.md                           Fase 03
```
Gerado pela máquina, **nunca editar à mão**: `PIPELINE.json`, `PLANO-EVOLUCAO.md`, `RELATORIO-*-CORRECOES.md`,
`RELATORIO-IMPLEMENTACOES.md`, os blocos RESUMO e o bloco GERADO do relatório final. O guarda recalcula
cada um e reprova qualquer divergência.

Abaixo, `AM` = `python scripts/melhoria/app_melhoria.py`.

## FASE 0 — Pasta da rota

```bash
AM init <rota-alvo>
```
Cria `docs/melhorias/<slug>/`, `CONTEXTO`, `PIPELINE.json` e troca para a branch `melhoria/<slug>`.
- exit 1 = rota não resolve → mostrar `AM rotas` e parar.
- Pasta no layout legado (relatórios na raiz) → `AM migrar <slug>`. Os achados viram o ciclo 01 e as
  propostas antigas vão para `legado/`, só como referência para a Fase 02.

## FASE 01 — Loop auditoria → correção (máx. 3 ciclos)

**P01 · Ciclo:** `AM ciclo <slug>` cria `correcao-<slug>-NN/RELATORIO-NN-ACHADOS.md`.
Exige os arquivos do escopo commitados: a auditoria é provada contra esse commit.

**P02 · Auditoria:** seguir a Regra de pesquisa. Cobrir os arquivos `primario` e, nas dependências
nível 1, os símbolos que a rota usa. Tratar os sinais do CONTEXTO como pistas e confirmar cada um no código.
Checklist mínimo:
- **Dados:** `{ error }` ignorado, mutations sem `onError`, `invalidateQueries` faltando, estado stale, paginação/limite ausente.
- **Segurança:** filtro por tenant só no cliente, RLS presumida, papel não checado em `beforeLoad`, `dangerouslySetInnerHTML`, dados sensíveis em log/storage, segredos ou e-mails fixos no código.
- **Robustez:** sem `errorComponent`/`pendingComponent`, estados vazio/erro/carregando, `catch` vazio, `Number()`/datas/fuso sem validação, divisão por zero.
- **Tipos:** `any`, `as` inseguro, `!` não-nulo, `@ts-ignore`.
- **UX/A11y:** `onClick` em div, `img` sem `alt`, `label` sem `htmlFor`, foco em dialogs, `confirm()` nativo, `key={index}`.
- **Performance:** arquivos ⚠ (>400 LOC), memoização ineficaz, N+1, listas sem virtualização.
- **Testes:** comportamento crítico sem teste real em `tests/`.

Nos ciclos 02 e 03, rechecar também os itens `Corrigido` do ciclo anterior. O que voltou a falhar
leva `- **Regressão:** `NN/A-NNN``.

**P03 · Relatório:** substituir o bloco `A-001 · <preencher>`, um bloco por achado, ordenado por severidade:
```markdown
### A-001 · Título curto
- **Tipo:** Erro | Bug | Falha | Gap
- **Severidade:** Crítica | Alta | Média | Baixa
- **Onde:** `caminho/arquivo.tsx:123`
- **Evidência:** `trecho literal copiado do arquivo`   ← obrigatório para Erro/Bug/Falha
- **Regressão:** `01/A-003`                             ← opcional, ciclos 02+
- **O que é:** defeito + impacto concreto.
- **Plano de ação:**
  1. passo
  2. Verificar: como provar a correção
```
Regras do guarda: numeração contínua; linha dentro do arquivo; evidência a ±3 linhas do `Onde`
(num intervalo `:L1-L2` só conta `L1`, então prefira a linha exata); plano numerado com `Verificar:`.
Depois rodar `AM resumo <slug>`.

**P04 · Decisão + evolução:**
1. `AM plano <slug> --ciclo NN`: valida o relatório e decide.
   - **Ciclo 01:** CORRIGIR se houver achados.
   - **Ciclos 02 e 03:** CORRIGIR só se houver achado Crítico ou Alto, ou uma Regressão.
   - **ENCERRAR:** a Fase 01 termina. Os achados restantes vão para o backlog do relatório final. Seguir para a Fase 02.
2. ⏸ **Ciclo 01: pausa obrigatória, imposta pela máquina.** Mostrar ao usuário o total de achados por
   severidade e pedir que **ele** rode `AM aprovar <slug> --ciclo 01`, que pede para digitar o slug.
   Sem terminal interativo, o usuário usa `--confirmo <slug>`. A aprovação fica presa ao hash do plano:
   se o plano mudar, precisa aprovar de novo. O agente nunca aprova por conta própria. Ciclos 02 e 03 seguem sem pausa.
3. `AM commit <slug> --mensagem "docs(melhoria): <slug> ciclo NN"`. A worktree de evolução nasce do commit:
   relatório, plano e ferramental (`scripts/melhoria/`) precisam estar commitados, ou `evoluir` recusa.
4. `AM evoluir <slug> --ciclo NN`: compila o plano e aciona o pipeline de evolução, com um ticket por achado
   numa worktree. O gate de cada ticket é `python scripts/melhoria/gate_ticket.py`, que roda `npm test`
   e `pytest` e liga o `node_modules` do repositório principal. Cada ticket entrega `handoff/A-NNN.md`
   (`scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md`).
   Depois o usuário faz o merge com `AM evoluir <slug> --ciclo NN --aprovar`. Os handoffs só chegam à
   branch atual depois desse merge.
5. `AM registrar <slug> --ciclo NN`: valida os handoffs e gera `RELATORIO-NN-CORRECOES.md`.
   - `fixed` exige arquivos, teste existente e verificação.
   - `false-positive` e `deferred` exigem justificativa.
   - Achado Crítico não pode ser `deferred`.
6. `AM commit <slug> --mensagem "docs(melhoria): <slug> ciclo NN registrado"`.

**P05 · Loop:** voltar ao P01. `AM ciclo` recusa um 4º ciclo, recusa ciclo novo com o anterior não
registrado e recusa ciclo novo depois de ENCERRAR.

## FASE 02 — Auditoria de melhorias → implementação

**P01:** `AM melhorias <slug>`. Recusa se a Fase 01 estiver aberta.

**P02 · Auditoria:** partir dos relatórios da Fase 01 e do uso real da rota (`PRODUCT.md`, `SPEC.md`, `DESIGN.md`).
Eixos: UX e fluxo do operador, produtividade (atalhos, lote, filtros na URL, export), observabilidade,
performance, acessibilidade, Quarteto (API, webhooks, MCP, guia), automação, insights, mobile/offline, multi-tenant.
**Melhoria** aprimora o existente · **Feature** é capacidade nova no escopo · **Expansão** amplia o escopo.

**P03 · Relatório:** substituir o bloco `M-001 · <preencher>` em `RELATORIO-MELHORIAS.md`:
```markdown
### M-001 · Título curto
- **Tipo:** Melhoria | Feature | Expansão
- **Prioridade:** Alta | Média | Baixa
- **Esforço:** P | M | G
- **Ancoragem:** `caminho/arquivo.tsx:40`
- **Relacionado:** A-003            ← opcional; só IDs existentes
- **Por que:** problema/oportunidade observada.
- **Valor agregado:** ganho concreto.
- **Plano de ação:**
  - **Fase 1 — Nome:**
    - tarefa
    - Aceite: critério binário
  - **Fase 2 — Nome:**
    - tarefa
    - Aceite: critério binário
```
Depois rodar `AM resumo <slug>`.

**P04 · Evolução:**
1. `AM plano <slug> --melhorias`. Só **Melhoria/Feature com esforço P/M** viram tickets.
   Expansões, esforço G, migrações de banco e mudanças de segurança vão para o **backlog** e exigem aprovação humana.
2. ⏸ **Pausa obrigatória.** Mostrar ao usuário o que será implementado e o que vai para o backlog.
   O usuário aprova com `AM aprovar <slug> --melhorias`.
3. `AM commit <slug> --mensagem "docs(melhoria): <slug> melhorias"`.
4. `AM evoluir <slug> --melhorias`, depois `--aprovar` para o merge. Cada ticket entrega `handoff/M-NNN.md` (`HANDOFF-MELHORIA.md`).
5. `AM registrar <slug> --melhorias` gera `RELATORIO-IMPLEMENTACOES.md`. Depois rodar `AM commit`.

## FASE 03 — Relatório final

1. `AM final <slug>` cria `relatorio-<slug>/RELATORIO-FINAL.md` com o bloco GERADO: linha do tempo,
   A) correções antes × depois por ciclo, B) melhorias antes × depois, backlog remanescente,
   diff base→final e contagem de testes.
2. Escrever **só** as seções `## Valor agregado à rota` e `## Valor agregado à aplicação`
   (≥ 80 caracteres cada), citando IDs e arquivos das tabelas. Nada fora do que está registrado.
3. `AM concluir <slug>`. Em exit 1, corrigir cada linha reportada e repetir.
4. `AM commit <slug> --mensagem "docs(melhoria): <slug> relatório final"`.
5. Com `concluir` em exit 0, a resposta final no chat é **exatamente** a saída dele, sem nada antes ou depois:
```
CICLO FINALIZADO!
-> docs/melhorias/<slug>
```

## Proibições

- Achado sem `arquivo:linha` verificável, ou com evidência parafraseada.
- Editar código da app fora do pipeline de evolução, ou editar à mão os arquivos gerados.
- Pular uma pausa obrigatória, rodar `aprovar` no lugar do usuário ou implementar item de backlog sem aprovação.
- Deixar a pasta com o guarda reprovado: o pre-commit roda `gates/G_*.py` e bloqueia o commit.

## Artefatos

| Peça | Caminho |
|---|---|
| CLI | `scripts/melhoria/app_melhoria.py` (também `python ecossistema.py melhoria ...`) |
| Motor das fases | `scripts/melhoria/ciclo.py` · núcleo: `scripts/melhoria/nucleo.py` |
| Templates | `scripts/melhoria/templates/ciclo/` |
| Guarda | `gates/G_MELHORIA_ROTA.py` (exit 0/1) |
| Gate por ticket | `scripts/melhoria/gate_ticket.py` (`npm test` + `pytest` na worktree) |
| Testes do guarda | `python -m unittest discover -s tests/gates` |
| Pipeline de evolução | `python ecossistema.py evolucao --manifest <PLANO-EVOLUCAO.json>` |
