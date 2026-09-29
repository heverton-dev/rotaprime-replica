# Plano de Evolução de Rotas & Ergonomia Operacional
## Plataforma Prime Router (Ambiente Empresa Backoffice & Staff Mobile PWA)

**Data de Emissão:** 28 de Setembro de 2026  
**Documento Base:** [`docs/melhorias/auditoria_rotas_empresa_staff.md`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/docs/melhorias/auditoria_rotas_empresa_staff.md)  
**Padrão Arquitetural:** AIDD Canonical Governance & Tríade Ergonômica (Regra 14)  
**Marca Oficial:** Prime Router (PRIME ROUTER — Gestão de Entregas)

---

## 1. Visão Geral & Objetivos Estratégicos

O presente plano estrutura a evolução técnica e funcional de todas as rotas do ecossistema **Prime Router**, sanando os débitos de conformidade arquitetural identificados na auditoria e implementando os recursos inovadores de alto valor operacional e financeiro.

### Metas do Plano:
1. **Conformidade Estrita com a Regra 14 (100% de Aderência):**
   - Garantir que todas as rotas da gestão operem sob `AdminShell` com a Tríade Ergonômica (`FilterBar` + `KpiStrip` + `usePaginacao`) e o motor central `exportarRelatorioPdf`.
2. **Blindagem e Robustez do Cockpit Mobile (Staff / Estafeta):**
   - Corrigir tipagens do `MobileShell`, padronizar captura fotográfica com `FotoInput`, implementar auxílio de navegação direta por GPS e blindar a tesouraria com validação cega de numerário (COD).
3. **Automação Inteligente e Rentabilidade Operacional (Backoffice):**
   - Integrar geração de remessas bancárias SEPA XML (ISO 20022), auditoria preditiva de custos/combustível, reordenação de rotas e monitorização de conformidade laboral com a ACT.

---

## 2. Estrutura de Fases do Plano de Evolução

```mermaid
flowchart TD
    Fase1["Fase 1: Correções Imediatas & Padronização de Componentes\n(Bugfixes de Tipagem, FotoInput, SearchInput)"]
    Fase2["Fase 2: Homogeneização da Tríade Ergonômica\n(FilterBar, usePaginacao e exportarRelatorioPdf)"]
    Fase3["Fase 3: Inovações e Blindagens no Cockpit Staff\n(Navegação Assistida, Carimbo Criptográfico, Fecho COD, OCR)"]
    Fase4["Fase 4: Inovações de Alto Valor no Backoffice Empresa\n(SEPA XML, Manifesto Físico, Incidentes em Tempo Real, Heatmap)"]
    Fase5["Fase 5: Automações Avançadas e Inteligência de Negócio\n(Pré-validador XSD SAF-T, Reordenação IA, Dossiê RH, CPD)"]

    Fase1 --> Fase2
    Fase1 --> Fase3
    Fase2 --> Fase4
    Fase3 --> Fase4
    Fase4 --> Fase5
```

---

## 3. Detalhamento por Fase e Escopo

### Fase 1: Correções Imediatas & Padronização de Componentes
- **Foco:** Estabilidade imediata, correção de falhas de tipagem TypeScript e harmonização com componentes do `@/shared`.
- **Entregáveis:**
  - Correção da prop `titulo` no `MobileShell` em [`app.fecho.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.fecho.tsx) e [`app.recibos.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.recibos.tsx).
  - Substituição do input cru de fotografia por [`FotoInput`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/FotoInput.tsx) e inclusão de [`SuccessCheck`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/SuccessCheck.tsx) em [`app.parada.$id.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.parada.$id.tsx).
  - Adição de [`SearchInput`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/SearchInput.tsx) e busca dinâmica no cockpit do dia em [`app.index.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.index.tsx).

### Fase 2: Homogeneização da Tríade Ergonômica (Regra 14)
- **Foco:** Aderência irrevogável à Lei da Rota Canônica nas rotas administrativas pendentes.
- **Entregáveis:**
  - **`/folha-ponto`:** Substituição do `<Select>` solto pela `FilterBar` com filtro por estafeta/período e paginação com `usePaginacao`.
  - **`/conciliacao`:** Inclusão de `FilterBar` por código de rastreio/status e paginação da tabela de divergências.
  - **`/saft`:** Implementação de `FilterBar`, paginação de faturas/autofaturações e adição de `BotaoExportarPdf`.
  - **`/mapa`:** Inclusão de `FilterBar` para estados de frota (em movimento, em pausa, atrasado) e `BotaoExportarPdf` com status instantâneo.
  - **`/god`:** Implementação de `FilterBar` por tipo de tenant e paginação na listagem de instâncias.

### Fase 3: Inovações e Blindagens no Cockpit Staff (App do Motorista)
- **Foco:** Agilidade no terreno, redução de tempo por parada e blindagem contra perdas financeiras.
- **Entregáveis:**
  - **Navegação Assistida Rápida:** Botão de deep link direto (Waze / Google Maps) com 1 toque em `app.index.tsx` e `app.parada.$id.tsx`.
  - **Carimbo Criptográfico na Foto da Entrega:** Gravação em canvas das coordenadas GPS, data/hora e hash de segurança sobre a imagem enviada.
  - **Click-to-Call Mascarado:** Botão para ligar ao destinatário sem expor o número particular do motorista.
  - **Validador Radar de Armazém & Alerta de Pausa ACT:** Indicador visual de proximidade no registo de ponto e cronômetro de pausa obrigatória.
  - **Fecho Cego de Numerário (COD):** Declaração cega de valores recebidos em dinheiro contra reembolso em `app.fecho.tsx`.
  - **Download de Extrato do Estafeta em PDF:** Emissão de recibo de liquidação mensal padronizado Prime Router em `app.recibos.tsx`.

### Fase 4: Inovações de Alto Valor no Backoffice Empresa
- **Foco:** Produtividade de despacho, segurança financeira e conformidade tributária.
- **Entregáveis:**
  - **Emissão de Remessa Bancária SEPA XML:** Módulo de geração de arquivo ISO 20022 para pagamento em lote via Homebanking em `tesouraria.tsx`.
  - **Folha Física de Manifesto de Rota em PDF:** Impressão de formulário de despacho com códigos de barras e paradas ordenadas em `rotas.$id.tsx`.
  - **Ticker de Ocorrências Críticas em Tempo Real:** Componente de acompanhamento ao vivo de sinistros e recusas em `dashboard.tsx`.
  - **Alerta Preventivo de Revisão Mecânica:** Monitor de quilometragem e intervalo de manutenção em `veiculos.tsx`.
  - **Aprovação em Lote de Despesas:** Checkboxes e ação única para deferir múltiplos comprovativos em `custos.tsx`.
  - **KPI de Capital Resgatado (€):** Métrica acumulada de contestações procedentes contra operadoras em `conciliacao.tsx`.

### Fase 5: Automações Avançadas e Inteligência de Negócio
- **Foco:** Otimização algorítmica, inteligência preditiva e conformidade legal avançada.
- **Entregáveis:**
  - **Reordenamento de Paradas Drag-and-Drop:** Ajuste visual de sequência no mapa e na lista de despacho.
  - **Divisão Inteligente de Rotas com IA:** Repartição balanceada de cargas volumosas entre duas viaturas.
  - **Validador de Esquema XSD AT:** Validação sintática e de estrutura do arquivo SAF-T PT antes do download formal.
  - **Matriz de Custo por Pacote Entregue (CPD):** Relatório de unit economics cruzando custos fixos, variáveis e remuneração em `relatorios.tsx`.
  - **Gestor de Vencimento de Documentos do Motorista:** Alerta antecipado para renovação de carta de condução e seguro em `estafetas.tsx`.

---

## 4. Matriz de Responsabilidade e Sequência de Execução

| Fase | Tickets Abrangidos | Risco | Impacto Operacional | Impacto Financeiro |
| :--- | :--- | :---: | :---: | :---: |
| **Fase 1** | TICKET-01 a TICKET-04 | Baixo | Alto (Estabilidade e Ergonomia) | Médio |
| **Fase 2** | TICKET-05 a TICKET-09 | Baixo | Alto (Conformidade Regra 14) | Alto |
| **Fase 3** | TICKET-10 a TICKET-16 | Médio | Altíssimo (Agilidade em Campo) | Altíssimo (Blindagem COD) |
| **Fase 4** | TICKET-17 a TICKET-23 | Médio | Altíssimo (Gestão da Frota) | Altíssimo (SEPA XML e Faturas) |
| **Fase 5** | TICKET-24 a TICKET-28 | Médio | Alto (Otimização e Inteligência) | Alto (Redução de Custos CPD) |

---

> O detalhamento executivo atômico com dependências, arquivos-alvo e comandos de validação encontra-se no documento [`docs/melhorias/TICKETS-EVOLUCAO-ROTAS.md`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/docs/melhorias/TICKETS-EVOLUCAO-ROTAS.md).
