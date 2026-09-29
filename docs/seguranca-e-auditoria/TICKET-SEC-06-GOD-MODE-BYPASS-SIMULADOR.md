# TICKET-SEC-06: Console do Modo Deus: Simulador de GPS, Forçar Status e Bypass de Testes

> **ID:** TICKET-SEC-06  
> **Camada:** Frontend & Auth / God Tools  
> **Arquivos Alvo:** `src/routes/_authenticated/god.tsx`, `src/lib/auth.tsx`  

---

## 1. Objetivo
Estruturar formalmente a prerrogativa do desenvolvedor (`role: 'god'`) para que ele consiga auditar e testar ponta a ponta qualquer funcionalidade operacional (forçar coordenadas de GPS, simular deslocamentos, saltar checklist de parada, finalizar entregas instantaneamente e simular horários), sem ser bloqueado pelos mecanismos anti-fraude que protegem o ambiente de produção.

---

## 2. Requisitos Técnicos

1. **Painel de Controle do Desenvolvedor em `god.tsx`:**
   - Adicionar uma aba ou card dedicado: **"Emulador Operacional & Bypass de Testes"**.
   - **Controles Disponíveis:**
     - **Interruptor de Bypass Geral:** Liga/Desliga a aplicação de regras rígidas (geofence, checklists obrigatórios).
     - **Simulador de GPS:** Permite definir latitude e longitude arbitrárias, ou selecionar "Teleportar para Parada Atual".
     - **Forçador de Eventos de Ponto:** Botão para emitir check-in/checkout instantâneo em nome de qualquer usuário de teste.
     - **Avanço Rápido de Rota:** Concluir todas as paradas pendentes de uma rota com 1 clique (para testes de estresse e performance).

2. **Garantia de Isolamento de Auditoria:**
   - Toda e qualquer operação executada sob bypass do desenvolvedor deve persistir o atributo `is_god_bypass: true` em `shift_audit_events`.
   - Isso assegura que a auditoria da empresa consiga segregar instantaneamente o que foi teste do desenvolvedor do que foi operação real dos colaboradores.

---

## 3. Critérios de Aceite (DoD)
- [ ] Apenas usuários autenticados com `role: 'god'` têm acesso ao console e aos parâmetros de bypass.
- [ ] O desenvolvedor consegue alternar as coordenadas do simulador e vê-las refletidas imediatamente no app móvel.
- [ ] O bypass de geofence permite concluir entregas de teste independentemente da distância física.
- [ ] Os logs gerados sob o modo Deus ficam marcados com `is_god_bypass = true`.
