# PLANO-EVOLUCAO — correção · `dashboard` · ciclo 02

> Gerado por `app_melhoria.py plano`. Não editar à mão. Fonte: `docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md`

### Ticket 1: A-001 Filtro de estado continua sem se aplicar aos custos
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-001.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-001 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/lib/painel.ts
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-001.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 2: A-002 Barra de paginação das rotas nunca aparece
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-002.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-002 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-002.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 3: A-003 Rotas e despesas ainda sem paginação no servidor
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-003.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-003 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-003.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 4: A-004 Guarda de papel, estados de carga e paginação sem teste
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-004.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-004 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/lib/painel.ts
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-004.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 5: A-005 Falha na exportação mostra dois toasts de erro
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-005.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-005 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/shared/ui/BotaoExportarPdf.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-005.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 6: A-006 Contagem de despesas ignora o filtro aplicado ao total
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-006.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-006 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-006.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 7: A-007 Falha em rotas deixa os KPIs em skeleton para sempre
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-007.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-007 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-007.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 8: A-008 Filtro "Estafeta" lista todos os perfis, inclusive gestores
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-008.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-008 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-008.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 9: A-009 Datas da URL sem validação de formato nem de intervalo
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-009.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-009 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-009.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 10: A-010 Arquivo da rota cresceu para 748 linhas
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-010.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-010 in docs/melhorias/dashboard/correcao-dashboard-02/RELATORIO-02-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-02/handoff/A-010.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.
