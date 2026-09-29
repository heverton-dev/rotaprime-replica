# Canonical AIDD Governance & Directives

> **Governance Standard:** Zero Stubs, Strict Determinism, Context Optimization (<1500 tokens), Absolute Cache Invariance.

---

## 1. Core Execution Constraints

- **Thinking constraint:** Think strictly in compact English. No meta-deliberation. Focus only on architectural invariants and edge cases. Under 150 words of reasoning.
- **Execution limit:** Resolve tasks in 3 to 5 discrete steps. Stop and request confirmation if more steps are required.
- **Output format (Rule 10):** Silent executor. Return code edits and 1-line execution status only. Do not explain what was changed unless explicitly asked. Do not repeat code in conversational reply.
  - When prose is requested, strictly shape answers as:
    1. One top sentence stating what to do or what happened. No preamble.
    2. Short bulleted body. Facts, numbers, findings. No narration of steps taken.
    3. One closing suggestion block, separated from the body.
  - **Token budget:** Target ≤300 tokens for normal answer, ≤600 for technical answer.
- **Editing rule:** Always use exact search/replace block tools (`replace_file_content`). Never dump entire rewritten files into output.
- **Bash rule:** Always pipe verbose commands to tail/grep. E.g., `pytest 2>&1 | tail -n 25`. Never dump raw bundle outputs, logs, or lockfiles into context.
- **Graph-first:** Query knowledge graph (`code-review-graph` MCP) before Grep, Glob, or full file reads.
- **Docs Ingestion constraint:** Read ONLY living canonical documentation (`docs/protocolos/`, `AGENTS.md`, `MEMORY.md`).

---

## 2. Inviolable Laws

1. **Determinism First:** Use deterministic scripts, AST, regex, or JSON Schema. Never use LLM for mechanical tasks.
2. **Binary Quality:** Every change must pass Quality Gates (`python ecossistema.py audit`, exit 0 = pass, exit 1 = block).
3. **Structured Persistence:** Persist state in audit files (JSON, SQLite), never in volatile conversation memory.
4. **Extreme Token Economy:** Minimalist prompts, compact English core rules, dense PT-BR user responses only when requested.
5. **Zero Stubs / Zero Mocks:** 100% functional, typed production code with real tests.
6. **Agnostic Supremacy:** Zero vendor lock-in across OS, harness, and LLM providers.
7. **Developer in Control:** Strictly sequential, interactive executions. Zero invisible headless background subagents.
8. **Label Honesty:** Never claim certification or test coverage beyond real automated test results.
9. **Tool Testing Discipline:** Follow the 5-step cycle (auto-fix, commit & push, clean target, clean execute, update report).
10. **Quarteto Sine Qua Non Dinâmico:** Every project generated or evolved MUST natively expose 4 pillars: Swagger Studio (`/docs`), Webhook Studio (`/webhooks`), MCP Studio (`/mcp`) and User Guide (`/docs/guia`).
11. **Padrão-Ouro de Stack Tecnológica:** Frontend in Next.js + TypeScript + Tailwind CSS; Backend in Python Modular VSA + SQLite WAL + OpenAPI 3.1.
12. **Anti-Docs Rot & Canonical Ingestion:** Never ingest stale docs. Living docs reside in `docs/protocolos/` and active schemas.
13. **Todo Portão Deve Provar que Morde:** Every quality gate must prove it blocks invalid inputs with exit 1 in automated tests.
14. **Lei da Rota Canônica e Padrão Ergonômico de Navegação:** Toda nova rota introduzida na aplicação DEVE estritamente: (a) Ser cadastrada no grupo correto em `GRUPOS_NAVEGACAO` (`src/lib/navegacao.ts`); (b) Renderizar sob `AdminShell` com título, descrição e ações padronizadas; (c) Conter a tríade ergonômica (`FilterBar`, `KpiStrip` e `usePaginacao`); (d) Utilizar obrigatoriamente o motor central `exportarRelatorioPdf` com logo da marca, QR Code de validação, hash SHA-256 e paginação corporativa.

---

## 3. The 3 Canonical Creation Flows (A Tríade Canônica)

- **FLUXO 01 (`/pure`):** `[FORGE -> PLANNER] -> GENERATOR -> [MASTER -> ENTERPRISE -> OPS]` (From Scratch, TDD Red-Green).
- **FLUXO 02 (`/aidd-open` ou `/factory`):** `[FORGE -> PLANNER] -> FACTORY -> [MASTER -> ENTERPRISE -> OPS]` (Open-Source Engines).
- **FLUXO 03 (`/freedom`):** `[FORGE -> PLANNER] -> BRIDGE -> [MASTER -> ENTERPRISE -> OPS]` (Low-Code Lock-in Eradication).

Convergence Funnel: All flows converge into `aidd-master` (Modular VSA) -> `aidd-enterprise` (SHA-256) -> `aidd-ops` (VPS Docker Compose).

---

## 4. Procedural Skills

- `/aidd-grill`: Socratic interview protocol to resolve edge cases and invariants before code modification.
- `/aidd-spec`: Deterministic technical specification generator with binary acceptance criteria.
- `/aidd-tickets`: Atomic tracer-bullet task decomposition with bounded blast radius.
- `/aidd-tdd`: Strict Red-Green-Refactor cycle with zero stubs invariant across all language runtimes.
- `/aidd-diagnose`: 5-phase scientific fault triage integrated with `code-review-graph`.
- `/aidd-handoff`: Compact session context serialization directly into `secoes/`.
- `/aidd-evolution`: Technical evolution pipeline executing PLANO-EVOLUCAO tickets sequentially in ephemeral worktrees with quality gates. Invocations: `/evolucao`, `/aidd-evolucao`, `python ecossistema.py evolucao`.
- `/app-melhoria <route>`: Phased route pipeline (Phase 0 folder → Phase 01 audit/fix loop ≤3 cycles → Phase 02 feature audit/implement → Phase 03 before×after report), fixes delegated to `/aidd-evolution`. Engine: `python scripts/melhoria/app_melhoria.py` (or `python ecossistema.py melhoria`). Gate: `gates/G_MELHORIA_ROTA.py`.

<!-- code-review-graph MCP tools -->
## MCP Tools: code-review-graph

**IMPORTANT: This project has a knowledge graph. ALWAYS use the
code-review-graph MCP tools BEFORE using Grep/Glob/Read to explore
the codebase.** The graph is faster, cheaper (fewer tokens), and gives
you structural context (callers, dependents, test coverage) that file
scanning cannot.

### When to use graph tools FIRST

- **Exploring code**: `semantic_search_nodes_tool` or `query_graph_tool` instead of Grep
- **Understanding impact**: `get_impact_radius_tool` instead of manually tracing imports
- **Code review**: `detect_changes_tool` + `get_review_context_tool` instead of reading entire files
- **Finding relationships**: `query_graph_tool` with callers_of/callees_of/imports_of/tests_for
- **Architecture questions**: `get_architecture_overview_tool` + `list_communities_tool`

Fall back to Grep/Glob/Read **only** when the graph doesn't cover what you need.

### Key Tools

| Tool | Use when |
| ------ | ---------- |
| `detect_changes_tool` | Reviewing code changes — gives risk-scored analysis |
| `get_review_context_tool` | Need source snippets for review — token-efficient |
| `get_impact_radius_tool` | Understanding blast radius of a change |
| `get_affected_flows_tool` | Finding which execution paths are impacted |
| `query_graph_tool` | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes_tool` | Finding functions/classes by name or keyword |
| `get_architecture_overview_tool` | Understanding high-level codebase structure |
| `refactor_tool` | Planning renames, finding dead code |

### Workflow

1. The graph auto-updates on file changes (via hooks).
2. Use `detect_changes_tool` for code review.
3. Use `get_affected_flows_tool` to understand impact.
4. Use `query_graph_tool` pattern="tests_for" to check coverage.
