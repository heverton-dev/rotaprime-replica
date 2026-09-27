# Diagnóstico e Plano de Ação — Prime Router

Documento de auditoria técnica do estado atual da aplicação face aos requisitos de negócio solicitados, contendo o diagnóstico de conformidade e o cronograma estruturado de implementação.

---

## 1. Diagnóstico: O que Já Foi Feito vs. O que Falta / Está Incompleto

| Funcionalidade solicitada | Situação atual | Detalhe técnico |
| :--- | :---: | :--- |
| **Taxas de entrega/recolha (global vs estafeta)** | 🟡 **Parcial** | Globais configuráveis em `/definicoes` (`valor_entrega`, `valor_recolha`). Colunas existem na tabela `profiles`, mas **não há campos de edição individual em `/estafetas`**, e a rota ainda usa `valor_por_parada` plano. |
| **Zonas vs Rotas (vínculo geográfico, carrinhas e estafetas)** | 🟡 **Parcial** | `/zonas` permite desenhar polígonos, definir CPs, vincular estafeta/veículo fixo/dinâmico. Porém, na criação de rotas (`/rotas`) **não há seleção de ZONA** para instanciar a rota do dia a partir dela. |
| **Otimização delegada ao estafeta (granular)** | 🔴 **Pendente** | Otimização existe em `/rotas/$id` apenas para o gestor. Não há toggle `pode_otimizar` editável na ficha do estafeta, nem botão de otimizar rota na app do estafeta (`/app`). |
| **Geração de rotas multifonte (Modal 1 a 1, OCR, CTT Scan, CSV, Lote CEPs)** | 🔴 **Pendente** | Atualmente `/rotas` só tem um textarea rústico (`cliente \| morada \| cp`). Falta importador CSV, formulário estruturado modal, OCR por foto e entrada em lote por CEP. |
| **Checklists dinâmicos (recolha/entrega, globais/específicos)** | 🔴 **Pendente** | Tabela `checklist_templates` foi criada no banco, mas **não há tela de gestão** e a execução em `/app/parada/$id` ainda usa um array fixo de 3 itens estáticos. |
| **Modal completo de entrega + Download comprovativo e PDF do dia** | 🔴 **Pendente** | Não existe modal com todos os dados da parada para auditoria em tempo real, nem geração de comprovativo individual ou relatório diário consolidado da rota (jsPDF). |
| **Transferência de entregas entre carrinhas/estafetas** | 🔴 **Pendente** | Colunas `transferida_de` e `transferida_em` existem em `stops`, mas não há ação/UI para transferir paradas entre rotas ativas (ex.: incidentes de socorro/quebra). |
| **Controle de pagamentos de estafetas (diário/semanal/mensal)** | 🔴 **Pendente** | Tabela `courier_payments` existe no banco, mas não há tela de gestão financeira com anexo de comprovantes nem extrato no ambiente do estafeta. |
| **Regras de custos (estafeta vs empresa reembolsável)** | 🟡 **Parcial** | Existe tela de custos e registro de despesas, mas falta integração direta no fechamento financeiro do pagamento do estafeta. |
| **Permissão de inserção em rota iniciada** | 🟡 **Parcial** | Lógica presente em `/app/carga`, mas o toggle `pode_inserir_em_rota_iniciada` **não está exposto para edição em `/estafetas`**. |
| **Cabeçalho do Estafeta (apenas ícones: Alerta, Custos, PWA, Dash, Sair)** | 🟢 **Concluído** | Implementado no `MobileShell.tsx` com botões sem texto, modal de alerta com motivo/nota e PWA. |
| **Scrollbars de 4px padronizadas no design system** | 🔴 **Pendente** | Nenhuma regra global em `styles.css` aplicando scrollbar de 4px. |
| **Elementos reutilizáveis na pasta `@/shared` (sem dialogs nativos)** | 🟢 **Concluído** | `PagedList`, `DataTable`, `Modal`, `ConfirmDialog`, paginação (10/25/50) criados e padronizados. |

---

## 2. Plano de Ação Recomendado (Fases de Execução)

### **Fase 1: Design System & Configurações Cadastrais**
1. **Scrollbar Global (4px)**: Adicionar em `src/styles.css` estilização webkit e firefox (`scrollbar-width: thin`, 4px) com variáveis de cor do tema.
2. **Ficha do Estafeta (`src/routes/_authenticated/estafetas.tsx`)**:
   - Adicionar modal/seção de edição com: `valor_entrega`, `valor_recolha`, `periodicidade_pagamento`, `iban`, e os toggles `pode_otimizar` e `pode_inserir_em_rota_iniciada`.
3. **Cálculo Financeiro de Paradas**: Ajustar cálculo para priorizar taxa do perfil do estafeta antes da taxa padrão da empresa.

### **Fase 2: Geração e Gestão Operacional de Rotas**
1. **Multifonte de Criação em `/rotas`**:
   - Subdividir criação em abas/modal avançado:
     - **Formulário 1 a 1** estruturado (Cliente, Tipo [Entrega/Recolha], Morada, Código Postal, Volumes).
     - **Importação CSV** com preview e mapeamento de colunas.
     - **Lote por CEPs** com autocompletação de morada via geocodificador.
     - **Upload/Foto de Etiqueta com OCR** (via Tesseract/Canvas).
     - **Seleção de Zona**: popular dados e restrições a partir da zona geográfica selecionada.
2. **Transferência de Paradas (`src/routes/_authenticated/rotas.$id.tsx`)**:
   - Adicionar botão "Transferir Parada" permitindo realocar parada pendente/em curso para outra carrinha/estafeta ativo com carimbo `transferida_de` e histórico.
3. **Otimização no App do Estafeta**:
   - Na rota do estafeta (`src/routes/_authenticated/app.index.tsx`), exibir botão "Otimizar Rota" condicionado a `perfil.pode_otimizar`.

### **Fase 3: Motor de Checklists Dinâmicos**
1. **Gestão de Templates (`/definicoes` ou tela dedicada de checklists)**:
   - CRUD de formulários (`checklist_templates`): tipo (entrega/recolha), âmbito (global, estafeta específico, entrega específica), campos customizados, foto obrigatória, assinatura.
2. **Execução na Parada (`src/routes/_authenticated/app.parada.$id.tsx`)**:
   - Substituir checklist estático por renderizador dinâmico de campos baseados no template ativo aplicável àquela parada/estafeta.

### **Fase 4: Auditoria em Tempo Real, Comprovantes & PDF**
1. **Modal de Detalhes da Entrega/Recolha**:
   - Modal em `@/shared` exibindo telemetria completa: mapa, geofencing, hora de início/fim, assinatura digital, fotos, SLA e insucesso.
2. **Download de Comprovativos & Relatório Diário**:
   - Exportação individual do comprovativo da entrega (imagem/PDF assinado).
   - Exportação do relatório consolidado da rota do dia em PDF usando `jsPDF` (disponível para empresa e estafeta).

### **Fase 5: Módulo Financeiro & Controle de Pagamentos de Estafetas**
1. **Painel de Pagamentos (`src/routes/_authenticated/pagamentos.tsx`)**:
   - Listagem e fechamento por estafeta (diário, semanal, quinzenal, mensal).
   - Totalizador automático: `(paradas entregues × valor) + reembolsos aprovados - adiantamentos`.
   - Upload do comprovante de transferência bancária.
2. **Ambiente do Estafeta (`src/routes/_authenticated/app.resumo.tsx` e `/app/pagamentos`)**:
   - Estafeta consulta seus fechamentos, valores recebidos/pendentes, comprovantes e baixa extrato.
