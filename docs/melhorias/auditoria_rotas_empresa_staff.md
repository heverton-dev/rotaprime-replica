# Relatório de Auditoria Arquitetural & Ergonômica de Rotas
## Plataforma RotaPrime (Ambiente Empresa Backoffice & Staff Mobile PWA)

**Data de Realização:** 28 de Setembro de 2026  
**Status do Ecossistema:** Auditado e Mapeado  
**Norma de Governança:** AIDD Canonical Governance (Regra 14 - Lei da Rota Canônica e Padrão Ergonômico de Navegação)

---

## 1. Resumo Executivo & Diretrizes de Auditoria

A presente auditoria avaliou cada uma das rotas que compõem o ecossistema RotaPrime, abrangendo tanto a vertente administrativa corporativa (Backoffice de Gestão da Empresa de Transporte e Despacho) quanto o cockpit de terreno (Mobile PWA de Staff e Motoristas).

O objetivo principal desta auditoria é assegurar:
1. **Aderência aos Componentes Reutilizáveis:** Conformidade com a camada compartilhada em `@/shared` (`AdminShell`, `MobileShell`, `FilterBar`, `KpiStrip`, `usePaginacao`, `Paginacao`, `DataTable`, `BotaoExportarPdf`, `exportarRelatorioPdf`, `StatusBadge`, `SegmentedTabs`, `Modal`, `FotoInput`, `SignaturePad`).
2. **Conformidade com a Regra Canônica nº 14:** Garantir que toda rota corporativa renderize sob `AdminShell`, integre a **Tríade Ergonômica** (`FilterBar` + `KpiStrip` + `usePaginacao`) e forneça exportação com o motor central `exportarRelatorioPdf` (marca d'água, QR Code de validação, hash SHA-256 e paginação).
3. **Fluidez e Ergonomia Operacional no Dia a Dia:** Redução da carga cognitiva, clareza tipográfica, ergonomia sob luz solar intensa e facilidade de operação em terreno (com luvas, uma mão só ou conexões intermitentes).
4. **Novas Implementações e Elementos de Valor Agregado:** Proposta de melhorias funcionais, automatismos por IA e blindagens operacionais que destravam produtividade e rentabilidade financeira para a operação logística.

---

## 2. Auditoria do Ambiente Staff / Mobile PWA (App do Motorista)

O ecossistema mobile opera sob o shell unificado [`MobileShell.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/components/MobileShell.tsx), provendo:
- Navegação inferior por abas (`/app/ponto`, `/app/carga`, `/app`, `/app/resumo`, `/app/recibos`);
- Botão de emergência SOS (`Siren`) persistente no topo para alerta à central;
- Lançamento rápido de despesas de rota (`Euro`);
- Cache offline first (IndexedDB/localStorage) com telemetria e fila de sincronização automática ao restabelecer rede (`ctt-fila`);
- Suporte a instalação PWA e modo escuro/claro.

---

### 2.1. `/app` — Cockpit da Rota do Dia & Lista de Paradas
* **Arquivo:** [`src/routes/_authenticated/app.index.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.index.tsx)
* **Elementos Reutilizáveis Aplicados:**
  - `MobileShell`: Presente, renderizando o nome da rota ou mensagem de ausência de atribuição.
  - `KpiStrip`: Presente em modo compacto (Progresso `X/Y` e Proventos do dia em euros).
  - `FleetMap`: Presente com plotagem de marcadores coloridos conforme o estado da parada.
  - `StatusBadge`: Identificação de estado de cada parada.
  - `Tabs`: Abas segmentadas ("Pendentes", "Concluídas", "Devoluções").
* **Gaps e Inconsistências:**
  - Não possui campo de busca rápida (`SearchInput`); o motorista precisa rolar toda a lista para encontrar um cliente específico.
  - Renderiza todos os nós no DOM de uma vez sem paginação ou virtualização de lista (pode degradar a performance em rotas de 120+ entregas).
  - O botão de acesso ao "Fecho Cego" está aninhado junto à otimização de rota, reduzindo sua visibilidade no final do expediente.
* **Hierarquia Visual Operacional:**
  - Separação clara entre o mapa interativo superior e a lista de execução inferior.
  - Cartões de paradas possuem bom contraste, exibindo número da ordem, cliente, morada e botões de ação direta.
* **Novas Sugestões de Valor:**
  1. **Ação Rápida de Navegação "Next Stop":** Botão em destaque no topo da lista que abre instantaneamente a próxima parada no Waze ou Google Maps com um único clique.
  2. **Clusterização por Rua / Bairro:** Agrupamento automático de paradas situadas na mesma via ou no mesmo lote comercial, evitando descidas repetidas da carrinha.
  3. **Feedback Háptico e Sonoro:** Vibração e bipe de confirmação ao concluir ou alterar o estado de uma parada em campo.

---

### 2.2. `/app/carga` — Conferência e Bipagem de Carga
* **Arquivo:** [`src/routes/_authenticated/app.carga.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.carga.tsx)
* **Elementos Reutilizáveis Aplicados:**
  - `MobileShell`, `KpiStrip`, `SegmentedTabs`, `PagedList`, `StatusBadge`, `Modal`, `LeitorCodigo`, `LeitorOCR`.
* **Gaps e Inconsistências:**
  - Rota de alta fidelidade arquitetural; todos os elementos do `@/shared` encontram-se devidamente empregados.
* **Hierarquia Visual Operacional:**
  - Transição fluida entre leitura de código de barras e OCR da guia de transporte.
  - Indicador numérico dinâmico de volumes conferidos vs volumes pendentes.
* **Novas Sugestões de Valor:**
  1. **Alerta Acústico de Pacote Trocado:** Disparo de sinal sonoro de erro caso o código de barras lido pertença à rota de outro motorista da empresa.
  2. **Zoneamento por Quadrante da Viatura:** Indicação visual de onde o pacote deve ser acomodado no compartimento de carga (ex: Frente Esquerda, Meio, Traseira).

---

### 2.3. `/app/parada/$id` — Execução da Parada & Prova de Entrega (POD)
* **Arquivo:** [`src/routes/_authenticated/app.parada.$id.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.parada.$id.tsx)
* **Elementos Reutilizáveis Aplicados:**
  - `MobileShell`, `StatusBadge`, `SignaturePad`.
* **Gaps e Inconsistências:**
  - Utiliza captura fotográfica via input HTML comum em vez do componente corporativo [`FotoInput`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/FotoInput.tsx).
  - Ausência de animação de confirmação via [`SuccessCheck`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/SuccessCheck.tsx) ao salvar a prova de entrega.
* **Hierarquia Visual Operacional:**
  - Alerta de geofence altamente visível (exibe a distância em metros até a morada do cliente e bloqueia finalizações indevidas caso esteja fora do raio configurado).
* **Novas Sugestões de Valor:**
  1. **Carimbo Criptográfico na Fotografia:** Gravação indelével sobre a imagem contendo coordenadas GPS, timestamp do satélite, ID da entrega e hash SHA-256.
  2. **Chamada Mascarada (Click-to-Call):** Botão direto para contato telefónico com o cliente que oculta o número pessoal do estafeta por motivos de privacidade RGPD.
  3. **Templates Rápidos de Motivo de Insucesso:** Seleção em toque único com justificativas homologadas (ex: "Ausente", "Portão Fechado", "Recusado por Avaria").

---

### 2.4. `/app/ponto` — Registo de Ponto do Estafeta (Conformidade ACT)
* **Arquivo:** [`src/routes/_authenticated/app.ponto.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.ponto.tsx)
* **Elementos Reutilizáveis Aplicados:**
  - `MobileShell`, `KpiStrip`.
* **Gaps e Inconsistências:**
  - O histórico diário de marcações é exibido em lista simples sem uso de `PagedList` ou tabela estruturada.
* **Hierarquia Visual Operacional:**
  - Botões de Check-in, Pausa e Check-out têm dimensões ergonômicas adequadas para acionamento rápido.
* **Novas Sugestões de Valor:**
  1. **Validador de Proximidade do Armazém (Geofence Radar):** Indicador gráfico em anel (verde/vermelho) confirmando se o colaborador está dentro das instalações autorizadas no momento do ponto.
  2. **Contador de Tempo Contínuo de Condução:** Notificação proativa indicando a obrigatoriedade da pausa de 30 minutos prevista no Código de Trabalho (ACT).

---

### 2.5. `/app/custos` — Lançamento de Despesas em Campo
* **Arquivo:** [`src/routes/_authenticated/app.custos.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.custos.tsx)
* **Elementos Reutilizáveis Aplicados:**
  - `MobileShell`, `FilterBar`, `KpiStrip`, `PagedList`, `Modal`, `FotoInput`, `SegmentedTabs`, `StatusBadge`.
* **Gaps e Inconsistências:**
  - Nenhum. Rota modelo com aplicação integral dos padrões ergonômicos e compartilhados.
* **Hierarquia Visual Operacional:**
  - Cards detalhados de custos com ícones temáticos (Combustível, Portagem, Estacionamento) e status de aprovação.
* **Novas Sugestões de Valor:**
  1. **OCR Automático de Faturas de Combustível:** Extração automática de valor total em euros, NIF do emissor e litros ao fotografar a fatura simplificada.
  2. **Validador de Eficiência de Consumo (L/100km):** Cálculo em tempo real relacionando o odómetro informado aos quilómetros computados pela rota.

---

### 2.6. `/app/fecho` — Fecho Cego & Prestação de Contas
* **Arquivo:** [`src/routes/_authenticated/app.fecho.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.fecho.tsx)
* **Elementos Reutilizáveis Aplicados:**
  - `MobileShell` (chamado sem a propriedade `titulo` obrigatória).
* **Gaps e Inconsistências:**
  - Falha de tipagem no uso do `MobileShell` (ausência de `titulo="Fecho Operacional"`).
  - Não utiliza `KpiStrip` para exibir o volume total de paradas atendidas e devoluções físicas pendentes.
* **Hierarquia Visual Operacional:**
  - Formulário minimalista de digitação do total de entregas concluídas, validando se o valor digitado bate com os registros do sistema sem revelar o número real antecipadamente.
* **Novas Sugestões de Valor:**
  1. **Fecho Financeiro Cego (Cobranças COD):** Campo para declaração do montante recebido em numerário (contra reembolso) antes da prestação de contas na tesouraria.
  2. **Emissão de Protocolo de Devolução com QR Code:** Geração de código de verificação para o responsável de armazém escanear no retorno da viatura.

---

### 2.7. `/app/recibos` — Meus Recibos & Extratos do Estafeta
* **Arquivo:** [`src/routes/_authenticated/app.recibos.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.recibos.tsx)
* **Elementos Reutilizáveis Aplicados:**
  - `MobileShell` (chamado sem a propriedade `titulo` obrigatória), `StatusBadge`.
* **Gaps e Inconsistências:**
  - Falha de tipagem no uso do `MobileShell` (ausência de `titulo="Meus Recibos"`).
  - Ausência de `KpiStrip` com o total recebido no mês, valores a receber e reembolsos processados.
  - Ausência de `usePaginacao`.
* **Hierarquia Visual Operacional:**
  - Cartões com discriminação detalhada entre remuneração por entregas, reembolsos e bónus.
* **Novas Sugestões de Valor:**
  1. **Download do Comprovativo de Liquidação em PDF:** Botão integrado com `BotaoExportarPdf` para geração do extrato mensal com hash e carimbo corporativo.
  2. **Projeção de Fechamento de Quinzena:** Estimativa do valor a ser recebido no próximo ciclo com base no ritmo diário atual.

---

### 2.8. `/app/resumo` — Resumo de Performance Pessoal
* **Arquivo:** [`src/routes/_authenticated/app.resumo.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.resumo.tsx)
* **Elementos Reutilizáveis Aplicados:**
  - `MobileShell`, `KpiStrip`.
* **Gaps e Inconsistências:**
  - Ausência de filtros por período temporal (`PeriodoFiltro`).
  - Lista fixa de até 20 rotas sem paginação por `usePaginacao`.
* **Hierarquia Visual Operacional:**
  - Apresentação direta dos números acumulados de entregas e insucessos.
* **Novas Sugestões de Valor:**
  1. **Taxa de Eficiência em Primeira Tentativa (% First-Time Delivery):** Métrica fundamental para controle de qualidade da entrega.
  2. **Painel de Reconhecimento Positivo:** Feedback visual sobre cumprimento de metas operacionais.

---

## 3. Auditoria do Ambiente Empresa / Backoffice (Admin Gestão)

Todas as rotas da gestão operam sob [`AdminShell.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/components/AdminShell.tsx), com menu estruturado em [`GRUPOS_NAVEGACAO`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/lib/navegacao.ts), paleta de comandos (`Ctrl+K`), alternador de tema e contadores de tempo real conectados via Supabase Realtime.

---

### 3.1. Matriz de Auditoria da Tríade Ergonômica (Regra Canônica 14)

| Rota | `AdminShell` | `FilterBar` | `KpiStrip` | `usePaginacao` | `exportarRelatorioPdf` | Diagnóstico de Conformidade |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **`/dashboard`** | Sim | Sim | Sim | N/A (Dashboard) | Sim | **100% Conforme** |
| **`/mapa`** | Sim | Não | Sim | Sim (Sidebar) | Não | **Parcial**: Sem FilterBar no topo e sem exportação PDF |
| **`/rotas`** | Sim | Sim | Sim | Sim | Sim | **100% Conforme** |
| **`/rotas/$id`** | Sim | N/A | Sim | N/A (Detalhe) | Não | **Parcial**: Falta exportar folha física da rota em PDF |
| **`/ocorrencias`** | Sim | Sim | Sim | Sim | Sim | **100% Conforme** |
| **`/zonas`** | Sim | Sim | Sim | Sim (PagedList) | Sim | **100% Conforme** |
| **`/estafetas`** | Sim | Sim | Sim | Sim | Sim | **100% Conforme** |
| **`/folha-ponto`** | Sim | Não | Sim | Não | Sim | **Não Conforme**: Usa Select solto e tabela sem paginação |
| **`/veiculos`** | Sim | Sim | Sim | Sim | Sim | **100% Conforme** |
| **`/custos`** | Sim | Sim | Sim | Sim | Sim | **100% Conforme** |
| **`/tesouraria`** | Sim | Sim | Sim | Sim | Sim | **100% Conforme** |
| **`/conciliacao`**| Sim | Não | Sim | Não | Sim | **Não Conforme**: Falta FilterBar e paginação de discrepâncias |
| **`/saft`** | Sim | Não | Sim | Não | Não | **Não Conforme**: Sem FilterBar, sem paginação e sem PDF fiscal |
| **`/relatorios`** | Sim | Sim | Sim | Sim | Sim | **100% Conforme** |
| **`/definicoes`** | Sim | N/A | N/A | N/A | N/A | **Conforme** (Formulário Estático de Sistema) |
| **`/god`** | Sim | Não | Sim | Não | Não | **Parcial**: Falta FilterBar e paginação de tenants |
| **`/studio/*`** | Sim | N/A | N/A | N/A | N/A | **Conforme** (Sub-páginas de Documentação/API) |

---

### 3.2. Detalhamento & Inovações por Rota Corporativa

#### `/dashboard` — Painel de Controlo Operacional e Financeiro
* **Arquivo:** [`src/routes/_authenticated/dashboard.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/dashboard.tsx)
* **Conformidade:** Totalmente aderente. Possui `FilterBar` com seleção de período e rota, `KpiStrip` com cálculo de SLA e faturamento, e exportação em PDF.
* **Novas Sugestões de Valor:**
  1. **Widget de Incidentes em Tempo Real:** Ticker na lateral superior com as ocorrências de alta gravidade abertas nos últimos 30 minutos.
  2. **Projeção de Margem Líquida do Dia:** Cálculo automatizado subtraindo custos operacionais acumulados da receita estimada de entregas.

#### `/mapa` — Torre de Controlo ao Vivo
* **Arquivo:** [`src/routes/_authenticated/mapa.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/mapa.tsx)
* **Gaps:** Falta incorporar a `FilterBar` para filtrar viaturas em trânsito, em pausa ou com alertas de atraso, bem como botão de exportação de relatório PDF da situação da frota.
* **Novas Sugestões de Valor:**
  1. **Geofencing Dinâmico de Cruzamento de Zona:** Destaque em vermelho quando um estafeta ultrapassar os limites da zona geográfica definida.
  2. **Cálculo de ETA Global:** Projeção horária do término de cada rota baseada na velocidade média das paradas anteriores.

#### `/rotas` & `/rotas/$id` — Despacho e Auditoria de Rotas
* **Arquivos:** [`src/routes/_authenticated/rotas.index.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/rotas.index.tsx) e [`src/routes/_authenticated/rotas.$id.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/rotas.$id.tsx)
* **Gaps em `$id`:** Adicionar botão `BotaoExportarPdf` para impressão do **Manifesto de Carga e Rota** para entrega física ao motorista.
* **Novas Sugestões de Valor:**
  1. **Reorganização de Sequência por Arrastar (Drag-and-Drop):** Possibilidade de reordenar manualmente as paradas no mapa e na lista.
  2. **Divisão Inteligente de Rota com IA:** Botão de repartição que divide automaticamente rotas volumosas entre duas viaturas disponíveis.

#### `/ocorrencias` — Central de Incidentes com IA
* **Arquivo:** [`src/routes/_authenticated/ocorrencias.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/ocorrencias.tsx)
* **Conformidade:** 100% conforme. Possui classificação automatizada de gravidade e sugestão de resolução com modelo generativo.
* **Novas Sugestões de Valor:**
  1. **Disparo Imediato de SMS / Notificação ao Destinatário:** Ao registrar morada incorreta ou ausência, enviar link para reagendamento imediato.
  2. **Detecção de Moradas Críticas:** Alerta avisando que o mesmo destinatário teve falhas recorrentes no mês.

#### `/zonas` — Territórios e Limites Postais
* **Arquivo:** [`src/routes/_authenticated/zonas.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/zonas.tsx)
* **Conformidade:** 100% conforme. Integração de polígonos GeoJSON de Lisboa e associação de estafetas e viaturas.
* **Novas Sugestões de Valor:**
  1. **Mapeamento de Códigos Postais Órfãos:** Identificação de faixas de CEPs não atendidas por nenhuma zona configurada.
  2. **Mapa de Calor de Demandas:** Visualização das áreas com maior densidade de pacotes nos últimos 30 dias.

#### `/estafetas` — Fichas Cadastrais e RH
* **Arquivo:** [`src/routes/_authenticated/estafetas.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/estafetas.tsx)
* **Conformidade:** 100% conforme.
* **Novas Sugestões de Valor:**
  1. **Monitor de Validade de Documentação:** Alerta com dias restantes para vencimento da carta de condução, ficha médica e seguro de acidentes.
  2. **Dossiê Disciplinar e Sinistros:** Histórico consolidado de queixas de clientes e avarias registradas.

#### `/folha-ponto` — Controlo de Assiduidade ACT
* **Arquivo:** [`src/routes/_authenticated/folha-ponto.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/folha-ponto.tsx)
* **Gaps:** Violação da Regra 14. O filtro é feito com um `<Select>` solto em vez da `FilterBar`, e a tabela renderiza todos os registos sem `usePaginacao`.
* **Novas Sugestões de Valor:**
  1. **Destaque Visual de Não-Conformidade Legal:** Linhas da tabela destacadas em âmbar para jornadas superiores a 10h diárias ou sem intervalo obrigatório.
  2. **Assinatura Digital de Folha de Ponto:** Recurso para o estafeta homologar a folha de ponto mensal eletronicamente.

#### `/veiculos` — Gestão da Frota e Carrinhas
* **Arquivo:** [`src/routes/_authenticated/veiculos.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/veiculos.tsx)
* **Conformidade:** 100% conforme.
* **Novas Sugestões de Valor:**
  1. **Alerta Preditivo de Manutenção:** Aviso proativo quando a carrinha estiver a menos de 1.000 km da próxima intervenção mecânica.
  2. **Controlo de Cartões de Combustível:** Associação direta de cartões de frota a cada viatura com limitação de teto diário.

#### `/custos` — Auditoria de Despesas
* **Arquivo:** [`src/routes/_authenticated/custos.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/custos.tsx)
* **Conformidade:** 100% conforme.
* **Novas Sugestões de Valor:**
  1. **Aprovação em Lote (Bulk Actions):** Seleção múltipla para deferir reembolsos de portagens e lavagens de forma instantânea.
  2. **Detecção de Fatura Repetida:** Bloqueio automático de comprovativos com o mesmo hash ou número de fatura.

#### `/tesouraria` — Liquidações e Fecho de Ciclos
* **Arquivo:** [`src/routes/_authenticated/tesouraria.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/tesouraria.tsx)
* **Conformidade:** 100% conforme.
* **Novas Sugestões de Valor:**
  1. **Exportação Bancária SEPA XML:** Geração do ficheiro oficial no formato ISO 20022 para processamento em lote em bancos portugueses.
  2. **Reconciliação por Ficheiro Bancário:** Importação de extratos OFX/CSV para marcação automática de pagamentos liquidados.

#### `/conciliacao` — Auditoria Reversa de Faturas
* **Arquivo:** [`src/routes/_authenticated/conciliacao.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/conciliacao.tsx)
* **Gaps:** Falta implementar a `FilterBar` e a paginação `usePaginacao` na tabela de divergências identificadas.
* **Novas Sugestões de Valor:**
  1. **KPI de Valores Recuperados (€):** Métrica acumulada indicando quanto capital a empresa resgatou através de contestações aceites pelas operadoras.
  2. **Histórico de Arquivos Processados:** Tabela de faturas submetidas para evitar cruzamentos repetidos.

#### `/saft` — Motor Fiscal SAF-T (PT)
* **Arquivo:** [`src/routes/_authenticated/saft.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/saft.tsx)
* **Gaps:** Ausência de `FilterBar`, `usePaginacao` e do botão `BotaoExportarPdf` com o espelho contábil.
* **Novas Sugestões de Valor:**
  1. **Pré-validação XSD da Autoridade Tributária:** Validação semântica e estrutural do XML antes do envio formal à AT.
  2. **Envio Programado ao Contabilista Certificado:** Disparo mensal automatizado por e-mail com anexos XML e resumo de autofaturação.

#### `/relatorios` — Inteligência de Negócio e SLA
* **Arquivo:** [`src/routes/_authenticated/relatorios.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/relatorios.tsx)
* **Conformidade:** 100% conforme.
* **Novas Sugestões de Valor:**
  1. **Métrica de Custo por Pacote Entregue (CPD):** Cálculo de rentabilidade unitária por parada realizada.
  2. **Curva de Concentração de Insucessos por Faixa Horária:** Gráfico com horários mais suscetíveis a ausências de clientes.

#### `/god` — Consola Superadministrador Multi-tenant
* **Arquivo:** [`src/routes/_authenticated/god.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/god.tsx)
* **Gaps:** Implementar `FilterBar` por tipo de tenant e paginação na listagem de empresas clientes.
* **Novas Sugestões de Valor:**
  1. **Painel de Saúde e Latência de Banco:** Telemetria da base de dados Supabase e queries pesadas.
  2. **Modo Suporte de Impersonação Segura:** Capacidade de navegar com a perspectiva do cliente para diagnóstico de bugs.

---

## 4. Plano Diretor de Implementação

Com base nos resultados desta auditoria, recomenda-se a seguinte ordem de prioridades:

### Fase 1: Correções Imediatas de Tipagem & Estabilidade
- [ ] Inserir a propriedade `titulo` no `MobileShell` de [`app.fecho.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.fecho.tsx) e [`app.recibos.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.recibos.tsx).
- [ ] Adicionar [`FotoInput`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/shared/ui/FotoInput.tsx) padronizado em [`app.parada.$id.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.parada.$id.tsx).

### Fase 2: Homogeneização da Tríade Ergonômica (Regra 14)
- [ ] Implementar `FilterBar` e `usePaginacao` em [`folha-ponto.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/folha-ponto.tsx).
- [ ] Implementar `FilterBar` e `usePaginacao` em [`conciliacao.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/conciliacao.tsx).
- [ ] Implementar `FilterBar`, `usePaginacao` e `BotaoExportarPdf` em [`saft.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/saft.tsx).
- [ ] Adicionar `FilterBar` e `BotaoExportarPdf` em [`mapa.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/mapa.tsx).

### Fase 3: Recursos de Alto Impacto Operacional e Financeiro
- [ ] Inserir botão de navegação assistida direta (Waze/Google Maps) em [`app.parada.$id.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.parada.$id.tsx) e [`app.index.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/app.index.tsx).
- [ ] Desenvolver gerador de arquivo de remessa SEPA XML bancário em [`tesouraria.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/tesouraria.tsx).
- [ ] Desenvolver a impressão do Manifesto Físico de Rota em PDF em [`rotas.$id.tsx`](file:///C:/Users/trcnologia/Desktop/proj_app-ctt/rotaprime-replica/src/routes/_authenticated/rotas.$id.tsx).
