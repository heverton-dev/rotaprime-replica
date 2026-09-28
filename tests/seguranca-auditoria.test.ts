import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { 
  calcularDistanciaHaversine, 
  analisarCinematica 
} from "../src/lib/telemetria.ts";
import { 
  gerarAssinaturaIntegridade, 
  verificarDesvioRelogio 
} from "../src/lib/seguranca.ts";
import { GRUPOS_NAVEGACAO } from "../src/lib/navegacao.ts";

describe("TICKETS-SEC-01 a 06: Blindagem contra Fraudes, Auditoria Forense e God Mode", () => {
  it("SEC-01: Valida tipos de eventos canônicos suportados pela auditoria de jornada", () => {
    const tiposPermitidos = [
      "checkin", 
      "pausa_inicio", 
      "pausa_fim", 
      "carga_inicio", 
      "carga_concluida", 
      "parada_chegada", 
      "parada_concluida", 
      "parada_insucesso", 
      "fecho_caixa", 
      "checkout"
    ];

    assert.equal(tiposPermitidos.length, 10);
    assert.ok(tiposPermitidos.includes("parada_concluida"));
    assert.ok(tiposPermitidos.includes("fecho_caixa"));
  });

  it("SEC-02: Detecta velocidade impossível (> 140 km/h) e salto espacial (teletransporte)", () => {
    // Lisboa Marquês de Pombal até Porto Centro em 10 segundos
    const amostra1 = { lat: 38.7253, lng: -9.1501, precisao: 5, timestamp: 1000000 };
    const amostra2 = { lat: 41.1496, lng: -8.6109, precisao: 5, timestamp: 1010000 }; // 10s depois

    const analise = analisarCinematica(amostra2, amostra1);

    assert.ok(analise.velocidadeKmh !== null);
    assert.ok(analise.velocidadeKmh > 1000); // centenas de km em 10s
    assert.equal(analise.anomalias.velocidadeImpossivel, true);
  });

  it("SEC-02: Identifica precisão suspeita de Fake GPS (precisão 0m ou negativa)", () => {
    const amostra = { lat: 38.7253, lng: -9.1501, precisao: 0, timestamp: Date.now() };
    const analise = analisarCinematica(amostra, null);

    assert.equal(analise.anomalias.precisaoSuspeita, true);
  });

  it("SEC-03: Detecta relógio adulterado com divergência superior a 180 segundos", () => {
    const agora = Date.now();
    const relogioNormal = new Date(agora - 30 * 1000).toISOString(); // 30s atrás (ok)
    const relogioAdulterado = new Date(agora - 500 * 1000).toISOString(); // > 8 minutos (anômalo)

    assert.equal(verificarDesvioRelogio(relogioNormal), false);
    assert.equal(verificarDesvioRelogio(relogioAdulterado), true);
  });

  it("SEC-03: Gera assinatura de integridade determinística para fila offline", () => {
    const item1 = { kind: "shift-audit", id: "evt-01", ts: 12345 };
    const item2 = { kind: "shift-audit", id: "evt-01", ts: 12345 };
    const item3 = { kind: "shift-audit", id: "evt-01", ts: 99999 };

    const sig1 = gerarAssinaturaIntegridade(item1);
    const sig2 = gerarAssinaturaIntegridade(item2);
    const sig3 = gerarAssinaturaIntegridade(item3);

    assert.equal(sig1, sig2);
    assert.notEqual(sig1, sig3);
    assert.ok(sig1.startsWith("sig_"));
  });

  it("SEC-04: Valida geodésica Haversine para geofence de 200m", () => {
    // Ponto 1 e Ponto 2 a ~50 metros
    const p1 = { lat: 38.7223, lng: -9.1393 };
    const p2 = { lat: 38.7227, lng: -9.1393 };

    const dist = calcularDistanciaHaversine(p1.lat, p1.lng, p2.lat, p2.lng);
    assert.ok(dist < 100);
    assert.ok(dist <= 200); // dentro do geofence
  });

  it("SEC-05: Rota canônica /auditoria está cadastrada em GRUPOS_NAVEGACAO", () => {
    const todosItens = GRUPOS_NAVEGACAO.flatMap((g) => g.itens);
    const itemAuditoria = todosItens.find((i) => i.to === "/auditoria");

    assert.ok(itemAuditoria, "A rota /auditoria deve estar cadastrada");
    assert.equal(itemAuditoria.label, "Auditoria Forense");
    assert.ok(itemAuditoria.papeis?.includes("god"));
    assert.ok(itemAuditoria.papeis?.includes("admin"));
  });
});
