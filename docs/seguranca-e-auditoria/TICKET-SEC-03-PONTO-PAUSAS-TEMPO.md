# TICKET-SEC-03: Registro de Ponto Bitemporal, Pausas e Fila Offline Assinada

> **ID:** TICKET-SEC-03  
> **Camada:** Frontend / Aplicação Móvel & Offline  
> **Arquivos Alvo:** `src/routes/_authenticated/app.ponto.tsx`, `src/lib/offline.ts`  

---

## 1. Objetivo
Garantir que todas as batidas de ponto (check-in, início de pausa, fim de pausa e check-out) capturem rigorosamente a telemetria, impeçam fraudes de relógio adulterado e salvem na fila offline com integridade e assinatura para sincronização garantida.

---

## 2. Requisitos Técnicos

1. **Captura Bitemporal em `app.ponto.tsx`:**
   - Ao clicar em "Marcar Início", "Pausa" ou "Fim de Turno":
     ```typescript
     const payloadAuditoria = {
       user_id: user.id,
       tipo_evento: tipo,
       timestamp_dispositivo: new Date().toISOString(),
       lat: posicao?.lat ?? null,
       lng: posicao?.lng ?? null,
       precisao_m: posicao?.precisao ?? null,
       velocidade_kmh: posicao?.velocidadeKmh ?? null,
       is_mock_location: posicao?.isMocked ?? false,
       flag_anomalia: posicao?.anomalias ?? {},
       is_god_bypass: isGod && !!godConfig?.bypassAtivo,
       dispositivo_hash: getDeviceFingerprint(),
     };
     ```

2. **Gravação Paralela em `time_entries` e `shift_audit_events`:**
   - O método `guardarPonto()` em `src/lib/offline.ts` deve persistir atomicamente o registro na tabela operacional `time_entries` e na tabela de auditoria forense `shift_audit_events`.
   - Se o estafeta estiver sem conexão de rede, o evento é enfileirado no `localStorage` com um checksum/hash de validação (para prevenir edição manual no Developer Tools do navegador).

3. **Verificação de Desvio de Relógio:**
   - Ao sincronizar com o backend, se a diferença entre `created_at` (banco) e `timestamp_dispositivo` for superior a 180 segundos (3 minutos) e o dispositivo alegar estar online, a linha é gravada com a flag `flag_anomalia.tempo_divergente = true`.

---

## 3. Critérios de Aceite (DoD)
- [ ] Qualquer batida de ponto gera imediatamente um registro na tabela `shift_audit_events`.
- [ ] Registros offline mantêm o timestamp exato do momento do clique e são sincronizados assim que a conexão for restabelecida.
- [ ] O usuário desenvolvedor no Modo Deus consegue testar check-in e check-out com bypass de validações.
