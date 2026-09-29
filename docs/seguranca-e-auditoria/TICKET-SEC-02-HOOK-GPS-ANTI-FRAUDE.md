# TICKET-SEC-02: Hook de Geolocalização com Detecção de Fake GPS & Cinemática

> **ID:** TICKET-SEC-02  
> **Camada:** Frontend / Core Hooks  
> **Arquivos Alvo:** `src/lib/useGeolocalizacao.ts`, `src/lib/telemetria.ts`  

---

## 1. Objetivo
Aprimorar o hook de captura de geolocalização para inspecionar indicadores de emulação e falsificação de coordenadas (Fake GPS / Mock Providers), calcular a velocidade entre amostras consecutivas (detecção de teletransporte) e permitir injeção controlada de coordenadas pelo desenvolvedor no Modo Deus (`god`).

---

## 2. Requisitos Técnicos

1. **Assinatura e Tipagem Enriquecida:**
   ```typescript
   export type TelemetriaPosicao = {
     lat: number;
     lng: number;
     precisao: number;
     altitude: number | null;
     velocidadeKmh: number | null;
     timestamp: number;
     isMocked: boolean;
     anomalias: {
       velocidadeImpossivel: boolean; // > 140 km/h
       precisaoSuspeita: boolean;     // Precisão exata 0m ou constante
       saltoEspacial: boolean;        // Mudança abrupta em tempo < 1s
     };
   };
   ```

2. **Detecção de Emulação / Mock:**
   - No Android e iOS (PWA / Webview), inspecionar se a flag `(position as any).isMocked` está presente.
   - Analisar ruído estocástico: GPS de satélite real oscila ligeiramente em decimais (3 a 5 metros de desvio padrão). Coordenadas estáticas no milésimo de segundo ou precisão exata 0.00 são marcadas como `precisaoSuspeita`.
   - Comparar distância com último ponto registrado via fórmula de Haversine:
     $$\Delta s = \text{haversine}(p_1, p_2)$$
     $$\Delta t = t_2 - t_1$$
     $$v = \frac{\Delta s}{\Delta t} \times 3.6$$
     Se $v > 140\text{ km/h}$, marcar `velocidadeImpossivel = true`.

3. **Bypass / Override para o Modo Deus:**
   - Adicionar no contexto de geolocalização suporte ao armazenamento de coordenadas manuais fixadas pelo desenvolvedor (`sessionStorage.getItem('ctt_god_override_gps')`).
   - Se ativo e usuário for `isGod`, a posição retornada é a coordenada simulada, injetando a flag `is_god_bypass: true`.

---

## 3. Critérios de Aceite (DoD)
- [ ] O hook retorna o objeto `TelemetriaPosicao` atualizado com cálculo de velocidade e anomalias.
- [ ] Quando uma coordenada salta mais de 10km em menos de 10 segundos, `anomalias.velocidadeImpossivel` é disparado.
- [ ] No Modo Deus, a simulação manual de coordenadas sobrepõe a localização física para fins de teste sem travar o app.
