# Diagnóstico Completo, Plano de Ação e Visão de Produto — Prime Router

Este documento detalha o estado técnico atual da aplicação face aos requisitos de negócio iniciais, estabelece o plano de ação de engenharia e propõe **um roadmap de evolução técnica e de produto** para transformar o Prime Router numa plataforma de logística de topo.

---

## 1. Diagnóstico dos Requisitos Originais: Feito vs. Pendente

| Funcionalidade | Situação Atual | Detalhe Técnico |
| :--- | :---: | :--- |
| **Taxas de entrega/recolha** | 🟡 **Parcial** | Globais ativas (`/definicoes`). Colunas no banco existem, mas faltam os campos na edição do perfil individual do estafeta (`/estafetas`). |
| **Zonas vs Rotas** | 🟡 **Parcial** | Zonas criadas com polígonos no mapa (`/zonas`). Falta o seletor de Zona na criação da Rota do dia para carregar os parâmetros padrão associados. |
| **Otimização delegada (Granular)** | 🔴 **Pendente** | Otimizador só existe para o gestor. Falta o botão "Otimizar" na app do estafeta e o toggle limitador `pode_otimizar` na ficha de estafetas. |
| **Geração de rotas multifonte** | 🔴 **Pendente** | Atualmente restrito a textarea. Faltam: formulário modal 1x1, importador CSV com mapeamento, input em lote de CEPs e OCR via foto/código CTT. |
| **Checklists dinâmicos** | 🔴 **Pendente** | Banco (`checklist_templates`) configurado. Falta a interface de criação (CRUD global/individual) e a renderização dinâmica no `app.parada.$id.tsx`. |
| **Modal 360º & Comprovativos PDF** | 🔴 **Pendente** | Falta modal de telemetria completa da parada (tempo, lat/lng da assinatura, fotos) e a infraestrutura de download de PDF individual e consolidado da Rota (jsPDF). |
| **Transferência de Paradas** | 🔴 **Pendente** | Banco (`transferida_de`) preparado. Falta a UI para o gestor mover paradas vivas entre rotas de estafetas diferentes em caso de anomalia. |
| **Fecho Financeiro (Pagamentos)** | 🔴 **Pendente** | Banco preparado (`courier_payments`). Falta o módulo de consolidação de extrato (paradas + reembolsos) e área do estafeta para consulta de recibos. |
| **Regras de Custos (Empresa vs Estafeta)**| 🟡 **Parcial** | Tela de custos existe, mas carece de distinção estrutural para fechamento de caixa e regras de reembolsabilidade vinculadas aos tipos de despesa. |
| **Inserção dinâmica em rota** | 🟡 **Parcial** | Suportado no backend. Falta vincular ao toggle `pode_inserir_em_rota_iniciada` do gestor no perfil do estafeta. |
| **Scrollbar global (4px)** | 🔴 **Pendente** | Nenhuma instrução de scrollbar global no `styles.css`. |
| **Design System & Componentes** | 🟢 **Concluído** | Reutilizáveis (Skeletons, Paginação, Modais proprietários sem dependência nativa) consolidados em `src/shared`. |
| **Cabeçalho Limpo Estafeta (Ícones)**| 🟢 **Concluído** | Implementado no `MobileShell.tsx` (PWA, Custos, Alerta com motivos, Dashboard de God/Gestor). |

---

## 2. Plano de Ação (Implementação Base)

### Fase 1: Fundações, Cadastros e UI
- **Scrollbar**: Adicionar regras de 4px globais (webkit e firefox) respeitando a paleta do TanStack.
- **Ficha 360º do Estafeta**: Adicionar toggles granulares (`pode_otimizar`, `pode_inserir_em_rota_iniciada`), inserção de IBAN, periodicidade e taxas customizadas por volume. Ajustar a `route_engine` para prevalecer o valor individual sobre o global da empresa.

### Fase 2: Motor de Gestão Operacional de Rotas
- **Criação de Rotas Multifonte**: Refatorar `/rotas` para abas: [Formulário Único] [Upload CSV] [Texto/Lote CEPs] [OCR/Scan Etiqueta].
- **Módulo de Transferência (Dispatch)**: Permitir arrastar/selecionar paradas e alocar a outra carrinha em tempo real.
- **Vinculação de Zonas**: Aplicar as lógicas de geofencing baseadas nos polígonos das Zonas salvas.

### Fase 3: Checklists & Comprovação de Entrega
- **CRUD Checklists**: Criação do módulo gestor de templates dinâmicos de recolha/entrega.
- **Client Render (App Estafeta)**: Renderização sob demanda do formulário da parada.
- **Relatórios PDF Client-side**: Geração do "POD" (Proof of Delivery) digital via jsPDF com embutimento de imagem de assinatura e foto de volume.

### Fase 4: Tesouraria & Módulo Financeiro
- **Gestão de Pagamentos**: Nova rota de Fechamento Financeiro para aprovação/pagamento. Integração dos Custos (Reembolsos) + Produtividade.
- **Área de Recibos (Estafeta)**: Novo tab no PWA para o estafeta visualizar extratos.

---

## 3. Sugestões de Melhorias Técnicas e Novos Módulos (Visão Escalonável)

Para colocar o Prime Router a par (ou superior) a soluções de mercado de logística last-mile, sugiro a implementação estrutural dos seguintes módulos avançados:

### Módulos de Operação e Logística Avançada
1. **Roteirização VRP Avançada (Vehicle Routing Problem)**
   - *Porquê:* Atualmente a otimização usa "Nearest Neighbor" sob coordenadas diretas (Haversine).
   - *Proposta:* Integração com OSRM (Open Source Routing Machine) ou GraphHopper API para otimização de matriz de distâncias baseada em ruas reais, sentidos, limites de velocidade e capacidades (cubagem/peso) das carrinhas.
2. **Sistema de Tracking e Notificação ao Cliente Final**
   - *Porquê:* Evitar retornos por "Destinatário Ausente", que afetam rentabilidade e SLA.
   - *Proposta:* Integração (ex: via webhooks n8n / Twilio / Evolution API WhatsApp) enviando SMS/WhatsApp automático: "A sua entrega CTT está a caminho e chega em 15 minutos. Pode acompanhar aqui: `[LinkTracking]`".
3. **Logística Reversa Automatizada (Triagem)**
   - *Porquê:* Insucessos geram retrabalho de cadastro.
   - *Proposta:* Módulo onde as entregas com estado "Insucesso" são encaminhadas a uma pool de triagem no centro logístico, permitindo reatribuição imediata à rota do dia seguinte com 1 clique (geração de Rota de Pendências).

### Módulos de PWA, Mobile & Offline-First (App Estafeta)
4. **Service Worker Avançado + IndexedDB**
   - *Porquê:* O `localStorage` é sincrono, bloqueia a UI e possui um limite de ~5MB, o que é letal para armazenamento offline de fotos e assinaturas em formato base64.
   - *Proposta:* Migrar a `fila-sincronizacao` para IndexedDB via Dexie.js e utilizar *Background Sync API* do Service Worker, garantindo que envios pesados ocorram perfeitamente sem bloquear a navegação, mesmo se a rede cair intermitentemente.
5. **Modo Direção e Acessibilidade Extrema**
   - *Porquê:* Estafetas utilizam o telemóvel ao sol, em movimento, frequentemente com luvas de condução.
   - *Proposta:* Adicionar "Modo Alto Contraste" e "Modo Condução" na App: ocultação de detalhes menores e maximização de botões de *Swipe-to-Complete*, leitura por voz inteligente TTS (Text-to-Speech) de notas e endereços.
6. **Background Geolocation**
   - *Proposta:* Empregar telemetria em tempo real (mesmo com o ecrã desligado) caso seja suportado pelo PWA via WakeLock / Geolocation Background, para permitir à empresa ver a carrinha movimentar-se suavemente no mapa do `/dashboard`.

### Módulos de Business Intelligence (BI) e Gestão (Dashboard Empresa)
7. **Heatmaps & Zonas de Risco/SLA**
   - *Proposta:* Criação de módulo de Analytics usando os dados de paradas. Renderizar sobreposições no Leaflet (`heatlayer`) que mostrem zonas de maior atraso de SLA, áreas de alta incidência de sinistros ou roubos, ajudando a traçar novos polígonos de zonas de forma inteligente.
8. **Gamificação e Ranking de Estafetas**
   - *Proposta:* Um quadro de liderança (Leaderboard) de qualidade. Medir % de Sucesso, % de SLA Cumprido, Velocidade, Menos Avarias de Veículo. Estafetas com melhores pontuações desbloqueiam bônus no fechamento financeiro, retendo talentos para a empresa.
9. **Gestão de Manutenções Preventivas e Documentação (Frota)**
   - *Proposta:* Expandir o módulo de carrinhas para anexar documentos (Certificados, Inspeção, Seguros, IUC) com alertas visuais automáticos 30 dias antes do vencimento e métricas preditivas de quebras baseadas no tracking de KMs da frota.

### Infraestrutura, Segurança e DevEx
10. **Webhooks Outbound Aprimorados (Webhooks do Studio)**
    - *Proposta:* Criar configuração visual em `/studio/webhooks` para subscrição direta a canais de Slack/Discord e instâncias n8n.
11. **Módulo Audit Log (Trilhas de Auditoria)**
    - *Proposta:* Registrar e expor no painel todo ciclo de vida de uma parada (Quem criou, Quem alterou, Quem otimizou, Quem transferiu) garantindo segurança contra disputas financeiras.
12. **Virtualização de Listas Longas no Front-End**
    - *Proposta:* Implementar `@tanstack/react-virtual` nas `DataTables` e `PagedList` para renderizar perfeitamente milhares de registos de auditorias ou faturas antigas sem causar perda de frames e memory leaks no browser.
