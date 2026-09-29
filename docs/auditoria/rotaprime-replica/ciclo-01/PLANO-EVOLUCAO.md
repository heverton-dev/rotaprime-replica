# Plano de Evolução (Fase 2) - rotaprime-replica

Este plano foi estruturado a partir do diagnóstico e plano de ação em `docs/PLANO_ACAO_DIAGNOSTICO_ROTAPRIME.md` para guiar a evolução técnica e funcional do projeto `rotaprime-replica`.

## Estratégia de Execução
Todos os tickets abaixo seguem a disciplina de validação com testes automatizados e evidências de entrega.

### Ticket 1: Scrollbar Global de 4px e Ajustes de Layout Base
- **Falha 15-D:** `D1. Arquitetura e UI`
- **Artefato de Handoff:** `src/styles/scrollbar.css`
- **Requisito TDD (Red):** Validar ausência de regras globais de scrollbar de 4px para WebKit e Firefox.
- **Implementação Técnica:**
  - Adicionar classes e regras CSS globais com scrollbar de 4px (WebKit e Firefox) respeitando as cores e tokens da aplicação.
  - Importar as regras no arquivo global principal (`index.css` / `styles.css`).
- **Verificação (Green):** Estilização de scrollbar ativa sem quebra de overflow horizontal.
- **Construtor Prompt (EN):**
  - Add 4px global scrollbar styles for WebKit and Firefox in the project's global CSS.
  - Ensure colors match the dark/light design system tokens.
  - Verify layout responsiveness and absence of unwanted horizontal scroll.

### Ticket 2: Ficha 360º do Estafeta e Toggles Granulares
- **Falha 15-D:** `D2. Contratos de Domínio e Permissões`
- **Artefato de Handoff:** `src/pages/Estafetas.tsx`
- **Requisito TDD (Red):** Testar formulário de perfil do estafeta sem os toggles `pode_otimizar` e `pode_inserir_em_rota_iniciada`.
- **Implementação Técnica:**
  - Adicionar toggles granulares no perfil individual (`pode_otimizar`, `pode_inserir_em_rota_iniciada`).
  - Incluir campos de IBAN, periodicidade de repasse e taxas customizadas por entrega/recolha.
  - Garantir que a lógica de cálculo de rota sobreponha o valor individual do estafeta ao valor global da empresa.
- **Verificação (Green):** Edição e persistência dos dados do estafeta validadas com sucesso.
- **Construtor Prompt (EN):**
  - Implement granular courier toggles: pode_otimizar and pode_inserir_em_rota_iniciada.
  - Add IBAN, payment frequency, and custom fee inputs to courier edit form.
  - Ensure individual courier rate overrides global company rates in calculation logic.

### Ticket 3: Motor de Criação de Rotas Multifonte
- **Falha 15-D:** `D8. Entrada e Processamento de Dados`
- **Artefato de Handoff:** `src/pages/RotasCriacao.tsx`
- **Requisito TDD (Red):** Criação de rotas restrita a campo textarea único deve ser expandida.
- **Implementação Técnica:**
  - Refatorar interface de criação de rotas para suporte em 4 abas: [Formulário Único 1x1], [Upload CSV com Mapeamento], [Texto/Lote CEPs] e [Scan OCR/Etiqueta].
  - Implementar parser determinístico para CSV e validação de endereços/CEPs.
- **Verificação (Green):** Testes de carga e importação de rotas multifonte com validação de dados íntegra.
- **Construtor Prompt (EN):**
  - Refactor route creation UI into 4 tabs: Single Form, CSV Import, Batch Text/Zipcode, and OCR/Scan.
  - Add deterministic parser for CSV with column mapping and schema validation.
  - Assert route batch creation is verified.

### Ticket 4: Módulo de Transferência de Paradas entre Rotas (Dispatch)
- **Falha 15-D:** `D10. Orquestração e Operações em Rota`
- **Artefato de Handoff:** `src/components/rotas/TransferenciaParadasModal.tsx`
- **Requisito TDD (Red):** Falta de interface de transferência de paradas vivas entre rotas de estafetas.
- **Implementação Técnica:**
  - Desenvolver modal/gaveta para seleção de paradas em tempo real.
  - Habilitar realocação de uma ou mais paradas para outra rota/estafeta ativo utilizando a coluna `transferida_de`.
  - Recalcular métricas de tempo estimado e quilometragem de ambas as rotas afetadas.
- **Verificação (Green):** Fluxo de transferência executado sem perda de integridade no histórico da parada.
- **Construtor Prompt (EN):**
  - Implement stop transfer modal allowing managers to reassign live stops between couriers.
  - Populate transferida_de field and trigger route metrics recalculation.
  - Ensure stop history and delivery status remain consistent.

### Ticket 5: Checklists Dinâmicos de Recolha e Entrega
- **Falha 15-D:** `D12. Extensibilidade e Formulários Dinâmicos`
- **Artefato de Handoff:** `src/components/checklists/ChecklistRenderer.tsx`
- **Requisito TDD (Red):** Falta de renderização dinâmica de `checklist_templates` na parada do estafeta.
- **Implementação Técnica:**
  - Construir interface de criação de templates de checklist (perguntas, fotos obrigatórias, assinaturas).
  - Implementar renderizador dinâmico no fluxo de execução de parada (`app.parada.$id.tsx`).
- **Verificação (Green):** Validação de submissão do checklist com validação obrigatória de itens antes da conclusão.
- **Construtor Prompt (EN):**
  - Implement checklist template manager and dynamic form renderer for courier stops.
  - Enforce mandatory photo/signature checks before stop completion.

### Ticket 6: Modal 360º da Parada e Comprovativos em PDF
- **Falha 15-D:** `D14. Evidências e Relatórios`
- **Artefato de Handoff:** `src/components/rotas/ComprovativoPdfExport.tsx`
- **Requisito TDD (Red):** Falta de visualização de telemetria completa da parada e exportação em PDF.
- **Implementação Técnica:**
  - Criar modal 360º com histórico da parada (tempo de permanência, coordenadas da assinatura, fotos anexadas).
  - Adicionar exportador PDF com layout profissional (individual por parada e consolidado da rota do dia) via jsPDF.
- **Verificação (Green):** Geração e download do PDF com dados completos e assinatura.
- **Construtor Prompt (EN):**
  - Create stop 360 modal displaying stay duration, signature coordinates, and photos.
  - Implement jsPDF export utility for single stop proof and daily route summary PDF.
