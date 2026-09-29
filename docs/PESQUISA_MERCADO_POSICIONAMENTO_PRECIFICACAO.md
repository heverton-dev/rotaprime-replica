# Estudo de Mercado, Posicionamento e Estratégia de Precificação — Prime Router

> **Data do Estudo:** Setembro de 2026  
> **Aplicação Oficial:** Prime Router  
> **Escopo:** Análise competitiva, definição de público-alvo, mapeamento de nicho, modelagem de precificação e diretrizes de posicionamento estratégico.

---

## 1. Sumário Executivo

O **Prime Router** atua no epicentro da revolução logística de **última milha (last-mile delivery)** e gestão de estafetas/entregadores. Diferente dos roteirizadores genéricos do mercado que se limitam a calcular o menor caminho entre pontos, o **Prime Router** integra três pilares críticos da cadeia:
1. **Operação & Despacho:** Otimização de rotas com restrição de zonas, reatribuição dinâmica em tempo real (*dispatch transfer*) e importação flexível multifonte.
2. **Execução em Campo:** PWA do estafeta com checklists configuráveis, comprovação de entrega digital (POD - foto + assinatura georreferenciada) e telemetria.
3. **Fechamento Financeiro & Repasse:** Cálculo de taxas por parada/volume, conciliação de reembolsos/despesas (combustível/portagens) e extrato direto para pagamento do motorista.

---

## 2. Definição do Nicho e Público-Alvo

### 2.1. O Nicho de Mercado
- **Setor Primário:** Logística Last-Mile e Frotas Urbanas Leves (carrinhas, furgões, motos).
- **Subnicho Estratégico:** Empresas subcontratadas e parceiras de grandes operadores de encomendas (ex.: redes de distribuição CTT, DPD, GLS, Correios, Mercado Livre Logística), bem como distribuidores locais e operadores B2B/B2C com frota própria ou terceirizada mista.

### 2.2. Segmentação de Público-Alvo (ICP - Ideal Customer Profile)

| Segmento | Porte da Operação | Dores Centrais | Nível de Aderência ao Prime Router |
| :--- | :--- | :--- | :---: |
| **Prestadores de Serviços Logísticos (PSLs)** | 3 a 50 carrinhas/estafetas | Dependência de rotas manuais, atrito na conferência de pagamentos aos motoristas, extravios sem POD. | **Máximo (ICP Primário)** |
| **Subcontratados de Grandes Redes (ex: CTT)** | 5 a 30 rotas diárias | Exigência de métricas severas de SLA da rede-mãe, repasse diário/semanal por parada executada. | **Máximo (ICP Primário)** |
| **Distribuidoras Regionais / E-commerce Local** | 2 a 15 veículos | Falta de rastreabilidade, custos operacionais descontrolados com rotas ineficientes. | **Alto (ICP Secundário)** |
| **Estafetas Autônomos em Cooperativas** | Frotas independentes | Necessidade de organização de rota diária e prestação de contas dos serviços prestados. | **Médio (Adoção Bottom-Up)** |

---

## 3. Benchmark Competitivo Internacional e Regional

O mercado global de gestão de entregas last-mile possui soluções consolidadas, com variações claras de modelo de negócio e precificação:

| Software | Modelo de Cobrança | Faixa de Preço de Entrada | Pontos Fortes | Gaps / Oportunidade para o Prime Router |
| :--- | :--- | :--- | :--- | :--- |
| **Track-POD** | Por Motorista (*Per Driver*) | ~$49/mês por veículo | Forte em POD e app móvel para motorista. | Foco em grandes empresas; complexo de parametrizar; suporte não localizado em PT. |
| **OptimoRoute** | Por Motorista (*Per Driver*) | ~$39 a $49/mês por veículo | Roteirização avançada com janelas de tempo complexas. | Não realiza gestão financeira de repasse ao estafeta; custo escala rápido para frotas médias. |
| **Onfleet** | Por Tarefa/Volume (*Per Task*) | ~$619/mês (inclui 2.500 tarefas) | Padrão corporativo, APIs robustas, tracking avançado. | Barreira de entrada altíssima para pequenas transportadoras; foco Enterprise internacional. |
| **Routific** | Por Parada / Uso Flexível | ~$150/mês (até 1.000 paradas) | Motoristas ilimitados; cobra apenas pelo volume entregue. | Falta módulo financeiro e esteira de conciliação de custos de carrinhas. |
| **Spoke (Circuit for Teams)** | Por Parada em Tiers | ~$125 a $250/mês (~1.000 a 3.000 paradas) | Simplicidade de uso; adoção orgânica por estafetas. | Foco quase exclusivo em roteirização pura; sem personalização de contratos ou taxas locais. |
| **Cargo Castle / eGEST** | Mensalidade Fixa / Modular | €80 a €200/mês | Especialistas no mercado português de transporte e estafetagem. | Interfaces legadas, UX datada, sem experiência PWA moderna e ágil para o estafeta. |

---

## 4. Análise dos Modelos de Precificação para o Prime Router

Para responder diretamente à estratégia de monetização, foram avaliados 5 modelos estruturais:

### Modelo A: Venda de Licença Perpétua (On-Premise / Código Fonte) + Suporte & Manutenção Mensal
- **Como funciona:** Cobrança de uma taxa inicial de implantação/licença (ex.: €2.500 a €4.500) e uma taxa mensal contínua de suporte técnico, correções e atualizações (15% a 20% do valor da licença/ano, ou €150–€300/mês).
- **Vantagens:** Entrada imediata de capital de caixa; atrativo para frotistas que exigem o software em infraestrutura dedicada própria.
- **Desvantagens:** Reduz a previsibilidade de receita recorrente (MRR); suporte de versões fragmentadas; desestimula melhorias contínuas centralizadas.

---

### Modelo B: SaaS Puro por Assento / Motorista Ativo (*Per-Seat / Per-Driver*)
- **Como funciona:** Mensalidade proporcional ao número de estafetas cadastrados e operando no mês (ex.: €15 a €25 por carrinha/mês).
- **Vantagens:** Simplicidade de adesão; o custo acompanha exatamente o tamanho da frota ativa.
- **Desvantagens:** Risco de frotistas tentarem compartilhar acessos de estafetas para diminuir cobrança.

---

### Modelo C: SaaS com Base Fixa da Empresa + Adicional por Assento (*Base Fee + Per Seat*) — **Recomendado**
- **Como funciona:** 
  - **Taxa Base da Empresa:** Cobre o painel de gestão web, otimizador central, cadastros, relatórios e infraestrutura base (ex.: €49/mês).
  - **Adicional por Estafeta:** €10 a €15 por motorista ativo no mês.
- **Vantagens:** Garante faturamento mínimo por cliente (LTV saudável), democratiza a entrada e monetiza proporcionalmente conforme o cliente cresce.

---

### Modelo D: SaaS por Volume de Paradas / Entregas Realizadas (*Usage-Based / Per-Stop*)
- **Como funciona:** Pacotes mensais de paradas (ex.: 2.000 paradas por €79/mês; paradas extras a €0,03 por entrega).
- **Vantagens:** Bom para clientes sazonais; elimina barreira de cadastrar motoristas extras em épocas de pico.
- **Desvantagens:** Menor previsibilidade financeira para o gestor da frota a cada mês.

---

### Modelo E: SaaS em Tiers de Frota Fixos (*Tiered Fleet Flat Fee*)
- **Como funciona:** Faixas de capacidade (ex.: até 5 carrinhas, até 15 carrinhas, até 30 carrinhas).

---

## 5. Matriz Comparativa dos Modelos

| Modelo | Previsibilidade de Receita (MRR) | Aderência ao Cliente Last-Mile | Complexidade de Cobrança | Escalabilidade |
| :--- | :---: | :---: | :---: | :---: |
| **A. Licença + Manutenção** | Baixa | Média (Corporativo tradicional) | Baixa | Baixa |
| **B. Per-Driver Puro** | Alta | Alta | Baixa | Alta |
| **C. Base + Per-Seat (Híbrido)** | **Muito Alta** | **Muito Alta (Recomendado)** | **Média** | **Máxima** |
| **D. Per-Stop (Uso Puro)** | Média (Flutua) | Alta | Média | Alta |
| **E. Tiers de Frota Fixos** | Alta | Média | Baixa | Média |

---

## 6. Proposta de Valor e Diferenciação Competitiva do Prime Router

O posicionamento central do **Prime Router** é definido como:

> **"A Plataforma Completa de Operação e Liquidação Financeira para Prestadores de Entregas Last-Mile."**

### Diferenciais Inegociáveis (Moats):
1. **Fechamento Financeiro Integrado:** Enquanto os concorrentes apenas calculam o caminho mais rápido, o Prime Router calcula exatamente quanto a transportadora tem a pagar ao estafeta (taxa por entrega + taxa por recolha + bônus de performance - despesas/combustível/portagens).
2. **Transferência Dinâmica de Cargas (Live Dispatch Transfer):** O gestor consegue realocar paradas de uma carrinha avariada para outra em segundos, sem interromper as demais rotas.
3. **PWA Mobile-First Leve e Focado:** Não exige download pesado de lojas de aplicativos, roda em qualquer smartphone intermediário com interface veloz e limpa.
4. **Comprovação de Entrega Legalmente Válida:** Assinatura digital, captura fotográfica e geolocalização no momento exato do encerramento da entrega.
5. **Adaptação às Regras Ibéricas/Locais:** Suporte nativo a códigos postais portugueses/ibéricos e aderência total ao ecossistema de subcontratados CTT/logística local.

---

## 7. Recomendação Estratégica e Tabela de Preços Sugerida

A recomendação técnica e comercial para o **Prime Router** é a adoção do **Modelo C (Base por Empresa + Per-Seat Escalonado)**:

### Tabela de Preços Recomendada (Mercado Portugal / Europa - em Euros)

| Característica | Plano Starter | Plano Pro (Recomendado) | Plano Enterprise |
| :--- | :--- | :--- | :--- |
| **Público Ideal** | Pequenas frotas | Operadores consolidados | Frotas acima de 30 carrinhas |
| **Preço Base Mensal** | €49 / mês | €99 / mês | Sob Consulta |
| **Custo por Estafeta Ativo** | + €15 / estafeta | + €12 / estafeta | Volume personalizado |
| **Limite de Estafetas** | Até 5 estafetas | Até 25 estafetas | Estafetas ilimitados |
| **Otimização de Rotas** | Otimização padrão | Otimização avançada por Zonas | Otimização dedicada multi-hub |
| **App do Estafeta (PWA)** | Sim (POD básico) | Sim (POD avançado + Fotos) | Sim (Customizável White-label) |
| **Checklists Operacionais** | Modelos padrão | Checklists dinâmicos por parada | Checklists com fluxos de exceção |
| **Módulo Dispatch** | Básico | Live Dispatch (Transferência) | Dispatch inteligente automatizado |
| **Gestão Financeira** | Apenas custos | Fecho financeiro & Extratos | Relatórios contábeis sob medida |
| **Comprovativos em PDF** | Não incluso | Exportação PDF de comprovativos | Exportação em lote e API |
| **Suporte & SLA** | Suporte por ticket | Suporte prioritário (WhatsApp) | SLA 99.9% + Gerente de conta |

*(No Brasil, pode ser adotado o valor proporcional de R$ 199 base + R$ 39 a R$ 49/motorista).*

### Opção Alternativa: Venda de Licença Dedicada + Manutenção Mensal
Para clientes corporativos ou frotistas de grande porte que exigem instalação própria e não aceitam nuvem compartilhada:
- **Taxa de Instalação e Licença Inicial:** €3.500 a €4.500 (pagamento único).
- **Contrato Obrigatório de Suporte e Manutenção (SLA):** €290 a €350 / mês.

---

## 8. Estratégia de Go-to-Market (GTM)

1. **Piloto Controlado com 2 a 3 Subcontratados CTT:** Testar 30 dias de operação real para medir o tempo poupado no fecho semanal de contas com os estafetas.
2. **Posicionamento Baseado em ROI Direto:** Apresentar a economia de combustível via rotas otimizadas e a redução de atrito nas disputas de pagamentos aos motoristas.
3. **Canal de Parcerias:** Estabelecer contato direto com associações de transportadores e empresas de aluguer de frotas comerciais.
