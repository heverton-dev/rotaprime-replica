# TICKET-SEC-05: Painel Administrativo de Auditoria Operacional & Alertas de Fraude

> **ID:** TICKET-SEC-05  
> **Camada:** Frontend / Gestão e Backoffice  
> **Arquivos Alvo:** `src/routes/_authenticated/auditoria.tsx` (nova rota) ou `src/routes/_authenticated/relatorios.tsx`  

---

## 1. Objetivo
Disponibilizar aos gestores e à diretoria uma visão consolidada e auditável de toda a operação de campo, permitindo inspecionar a rota percorrida por cada estafeta, linha do tempo detalhada e alertas imediatos de tentativas de burla.

---

## 2. Requisitos Técnicos

1. **Visão da Linha do Tempo da Jornada:**
   - Filtros por: Estafeta, Data, Rota e Tipo de Evento.
   - Listagem cronológica: Check-in -> Carga -> Paradas -> Pausas -> Fecho -> Check-out.
   - Exibição de discrepância temporal (diferença entre hora do aparelho e hora do servidor).

2. **Destaque Visual de Alertas e Anomalias:**
   - Badges coloridos indicando:
     - 🔴 **Velocidade Anômala / Teletransporte** (deslocamento impossível entre pontos).
     - 🟠 **Fake GPS / Mock Provider** (coordenadas geradas por app terceiro).
     - 🟡 **Divergência de Horário** (relógio do aparelho adiantado/atrasado em > 3 minutos).
     - 🔵 **Ação Realizada via Modo Deus** (sinalizando que foi teste do desenvolvedor).

3. **Mapa com Trilha Forense:**
   - Traçado geográfico conectando os pontos auditados de cada parada com a posição real de onde a foto/assinatura foi coletada.

---

## 3. Critérios de Aceite (DoD)
- [ ] A tela permite filtrar e inspecionar a trilha de qualquer estafeta por data.
- [ ] Todos os eventos exibem: data/hora servidor, data/hora local, coordenadas e precisão em metros.
- [ ] Eventos com anomalias destacam aviso visual e motivo da sinalização.
- [ ] Acesso restrito a gestores, administradores e `god`.
