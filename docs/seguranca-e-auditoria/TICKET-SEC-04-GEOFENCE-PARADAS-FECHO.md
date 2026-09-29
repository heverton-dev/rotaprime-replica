# TICKET-SEC-04: Travas de Geofence em Paradas, Prova de Entrega (POD) e Fecho Cego

> **ID:** TICKET-SEC-04  
> **Camada:** Frontend / Operação Móvel de Entregas  
> **Arquivos Alvo:** `src/routes/_authenticated/app.parada.$id.tsx`, `src/routes/_authenticated/app.fecho.tsx`  

---

## 1. Objetivo
Impedir a baixa fraudulenta de paradas de entrega longe do destinatário (fora do raio de geofence de 200m) e auditar o fecho cego de caixa com registro de coordenadas, horário local e fotos probatórias, resguardando a prerrogativa do desenvolvedor (`god`) de concluir entregas remotamente para propósitos de teste.

---

## 2. Requisitos Técnicos

1. **Blindagem de Geofence em `app.parada.$id.tsx`:**
   - Cálculo rigoroso de distância entre a posição atual do estafeta e as coordenadas da parada (`distanciaM(posicao, parada)`).
   - Bloquear conclusão e exibição do botão de finalizar caso a distância seja maior que `GEOFENCE_RAIO_M` (200 metros), **exceto se `isGod === true`**.
   - No momento da conclusão ou insucesso:
     - Disparar evento de auditoria `parada_concluida` ou `parada_insucesso` para `shift_audit_events`.
     - Gravar `prova_lat`, `prova_lng`, `distancia_parada_m` calculada, assinatura do recebedor e URL da foto do comprovativo.
     - Se `isGod` realizou a ação com bypass, anotar `is_god_bypass: true`.

2. **Auditoria do Fecho Cego em `app.fecho.tsx`:**
   - Registrar no evento `fecho_caixa`:
     - Quantidade de entregas declaradas vs. entregas registradas no sistema.
     - Localização física no momento do fecho (para assegurar que o fecho ocorreu na base ou na área autorizada).
     - Timestamp local do aparelho.

---

## 3. Critérios de Aceite (DoD)
- [ ] O estafeta comum não consegue clicar em "Concluir Parada" se estiver além do raio de 200m da entrega.
- [ ] O desenvolvedor com permissão `god` tem o botão liberado com aviso de `[GOD MODE ACTIVE: GEOFENCE BYPASS]`.
- [ ] Cada conclusão ou falha de parada gera uma linha imutável em `shift_audit_events` com coordenadas e tempo.
- [ ] O Fecho Cego registra a auditoria completa de encerramento da rota.
