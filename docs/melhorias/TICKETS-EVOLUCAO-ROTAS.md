# Tickets de Evolução & Melhorias de Rotas
## Plataforma Prime Router (Ambiente Empresa Backoffice & Staff Mobile PWA)

**Data de Geração:** 28 de Setembro de 2026  
**Documento de Origem:** [`docs/melhorias/auditoria_rotas_empresa_staff.md`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/docs/melhorias/auditoria_rotas_empresa_staff.md)  
**Plano Estratégico:** [`docs/melhorias/PLANO-EVOLUCAO-ROTAS.md`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/docs/melhorias/PLANO-EVOLUCAO-ROTAS.md)  
**Metodologia:** AIDD-Tickets (Fatias Verticais, Tracer Bullets, Bounded Blast Radius, Bloqueios Explícitos)

---

## Índice de Dependências e Grafo de Execução

```mermaid
graph TD
    T01[TICKET-01: Fix MobileShell Props] --> T14[TICKET-14: Fecho Cego COD]
    T01 --> T15[TICKET-15: Extrato PDF Estafeta]
    T02[TICKET-02: FotoInput em Parada] --> T11[TICKET-11: Carimbo Cripto na Foto]
    T03[TICKET-03: SearchInput Cockpit] --> T10[TICKET-10: Deep Link GPS Staff]
    T04[TICKET-04: Testes de Integridade Shared]

    T05[TICKET-05: Tríade em Folha-Ponto] --> T20[TICKET-20: Infrações ACT e Assinatura]
    T06[TICKET-06: Tríade em Conciliação] --> T22[TICKET-22: KPI Capital Resgatado]
    T07[TICKET-07: Tríade e PDF em SAF-T] --> T26[TICKET-26: Pré-validador XSD AT]
    T08[TICKET-08: Tríade e PDF no Mapa] --> T18[TICKET-18: Geocerca de Conflito e ETA]
    T09[TICKET-09: Filtros e Paginação em God]

    T10 --> T12[TICKET-12: Click-to-Call Mascarado]
    T13[TICKET-13: Radar Armazém e Pausa ACT]
    T16[TICKET-16: OCR Recibos de Combustível]

    T17[TICKET-17: Remessa SEPA XML]
    T19[TICKET-19: Folha Física de Manifesto]
    T21[TICKET-21: Alerta Manutenção Frota]
    T23[TICKET-23: Aprovação em Lote Custos]
    T24[TICKET-24: Ticker Incidentes Dashboard]
    T25[TICKET-25: Reordenamento Drag-and-Drop Rotas]
    T27[TICKET-27: Unit Economics CPD em Relatórios]
    T28[TICKET-28: Gestor Vencimento Documentos RH]
```

---

## Fase 1: Correções Imediatas & Padronização de Componentes

### [TICKET-01] Corrigir tipagem obrigatória do MobileShell em Fecho e Recibos
- **Descrição:** O componente `MobileShell` exige obrigatoriamente a propriedade `titulo: string`. Nas rotas `app.fecho.tsx` e `app.recibos.tsx`, o shell está sendo invocado sem esta propriedade, gerando inconsistência de tipagem e ausência de cabeçalho semântico no DOM.
- **Target Files:**
  - `src/routes/_authenticated/app.fecho.tsx`
  - `src/routes/_authenticated/app.recibos.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

### [TICKET-02] Padronizar captura fotográfica e feedback de sucesso na Parada
- **Descrição:** A rota de execução de parada (`app.parada.$id.tsx`) utiliza um `<input type="file">` HTML não padronizado em vez do componente corporativo [`FotoInput`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/FotoInput.tsx). Implementar `FotoInput` com compressão e integrar o [`SuccessCheck`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/SuccessCheck.tsx) na transição de conclusão da parada.
- **Target Files:**
  - `src/routes/_authenticated/app.parada.$id.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

### [TICKET-03] Implementar SearchInput e filtro dinâmico no Cockpit da Rota Staff
- **Descrição:** Inserir o componente [`SearchInput`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/SearchInput.tsx) no topo da lista de paradas em `app.index.tsx` para permitir que o motorista filtre instantaneamente por nome do cliente, rua ou código postal.
- **Target Files:**
  - `src/routes/_authenticated/app.index.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

### [TICKET-04] Criar testes unitários para os componentes compartilhados da Tríade
- **Descrição:** Assegurar que os componentes centrais da Tríade Ergonômica (`FilterBar`, `KpiStrip`, `usePaginacao`) possuem cobertura de testes determinísticos contra regressão.
- **Target Files:**
  - `tests/unit/shared-triade.test.ts`
- **Validation Command:** `npm test`
- **Blocked by:** none

---

## Fase 2: Homogeneização da Tríade Ergonômica (Regra Canônica 14)

### [TICKET-05] Implementar FilterBar padronizada e paginação na Folha de Ponto
- **Descrição:** A rota `/folha-ponto` viola a Regra 14 por utilizar um `<Select>` isolado e renderizar toda a listagem de registros sem paginação. Substituir o filtro solto por [`FilterBar`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/FilterBar.tsx) com filtro por colaborador e período (`PeriodoFiltro`), integrando a paginação via [`usePaginacao`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/hooks/usePaginacao.ts) e [`Paginacao`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/Paginacao.tsx).
- **Target Files:**
  - `src/routes/_authenticated/folha-ponto.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-04

### [TICKET-06] Integrar FilterBar e paginação na tabela de discrepâncias de Conciliação
- **Descrição:** A página de conciliação de faturas (`/conciliacao`) apresenta tabela com divergências sem paginação e sem barra de filtros. Integrar `FilterBar` com busca por código de rastreio e filtro de severidade/estado, aplicando `usePaginacao` na renderização das divergências.
- **Target Files:**
  - `src/routes/_authenticated/conciliacao.tsx`
  - `src/components/financeiro/DivergenciasTable.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-04

### [TICKET-07] Adicionar FilterBar, paginação e BotaoExportarPdf no SAF-T (PT)
- **Descrição:** A rota fiscal `/saft` possui listagem de faturas e autofaturações sem paginação e sem `FilterBar`. Integrar `FilterBar` com período mensal/anual e tipo de documento (FT/AF), aplicar paginação e inserir o [`BotaoExportarPdf`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/BotaoExportarPdf.tsx) para emitir o extrato fiscal certificado.
- **Target Files:**
  - `src/routes/_authenticated/saft.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-04

### [TICKET-08] Inserir FilterBar de estados da frota e BotaoExportarPdf no Mapa ao Vivo
- **Descrição:** A rota `/mapa` possui visualização de frota mas carece de `FilterBar` para filtrar veículos por estado operacional (em rota, em pausa, parado, atrasado). Adicionar `FilterBar` no cabeçalho do mapa e botão `BotaoExportarPdf` para geração instantânea do snapshot da frota.
- **Target Files:**
  - `src/routes/_authenticated/mapa.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-04

### [TICKET-09] Implementar FilterBar por plano e paginação no God Environment
- **Descrição:** O painel superadministrador `/god` possui listagem de empresas contratantes sem paginação e sem filtros padronizados. Integrar `FilterBar` para segmentação por plano (Produção/Trial/Enterprise) e status (ativo/suspenso), com paginação de registros.
- **Target Files:**
  - `src/routes/_authenticated/god.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-04

---

## Fase 3: Inovações e Blindagens no Cockpit Staff (Mobile PWA)

### [TICKET-10] Implementar ação rápida de navegação assistida direta (Waze / Google Maps)
- **Descrição:** Adicionar botão de ação rápida em destaque na parada ativa e no cartão de próxima entrega que dispara deep link nativo para Waze, Google Maps ou Apple Maps conforme a preferência do dispositivo do motorista.
- **Target Files:**
  - `src/lib/geo/navegacaoAssistida.ts`
  - `src/routes/_authenticated/app.index.tsx`
  - `src/routes/_authenticated/app.parada.$id.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-03

### [TICKET-11] Implementar carimbo criptográfico com GPS e SHA-256 na fotografia de entrega
- **Descrição:** Ao capturar a foto de comprovação de entrega em `app.parada.$id.tsx`, processar a imagem via canvas aplicando marca d'água indelével com data/hora UTC, latitude/longitude, precisão em metros e hash SHA-256 de integridade da prova de entrega.
- **Target Files:**
  - `src/lib/imagem/carimboCripto.ts`
  - `src/routes/_authenticated/app.parada.$id.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-02

### [TICKET-12] Adicionar chamada direta com máscara de privacidade (Click-to-Call)
- **Descrição:** Adicionar botão ergonômico de chamada ao destinatário na tela da parada que executa a discagem telefônica direta com prefixo de privacidade institucional ou redirecionamento via gateway da empresa, protegendo o número do estafeta.
- **Target Files:**
  - `src/routes/_authenticated/app.parada.$id.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-10

### [TICKET-13] Criar componente Radar de Armazém e monitor de pausas ACT no Ponto
- **Descrição:** Adicionar mostrador visual em anel (verde quando dentro do raio geográfico do armazém e vermelho quando fora) na tela `app.ponto.tsx`, acompanhado de contador de tempo contínuo de direção com alerta de pausa legal obrigatória de 30 minutos.
- **Target Files:**
  - `src/components/estafeta/RadarArmazem.tsx`
  - `src/routes/_authenticated/app.ponto.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-01

### [TICKET-14] Implementar validação cega de numerário (COD) e protocolo QR Code em Fecho
- **Descrição:** Adicionar etapa de validação de valores recolhidos em numerário (contra reembolso / COD) no fecho operacional, exigindo que o motorista declare o total recebido sem ver o saldo prévio do sistema. Ao validar com sucesso, emitir tela com QR Code de confirmação para o encarregado do armazém bipar.
- **Target Files:**
  - `src/routes/_authenticated/app.fecho.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-01

### [TICKET-15] Disponibilizar emissão e download de extrato mensal do estafeta em PDF
- **Descrição:** Adicionar ação de exportação em PDF em `app.recibos.tsx` utilizando o motor corporativo `exportarRelatorioPdf` para gerar a folha de liquidação com logotipo oficial Prime Router, discriminação de entregas, bónus e comprovativos reembolsados.
- **Target Files:**
  - `src/routes/_authenticated/app.recibos.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-01

### [TICKET-16] Implementar leitor OCR de faturas de combustível e cálculo de consumo L/100km
- **Descrição:** Integrar funcionalidade de escaneamento por OCR no lançamento de despesas de combustível (`app.custos.tsx`), preenchendo automaticamente o valor em euros, litros abastecidos e NIF do posto, calculando o consumo médio com base na quilometragem informada.
- **Target Files:**
  - `src/lib/ocr/combustivelParser.ts`
  - `src/routes/_authenticated/app.custos.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

---

## Fase 4: Inovações de Alto Valor no Backoffice Empresa

### [TICKET-17] Desenvolver gerador de arquivo bancário de remessa SEPA XML (ISO 20022)
- **Descrição:** Criar motor gerador de arquivo de transferência a crédito SEPA (`pain.001.001.03`) na tesouraria (`/tesouraria`), permitindo liquidar em lote as faturas de todos os estafetas homologados através de envio direto ao banco.
- **Target Files:**
  - `src/lib/financeiro/sepaGenerator.ts`
  - `src/routes/_authenticated/tesouraria.tsx`
  - `tests/unit/sepa-generator.test.ts`
- **Validation Command:** `npm test tests/unit/sepa-generator.test.ts`
- **Blocked by:** none

### [TICKET-18] Adicionar geocerca de conflito de zona e previsão de ETA Global no Mapa
- **Descrição:** Incorporar detecção automática no mapa ao vivo (`/mapa`) que desenha borda vermelha quando uma viatura ultrapassa os limites da sua zona postal designada, calculando e exibindo o ETA projetado de conclusão de cada estafeta com base no ritmo das últimas 10 paradas.
- **Target Files:**
  - `src/lib/geo/conflitosRota.ts`
  - `src/routes/_authenticated/mapa.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-08

### [TICKET-19] Implementar impressão de Folha Física de Manifesto de Rota com QR Code e Barras
- **Descrição:** Adicionar botão `BotaoExportarPdf` no detalhe da rota (`rotas.$id.tsx`) gerando documento A4 impresso oficial contendo cabeçalho Prime Router, código de barras de cada pacote, moradas sequenciadas e canhoto de assinatura física.
- **Target Files:**
  - `src/components/rotas/ManifestoRotaPdf.ts`
  - `src/routes/_authenticated/rotas.$id.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

### [TICKET-20] Destaque visual de infrações ACT e homologação digital na Folha de Ponto
- **Descrição:** Destacar em âmbar/vermelho na tabela de folha de ponto as jornadas superiores a 10 horas ou sem intervalo intrajornada, incluindo botão para solicitar aprovação eletrônica do colaborador.
- **Target Files:**
  - `src/routes/_authenticated/folha-ponto.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-05

### [TICKET-21] Implementar alertas preditivos de revisão e manutenção na Frota
- **Descrição:** Configurar monitor de quilometragem em `veiculos.tsx` que calcula a distância restante para a próxima revisão (óleo, travões, correia), gerando alerta visual de criticidade com antecedência de 1.000 km.
- **Target Files:**
  - `src/lib/frota/manutencaoPreditiva.ts`
  - `src/routes/_authenticated/veiculos.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

### [TICKET-22] Criar KPI consolidado de Capital Resgatado (€) na Conciliação
- **Descrição:** Exibir no `KpiStrip` de `/conciliacao` o valor financeiro acumulado resgatado através de contestações procedentes contra faturas incorretas de operadoras (CTT, DPD, Paack), com histórico mensal.
- **Target Files:**
  - `src/routes/_authenticated/conciliacao.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-06

### [TICKET-23] Implementar aprovação em lote (Bulk Actions) de despesas operacionais
- **Descrição:** Adicionar checkboxes de seleção múltipla na tabela de despesas operacionais (`/custos`), permitindo ao gestor homologar ou rejeitar 20+ recibos com um único clique auditado.
- **Target Files:**
  - `src/routes/_authenticated/custos.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

---

## Fase 5: Automações Avançadas e Inteligência de Negócio

### [TICKET-24] Integrar widget de Ticker de Incidentes em Tempo Real no Dashboard
- **Descrição:** Adicionar feed deslizante no topo do painel executivo (`/dashboard`) exibindo as últimas ocorrências de gravidade alta/crítica registradas pelos motoristas, com contador regressivo de SLA de atendimento.
- **Target Files:**
  - `src/components/dashboard/IncidentesTicker.tsx`
  - `src/routes/_authenticated/dashboard.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

### [TICKET-25] Desenvolver reordenamento de paradas Drag-and-Drop no Despacho de Rotas
- **Descrição:** Permitir que o despachante reorganize visualmente a sequência de entrega das paradas em `rotas.$id.tsx` arrastando os itens na lista, recalculando automaticamente as estimativas de tempo e distância.
- **Target Files:**
  - `src/routes/_authenticated/rotas.$id.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-19

### [TICKET-26] Criar pré-validador de esquema XSD para SAF-T (PT) antes da submissão
- **Descrição:** Integrar motor de validação em memória que checa o XML contra a estrutura canônica da Autoridade Tributária antes de liberar o download, prevenindo erros na comunicação fiscal mensal.
- **Target Files:**
  - `src/lib/fiscal/saftXsdValidator.ts`
  - `src/routes/_authenticated/saft.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** TICKET-07

### [TICKET-27] Implementar matriz de Custo por Pacote Entregue (CPD) em Relatórios
- **Descrição:** Criar visualização analítica cruzando custo fixo de viatura, custo de combustível e remuneração do estafeta pelo número de pacotes entregues, demonstrando o custo unitário real por entrega em `/relatorios`.
- **Target Files:**
  - `src/routes/_authenticated/relatorios.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

### [TICKET-28] Desenvolver gestor de vencimento de documentos de estafetas em RH
- **Descrição:** Adicionar coluna e alerta de expiração em `/estafetas` monitorando datas de vencimento da carta de condução, comprovativo de atividade e seguro de acidentes de trabalho com destaque em 30, 15 e 0 dias.
- **Target Files:**
  - `src/routes/_authenticated/estafetas.tsx`
- **Validation Command:** `npx tsc --noEmit`
- **Blocked by:** none

---

## Sumário de Execução

- **Total de Tickets Definidos:** 28 tickets atômicos
- **Fatias Verticais Independentes:** 100% dos tickets com arquivos-alvo, bloqueios explícitos e comandos de validação
- **Conformidade de Marca:** 100% aderente a **Prime Router**
