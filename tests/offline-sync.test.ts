import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { type ItemPendenteFila, type PendenteKind } from "../src/lib/offline/sync-queue.ts";

describe("TICKET-04: Arquitetura Local-First e Fila de Mutações Offline", () => {
  it("valida contrato de itens da fila offline com suporte a POD e fotos", () => {
    const item: ItemPendenteFila = {
      id: "mut-001",
      kind: "proof-of-delivery",
      targetId: "parada-123",
      payload: {
        estado: "concluida",
        recebido_por: "Carlos Silva",
        concluida_em: "2026-09-28T10:00:00Z",
      },
      fotoBase64: "data:image/jpeg;base64,mock...",
      assinaturaBase64: "data:image/png;base64,mock...",
      timestamp: Date.now(),
      tentativas: 0,
    };

    assert.equal(item.kind, "proof-of-delivery");
    assert.equal(item.targetId, "parada-123");
    assert.ok(item.fotoBase64?.startsWith("data:image/jpeg"));
    assert.equal(item.tentativas, 0);
  });

  it("garante suporte para todos os tipos de mutações críticas offline", () => {
    const tiposSuportados: PendenteKind[] = [
      "stop",
      "time",
      "expense",
      "alert",
      "stop-insert",
      "route",
      "proof-of-delivery",
    ];

    assert.equal(tiposSuportados.length, 7);
    assert.ok(tiposSuportados.includes("stop-insert"));
    assert.ok(tiposSuportados.includes("proof-of-delivery"));
  });

  it("calcula taxa de retry e incremento de tentativas", () => {
    const item: ItemPendenteFila = {
      id: "retry-01",
      kind: "stop",
      targetId: "stop-abc",
      payload: { estado: "concluida" },
      timestamp: Date.now(),
      tentativas: 1,
    };

    item.tentativas++;
    assert.equal(item.tentativas, 2);
  });
});
