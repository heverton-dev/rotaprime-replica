# PLANO-EVOLUCAO — correção · `dashboard` · ciclo 01

> Gerado por `app_melhoria.py plano`. Não editar à mão. Fonte: `docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md`

### Ticket 1: A-001 E-mail pessoal com privilégio GOD hardcoded no cliente
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-001.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-001 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/lib/auth.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-001.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 2: A-002 Painel sem guarda de papel antes de carregar dados
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-002.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-002 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/lib/auth.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-002.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 3: A-003 Custos do período somam despesas rejeitadas
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-003.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-003 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-003.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 4: A-004 Erro e carregamento indistinguíveis de "sem dados"
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-004.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-004 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-004.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 5: A-005 Filtros de rota/estado não se aplicam aos custos
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-005.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-005 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-005.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 6: A-006 Consultas sem paginação truncam KPIs em períodos longos
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-006.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-006 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-006.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 7: A-007 Ticker anuncia "tempo real" mas dados nunca atualizam
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-007.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-007 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/components/dashboard/IncidentesTicker.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-007.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 8: A-008 Exportação de PDF falha em silêncio
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-008.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-008 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/shared/ui/BotaoExportarPdf.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-008.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 9: A-009 Cálculos de KPI sem teste automatizado
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-009.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-009 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: tests/dashboard-ticker.test.ts src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-009.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 10: A-010 Rótulos contradizem o período selecionado
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-010.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-010 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-010.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 11: A-011 SLA exibe 100% em verde sem nenhuma medição
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-011.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-011 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-011.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 12: A-012 Código morto: estado e imports não usados
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-012.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-012 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-012.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 13: A-013 Memoização ineficaz e filtros O(rotas × paradas)
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-013.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-013 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-013.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.

### Ticket 14: A-014 Rota sem errorComponent, pendingComponent e validateSearch
- **Artefato de Handoff:** `docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-014.md`
- **Gate de Fase:** `python scripts/melhoria/gate_ticket.py`
- **Construtor Prompt (EN):**
  - Read finding A-014 in docs/melhorias/dashboard/correcao-dashboard-01/RELATORIO-01-ACHADOS.md: fields Onde, Evidencia, Plano.
  - Scope files: src/routes/_authenticated/dashboard.tsx
  - Confirm defect exists at audited location. If absent, change no code and report false-positive.
  - Write failing test first under tests/. Run. Assert failure.
  - Apply minimal fix. Keep diff inside finding scope.
  - Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.
  - Write handoff docs/melhorias/dashboard/correcao-dashboard-01/handoff/A-014.md following scripts/melhoria/templates/ciclo/HANDOFF-CORRECAO.md.
